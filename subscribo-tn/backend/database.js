const Database = require('better-sqlite3');
const path = require('path');

const db = new Database('E:\\subscribo_tn_data\\subscribo.db');

// Setup tables
const initDb = () => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS gym_owners (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      gym_name TEXT NOT NULL,
      gym_location TEXT NOT NULL,
      role TEXT DEFAULT 'owner',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS plans (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      price REAL NOT NULL,
      duration_days INTEGER NOT NULL,
      type TEXT NOT NULL, -- e.g., 'monthly', 'sessions'
      session_count INTEGER,
      color TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      first_name TEXT NOT NULL,
      last_name TEXT NOT NULL,
      email TEXT,
      phone TEXT,
      status TEXT DEFAULT 'active',
      join_date DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER NOT NULL,
      plan_id INTEGER NOT NULL,
      start_date DATE NOT NULL,
      end_date DATE,
      sessions_remaining INTEGER,
      status TEXT DEFAULT 'active', -- active, expiring, expired
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(member_id) REFERENCES members(id),
      FOREIGN KEY(plan_id) REFERENCES plans(id)
    );

    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      member_id INTEGER,
      plan_id INTEGER,
      subscription_id INTEGER,
      amount REAL NOT NULL,
      method TEXT NOT NULL, -- Bank, D17, Flouci
      proof_file TEXT,      -- Path or base64
      status TEXT DEFAULT 'pending', -- pending, confirmed, rejected
      rejection_reason TEXT,
      reference_code TEXT UNIQUE,
      payment_date DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(member_id) REFERENCES members(id),
      FOREIGN KEY(plan_id) REFERENCES plans(id),
      FOREIGN KEY(subscription_id) REFERENCES subscriptions(id)
    );

    CREATE TABLE IF NOT EXISTS coaches (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      specialty TEXT,
      phone TEXT,
      avatar TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      coach_id INTEGER,
      start_time DATETIME NOT NULL,
      end_time DATETIME NOT NULL,
      day_of_week INTEGER, -- 0 for Sunday, 1 for Monday, etc.
      color TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(coach_id) REFERENCES coaches(id)
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT DEFAULT 'info', -- info, warning, success
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Auto-seed basic plans if empty
  const planCount = db.prepare('SELECT COUNT(*) as count FROM plans').get().count;
  if (planCount === 0) {
    const insertPlan = db.prepare('INSERT INTO plans (name, price, duration_days, type, session_count, color) VALUES (?, ?, ?, ?, ?, ?)');
    insertPlan.run('Mensuel Pro', 80, 30, 'duration', null, '#a78bfa');
    insertPlan.run('Pack 10 Séances', 120, 90, 'sessions', 10, '#fbbf24');
    insertPlan.run('Trimestriel', 220, 90, 'duration', null, '#10b981');
    insertPlan.run('Annuel', 800, 365, 'duration', null, '#3b82f6');
  }

  // Seed some initial members for test
  const memberCount = db.prepare('SELECT COUNT(*) as count FROM members').get().count;
  if(memberCount === 0) {
    const insertMember = db.prepare('INSERT INTO members (first_name, last_name, email, phone) VALUES (?, ?, ?, ?)');
    insertMember.run('Amine', 'Mzali', 'amine.mz@example.com', '21650123456');
    insertMember.run('Syrine', 'Bouaziz', 'syrine.b@example.com', '21698765432');
    insertMember.run('Yassine', 'Gharbi', 'yass.gh@example.com', '21622334455');
  }

  // Seed default owner for testing login
  const ownerCount = db.prepare('SELECT COUNT(*) as count FROM gym_owners').get().count;
  if (ownerCount === 0) {
    const insertOwner = db.prepare('INSERT INTO gym_owners (name, email, password, gym_name, gym_location) VALUES (?, ?, ?, ?, ?)');
    insertOwner.run('Admin Subscribo', 'admin@subscribo.tn', 'admin123', 'Subscribo Fitness', 'Tunis, Lac 2');
    console.log('Test account created: admin@subscribo.tn / admin123');
  }

  // Seed coaches
  const coachCount = db.prepare('SELECT COUNT(*) as count FROM coaches').get().count;
  if (coachCount === 0) {
    const insertCoach = db.prepare('INSERT INTO coaches (name, specialty) VALUES (?, ?)');
    insertCoach.run('Amine', 'CrossFit');
    insertCoach.run('Syrine', 'Yoga');
    insertCoach.run('Mehdi', 'Kickboxing');
  }

  // Seed some sessions if empty
  const sessionCount = db.prepare('SELECT COUNT(*) as count FROM sessions').get().count;
  if(sessionCount === 0) {
    const insertSession = db.prepare('INSERT INTO sessions (title, coach_id, start_time, end_time, day_of_week, color) VALUES (?, ?, ?, ?, ?, ?)');
    // Just some dummy data for "today" and "tomorrow"
    insertSession.run('CrossFit', 1, '2026-04-09 08:00', '2026-04-09 09:00', 4, '#6d28d9'); // Thursday
    insertSession.run('Yoga', 2, '2026-04-09 10:00', '2026-04-09 11:00', 4, '#10b981');
    insertSession.run('Kickboxing', 3, '2026-04-10 18:00', '2026-04-10 19:30', 5, '#ef4444');
  }

  // Seed some notifications
  const notifCount = db.prepare('SELECT COUNT(*) as count FROM notifications').get().count;
  if(notifCount === 0) {
    const insertNotif = db.prepare('INSERT INTO notifications (title, message, type) VALUES (?, ?, ?)');
    insertNotif.run('Nouvelle inscription : Karim Tlili', 'Le membre a été inscrit à la formule "Mensuel Pro".', 'info');
    insertNotif.run('Expiration imminente', '18 abonnements expirent cette semaine.', 'warning');
  }
};

initDb();

module.exports = db;
