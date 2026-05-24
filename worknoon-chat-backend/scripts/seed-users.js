/**
 * Seed demo users for local testing.
 * Run: node scripts/seed-users.js
 */
import dotenv from 'dotenv';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { User } from '../src/models/User.js';
import { ROLES } from '../src/constants/roles.js';

dotenv.config();

const SEED_USERS = [
  { email: 'customer@demo.com', password: 'password123', displayName: 'Demo Customer', role: ROLES.CUSTOMER },
  { email: 'agent@demo.com', password: 'password123', displayName: 'Demo Agent', role: ROLES.AGENT },
  { email: 'designer@demo.com', password: 'password123', displayName: 'Demo Designer', role: ROLES.DESIGNER },
  { email: 'merchant@demo.com', password: 'password123', displayName: 'Demo Merchant', role: ROLES.MERCHANT },
  { email: 'admin@demo.com', password: 'password123', displayName: 'Demo Admin', role: ROLES.ADMIN },
];

async function seed() {
  await connectDatabase();

  for (const data of SEED_USERS) {
    const exists = await User.findOne({ email: data.email });
    if (exists) {
      console.log(`Skip (exists): ${data.email}`);
      continue;
    }
    await User.create(data);
    console.log(`Created: ${data.email} [${data.role}]`);
  }

  await disconnectDatabase();
  console.log('Seed complete.');
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
