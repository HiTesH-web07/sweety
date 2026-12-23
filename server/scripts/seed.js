// Run with "npm run seed". Creates (or resets) the demo user and sample readings.
import { DEMO_USER } from '../../shared/users.js';
import { createTables, pool } from '../db/index.js';
import { seedDemoUser } from '../services/demo.js';

try {
  await createTables();
  const count = await seedDemoUser();
  console.log(`Created ${count} sample readings.`);
  console.log(`Log in with ${DEMO_USER.email} / ${DEMO_USER.password}`);
} finally {
  await pool.end();
}
