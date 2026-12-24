import mongoose from 'mongoose';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { Equipment } from '../models/Equipment.js';
import { User } from '../models/User.js';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const SAMPLE_EQUIPMENT = [
  { name: 'Falcon ROV Unit 01', type: 'ROV System', status: 'Available', createdDaysAgo: 46, updatedHoursAgo: 3 },
  { name: 'Falcon ROV Unit 02', type: 'ROV System', status: 'In Use', createdDaysAgo: 41, updatedHoursAgo: 1 },
  { name: 'Port Vertical Thruster V2', type: 'Thruster', status: 'Available', createdDaysAgo: 35, updatedHoursAgo: 26 },
  { name: 'Starboard Vertical Thruster V2', type: 'Thruster', status: 'Maintenance', createdDaysAgo: 33, updatedHoursAgo: 7 },
  { name: '4K Low-Light Camera', type: 'Camera', status: 'In Use', createdDaysAgo: 29, updatedHoursAgo: 2 },
  { name: 'HD Pan-Tilt Camera', type: 'Camera', status: 'Available', createdDaysAgo: 24, updatedHoursAgo: 30 },
  { name: 'Multibeam Imaging Sonar', type: 'Sonar', status: 'Available', createdDaysAgo: 21, updatedHoursAgo: 49 },
  { name: 'Dual-Function Manipulator Arm', type: 'Manipulator', status: 'In Use', createdDaysAgo: 18, updatedHoursAgo: 5 },
  { name: '600 m Tether Spool', type: 'Tether & Umbilical', status: 'Maintenance', createdDaysAgo: 16, updatedHoursAgo: 12 },
  { name: 'Depth Pressure Sensor', type: 'Sensor', status: 'Available', createdDaysAgo: 12, updatedHoursAgo: 72 },
  { name: 'Subsea Lithium Power Pack', type: 'Power Unit', status: 'Available', createdDaysAgo: 9, updatedHoursAgo: 96 },
  { name: 'Auxiliary LED Light Bar', type: 'Lighting', status: 'Maintenance', createdDaysAgo: 5, updatedHoursAgo: 18 },
];

function readSeedAccount() {
  const name = (process.env.SEED_NAME || 'Operations Admin').trim();
  const email = (process.env.SEED_EMAIL || '').trim().toLowerCase();
  const password = process.env.SEED_PASSWORD || '';

  if (!email || !password) {
    throw new Error('Set SEED_EMAIL and SEED_PASSWORD in backend/.env before running the seed script.');
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('SEED_EMAIL must be a valid email address.');
  }

  if (password.length < 8) {
    throw new Error('SEED_PASSWORD must be at least 8 characters long.');
  }

  return { name, email, password };
}

async function seed() {
  const account = readSeedAccount();

  await connectDatabase();

  const existingUser = await User.findOne({ email: account.email });

  if (existingUser) {
    console.log(`[seed] Account already exists: ${account.email} (left unchanged)`);
  } else {
    await User.create(account);
    console.log(`[seed] Created account: ${account.email}`);
  }

  const existingCount = await Equipment.countDocuments();

  if (existingCount > 0) {
    console.log(`[seed] Equipment register already has ${existingCount} record(s); samples were not added.`);
    return;
  }

  const now = Date.now();

  const documents = SAMPLE_EQUIPMENT.map((item, index) => {
    const createdAt = new Date(now - item.createdDaysAgo * DAY - index * 37 * 60 * 1000);
    const updatedAt = new Date(Math.max(createdAt.getTime(), now - item.updatedHoursAgo * HOUR));

    return {
      _id: new mongoose.Types.ObjectId(),
      name: item.name,
      type: item.type,
      status: item.status,
      createdAt,
      updatedAt,
    };
  });

  await Equipment.insertMany(documents, { timestamps: false });

  const counts = documents.reduce(
    (summary, item) => {
      summary[item.status] += 1;
      return summary;
    },
    { Available: 0, 'In Use': 0, Maintenance: 0 },
  );

  console.log(
    `[seed] Inserted ${documents.length} sample assets (${counts.Available} available, ${counts['In Use']} in use, ${counts.Maintenance} in maintenance).`,
  );
}

seed()
  .catch((error) => {
    console.error(`[seed] Failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase().catch(() => {});
  });
