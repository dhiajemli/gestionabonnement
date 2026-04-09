const db = require('./database');

function seedData() {
    console.log('Seeding fake data for dashboard charts...');
    
    // Clear existing to avoid duplicates if needed, but better to just add
    // We already have 3 members from initDb: Amine, Syrine, Yassine
    const members = db.prepare('SELECT id FROM members').all();
    const plans = db.prepare('SELECT id, price FROM plans').all();

    if (members.length === 0 || plans.length === 0) {
        console.log('No members or plans found. Run initDb first.');
        return;
    }

    // Add some payments over the last 6 months
    const insertPayment = db.prepare('INSERT INTO payments (member_id, plan_id, amount, method, status, payment_date) VALUES (?, ?, ?, ?, ?, ?)');
    const insertSub = db.prepare('INSERT INTO subscriptions (member_id, plan_id, start_date, end_date, status) VALUES (?, ?, ?, ?, ?)');

    const months = 6;
    for (let i = 0; i < months; i++) {
        const date = new Date();
        date.setMonth(date.getMonth() - i);
        const dateStr = date.toISOString().split('T')[0];

        // Add 3-5 payments per month
        const count = Math.floor(Math.random() * 3) + 3;
        for (let j = 0; j < count; j++) {
            const member = members[Math.floor(Math.random() * members.length)];
            const plan = plans[Math.floor(Math.random() * plans.length)];
            
            insertPayment.run(member.id, plan.id, plan.price, 'Cash', 'completed', dateStr);
            
            // Randomly add some subscriptions too
            if (i === 0) { // Active for current month
                 insertSub.run(member.id, plan.id, dateStr, '2026-05-15', 'active');
            } else { // Expired for older months
                 insertSub.run(member.id, plan.id, dateStr, dateStr, 'expired');
            }
        }
    }

    // Add some pending payments
    insertPayment.run(members[0].id, plans[0].id, plans[0].price, 'Bank', 'pending', new Date().toISOString().split('T')[0]);

    console.log('Seeding complete!');
}

seedData();
