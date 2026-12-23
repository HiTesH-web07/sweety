// Reads the environment variables in one place. See .env.example for what each one does.
try {
  process.loadEnvFile(new URL('../.env', import.meta.url));
} catch (error) {
  // There is no .env file on a host that sets the variables itself.
  if (error.code !== 'ENOENT') throw error;
}

function requireEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable ${name}. See .env.example.`);
  return value;
}

const isTest = process.env.NODE_ENV === 'test';

export const config = {
  isTest,
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 4000,
  databaseUrl: requireEnv(isTest ? 'TEST_DATABASE_URL' : 'DATABASE_URL'),
  jwtSecret: requireEnv('JWT_SECRET'),
  seedDemoUser: process.env.SEED_DEMO_USER === 'true',
};
