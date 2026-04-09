const express = require('express');
const cors = require('cors');
const db = require('./database');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// --- Auth API ---
app.post('/api/signup', (req, res) => {
  const { name, email, password, gym_name, gym_location } = req.body;
  if (!name || !email || !password || !gym_name || !gym_location) {
    return res.status(400).json({ error: 'Tous les champs sont obligatoires' });
  }

  try {
    const stmt = db.prepare('INSERT INTO gym_owners (name, email, password, gym_name, gym_location) VALUES (?, ?, ?, ?, ?)');
    const result = stmt.run(name, email, password, gym_name, gym_location);
    res.status(201).json({ 
      id: result.lastInsertRowid, 
      name, 
      gym_name, 
      gym_location,
      message: 'Compte créé avec succès' 
    });
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed: gym_owners.email')) {
      return res.status(400).json({ error: 'Cet email est déjà utilisé' });
    }
    res.status(400).json({ error: err.message });
  }
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  try {
    const owner = db.prepare('SELECT * FROM gym_owners WHERE email = ? AND password = ?').get(email, password);
    if (!owner) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }
    res.json({ id: owner.id, name: owner.name, gym_name: owner.gym_name });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Members API ---
app.get('/api/members', (req, res) => {
  const members = db.prepare('SELECT * FROM members ORDER BY id DESC').all();
  res.json(members);
});

app.post('/api/members', (req, res) => {
  const { first_name, last_name, email, phone } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO members (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)');
    const result = stmt.run(first_name, last_name, email, phone);
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Plans API ---
app.get('/api/plans', (req, res) => {
  const plans = db.prepare('SELECT * FROM plans').all();
  res.json(plans);
});

// --- Coaches API ---
app.get('/api/coaches', (req, res) => {
  const coaches = db.prepare('SELECT * FROM coaches').all();
  res.json(coaches);
});

// --- Planning API ---
app.get('/api/sessions', (req, res) => {
  const sessions = db.prepare(`
    SELECT s.*, c.name as coach_name
    FROM sessions s
    LEFT JOIN coaches c ON s.coach_id = c.id
    ORDER BY s.start_time ASC
  `).all();
  res.json(sessions);
});

app.post('/api/sessions', (req, res) => {
  const { title, coach_id, start_time, end_time, day_of_week, color } = req.body;
  try {
    const stmt = db.prepare('INSERT INTO sessions (title, coach_id, start_time, end_time, day_of_week, color) VALUES (?, ?, ?, ?, ?, ?)');
    const result = stmt.run(title, coach_id, start_time, end_time, day_of_week, color || '#6d28d9');
    res.status(201).json({ id: result.lastInsertRowid });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Notifications API ---
app.get('/api/notifications', (req, res) => {
  const notifs = db.prepare('SELECT * FROM notifications ORDER BY created_at DESC').all();
  res.json(notifs);
});

app.post('/api/notifications/read-all', (req, res) => {
  db.prepare('UPDATE notifications SET is_read = 1').run();
  res.json({ message: 'Toutes les notifications ont été marquées comme lues' });
});

// --- Settings API ---
app.put('/api/settings', (req, res) => {
  const { id, name, gym_name, gym_location } = req.body;
  try {
    const stmt = db.prepare('UPDATE gym_owners SET name = ?, gym_name = ?, gym_location = ? WHERE id = ?');
    stmt.run(name, gym_name, gym_location, id);
    res.json({ message: 'Paramètres mis à jour' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Subscriptions API ---
app.get('/api/subscriptions', (req, res) => {
  const subs = db.prepare(`
    SELECT s.*, m.first_name, m.last_name, p.name as plan_name, p.color, p.price, p.type
    FROM subscriptions s
    JOIN members m ON s.member_id = m.id
    JOIN plans p ON s.plan_id = p.id
    ORDER BY s.id DESC
  `).all();
  res.json(subs);
});

app.post('/api/subscriptions', (req, res) => {
  const { member_id, plan_id, start_date, method } = req.body;
  
  try {
    const defaultMethod = method || 'Cash';
    const plan = db.prepare('SELECT * FROM plans WHERE id = ?').get(plan_id);
    if (!plan) return res.status(404).json({ error: 'Plan not found' });

    let end_date = null;
    let sessions = null;

    if (plan.type === 'duration') {
      const start = new Date(start_date);
      start.setDate(start.getDate() + plan.duration_days);
      end_date = start.toISOString().split('T')[0];
    } else {
      sessions = plan.session_count;
    }

    const insertSub = db.prepare('INSERT INTO subscriptions (member_id, plan_id, start_date, end_date, sessions_remaining) VALUES (?, ?, ?, ?, ?)');
    
    // Use transaction for sub + payment
    const createSub = db.transaction(() => {
      const result = insertSub.run(member_id, plan_id, start_date, end_date, sessions);
      const subId = result.lastInsertRowid;
      
      const insertPayment = db.prepare('INSERT INTO payments (subscription_id, amount, method, status) VALUES (?, ?, ?, ?)');
      insertPayment.run(subId, plan.price, defaultMethod, 'completed');
      
      return subId;
    });

    const subId = createSub();
    res.status(201).json({ id: subId, message: 'Subscription & payment recorded' });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// --- Payments API ---
app.get('/api/payments', (req, res) => {
  const payments = db.prepare(`
    SELECT p.*, m.first_name, m.last_name, pl.name as plan_name
    FROM payments p
    LEFT JOIN members m ON p.member_id = m.id
    LEFT JOIN plans pl ON p.plan_id = pl.id
    ORDER BY p.id DESC
  `).all();
  res.json(payments);
});

// Submit manual payment
app.post('/api/payments/submit', (req, res) => {
  const { member_id, plan_id, method, amount, proof_file } = req.body;
  const reference_code = 'SUB-' + Math.random().toString(36).substr(2, 9).toUpperCase();
  
  try {
    const stmt = db.prepare('INSERT INTO payments (member_id, plan_id, amount, method, proof_file, status, reference_code) VALUES (?, ?, ?, ?, ?, ?, ?)');
    const result = stmt.run(member_id, plan_id, amount, method, proof_file, 'pending', reference_code);
    res.status(201).json({ id: result.lastInsertRowid, reference_code });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Admin: Get pending payments
app.get('/api/admin/payments/pending', (req, res) => {
  const payments = db.prepare(`
    SELECT p.*, m.first_name, m.last_name, pl.name as plan_name, pl.duration_days, pl.type as plan_type, pl.session_count
    FROM payments p
    JOIN members m ON p.member_id = m.id
    JOIN plans pl ON p.plan_id = pl.id
    WHERE p.status = 'pending'
    ORDER BY p.payment_date ASC
  `).all();
  res.json(payments);
});

// Admin: Validate payment
app.post('/api/admin/payments/validate', (req, res) => {
  const { payment_id, status, rejection_reason } = req.body;
  
  if (status !== 'confirmed' && status !== 'rejected') {
    return res.status(400).json({ error: 'Status invalide' });
  }

  try {
    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(payment_id);
    if (!payment) return res.status(404).json({ error: 'Paiement non trouvé' });

    const validateProcess = db.transaction(() => {
      db.prepare('UPDATE payments SET status = ?, rejection_reason = ? WHERE id = ?').run(status, rejection_reason || null, payment_id);

      if (status === 'confirmed') {
        const plan = db.prepare('SELECT * FROM plans WHERE id = ?').get(payment.plan_id);
        const start_date = new Date().toISOString().split('T')[0];
        let end_date = null;
        let sessions = null;

        if (plan.type === 'duration') {
          const start = new Date();
          start.setDate(start.getDate() + plan.duration_days);
          end_date = start.toISOString().split('T')[0];
        } else {
          sessions = plan.session_count;
        }

        const insertSub = db.prepare('INSERT INTO subscriptions (member_id, plan_id, start_date, end_date, sessions_remaining, status) VALUES (?, ?, ?, ?, ?, ?)');
        const subResult = insertSub.run(payment.member_id, payment.plan_id, start_date, end_date, sessions, 'active');
        
        // Link payment to subscription
        db.prepare('UPDATE payments SET subscription_id = ? WHERE id = ?').run(subResult.lastInsertRowid, payment_id);
      }
    });

    validateProcess();
    res.json({ message: `Paiement ${status === 'confirmed' ? 'confirmé' : 'rejeté'} avec succès` });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// --- Dashboard Stats API ---
app.get('/api/stats', (req, res) => {
  const { period } = req.query; // today, week, month, year
  
  let dateFilter = "date('now', 'start of month')";
  if (period === 'today') dateFilter = "date('now')";
  else if (period === 'week') dateFilter = "date('now', '-7 days')";
  else if (period === 'year') dateFilter = "date('now', 'start of year')";

  try {
    // 1. Basic Metrics
    const totalMembers = db.prepare("SELECT COUNT(*) as count FROM members").get().count;
    const activeSubs = db.prepare("SELECT COUNT(*) as count FROM subscriptions WHERE status='active'").get().count;
    const expiredSubs = db.prepare("SELECT COUNT(*) as count FROM subscriptions WHERE status='expired' OR (end_date < date('now') AND status != 'expired')").get().count;
    
    // 2. Revenue Calculations
    const totalRevenue = db.prepare("SELECT SUM(amount) as total FROM payments WHERE status='completed'").get().total || 0;
    const periodRevenue = db.prepare(`SELECT SUM(amount) as total FROM payments WHERE payment_date >= ${dateFilter} AND status='completed'`).get().total || 0;
    
    // Revenue Delta (compared to previous same-length period)
    let prevDateFilter = "date('now', 'start of month', '-1 month')";
    let prevEndFilter = "date('now', 'start of month')";
    if (period === 'today') {
      prevDateFilter = "date('now', '-1 day')";
      prevEndFilter = "date('now')";
    } else if (period === 'week') {
      prevDateFilter = "date('now', '-14 days')";
      prevEndFilter = "date('now', '-7 days')";
    } else if (period === 'year') {
      prevDateFilter = "date('now', '-1 year', 'start of year')";
      prevEndFilter = "date('now', 'start of year')";
    }
    
    const prevRevenue = db.prepare(`SELECT SUM(amount) as total FROM payments WHERE payment_date >= ${prevDateFilter} AND payment_date < ${prevEndFilter} AND status='completed'`).get().total || 0;
    const revenueDelta = prevRevenue > 0 ? (((periodRevenue - prevRevenue) / prevRevenue) * 100).toFixed(1) : 0;

    // 3. New Members
    const newMembers = db.prepare(`SELECT COUNT(*) as count FROM members WHERE join_date >= ${dateFilter}`).get().count;

    // 4. Upcoming Expirations (Next 7 days)
    const upcomingExpirations = db.prepare("SELECT COUNT(*) as count FROM subscriptions WHERE end_date >= date('now') AND end_date <= date('now', '+7 days') AND status='active'").get().count;

    // 5. Chart: Revenue Over Time (Last 6 months)
    const revenueChart = db.prepare(`
      SELECT strftime('%Y-%m', payment_date) as label, SUM(amount) as value
      FROM payments
      WHERE status='completed' AND payment_date >= date('now', '-6 months')
      GROUP BY label ORDER BY label ASC
    `).all();

    // 6. Chart: Member Growth (Last 6 months)
    const growthChart = db.prepare(`
      SELECT strftime('%Y-%m', join_date) as label, COUNT(*) as value
      FROM members
      WHERE join_date >= date('now', '-6 months')
      GROUP BY label ORDER BY label ASC
    `).all();

    // 7. Chart: Subscription Distribution
    const distribution = [
      { label: 'Actifs', value: activeSubs },
      { label: 'Expirés', value: expiredSubs },
      { label: 'En attente', value: db.prepare("SELECT COUNT(*) as count FROM payments WHERE status='pending'").get().count }
    ];

    // 8. Recent Activity (Latest 5 members with their sub info)
    const recentMembers = db.prepare(`
      SELECT m.first_name, m.last_name, m.phone, s.status as sub_status, pl.name as plan_name, s.end_date, pl.color
      FROM members m
      LEFT JOIN subscriptions s ON m.id = s.member_id
      LEFT JOIN plans pl ON s.plan_id = pl.id
      ORDER BY m.join_date DESC LIMIT 5
    `).all();

    res.json({
      metrics: {
        totalMembers,
        activeSubs,
        expiredSubs,
        totalRevenue,
        periodRevenue,
        revenueDelta,
        newMembers,
        upcomingExpirations
      },
      charts: {
        revenue: revenueChart,
        growth: growthChart,
        distribution: distribution
      },
      recentMembers
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Subscribo backend running on http://localhost:${PORT}`);
});
