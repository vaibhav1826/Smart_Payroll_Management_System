/**
 * Seed allowed users and demo dataset.
 */
const User = require('../models/User');

const ALLOWED_USERS = [
  { email: 'vaibhavbhatt145@gmail.com', password: 'Vai@1234', name: 'Vaibhav Bhatt', role: 'admin', phone: '9876543210' },
  { email: 'demo@shiventerprises.com', password: 'Demo@2026', name: 'Demo Explorer', role: 'admin', phone: '9800000000' },
];

async function seedUsers() {
  const hadDemoUser = Boolean(await User.findOne({ email: 'demo@shiventerprises.com' }));

  for (const u of ALLOWED_USERS) {
    const existing = await User.findOne({ email: u.email });
    if (!existing) {
      await User.create({ email: u.email, password: u.password, name: u.name, role: u.role, phone: u.phone });
      console.log('Seeded user:', u.email);
    }
  }

  const Employee = require('../models/Employee');
  const empCount = await Employee.countDocuments();
  if (empCount === 0 || (!hadDemoUser && empCount < 100)) {
    console.log('Populating 100-employee demo dataset...');
    try {
      const { seedData } = require('../seedDummyData');
      await seedData({ closeConnection: false });
    } catch (e) {
      console.error('Error auto-seeding dummy data:', e.message);
    }
  }
}

module.exports = { seedUsers };
