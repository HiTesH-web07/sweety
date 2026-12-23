import { app } from './app.js';
import { config } from './config.js';
import { createTables } from './db/index.js';
import { demoUserExists, seedDemoUser } from './services/demo.js';

await createTables();
if (config.seedDemoUser && !(await demoUserExists())) await seedDemoUser();

app.listen(config.port, '0.0.0.0', (error) => {
  if (error) throw error;
  console.log(`Sweety is running on http://localhost:${config.port}`);
});
