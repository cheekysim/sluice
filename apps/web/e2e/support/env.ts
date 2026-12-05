import dotenv from 'dotenv';
import path from 'path';

// Read .env without changing process.env, which takes priority (as it does in Vite).
const fileEnv: Record<string, string> = {};
dotenv.config({
	path: path.resolve(import.meta.dirname, '../../.env'),
	processEnv: fileEnv,
	quiet: true
});

/** Same server as the dev database, but a separate "<name>_test" database. */
function testDatabaseUrl() {
	const source = process.env.DATABASE_URL ?? fileEnv.DATABASE_URL;
	if (!source) throw new Error('DATABASE_URL is not set');

	const url = new URL(source);
	if (!url.pathname.endsWith('_test')) url.pathname += '_test';
	return url.href;
}

/** Test-only admin, seeded into the test database. */
export const admin = { email: 'admin@example.com', password: 'e2e-admin-password' };

const origin = 'http://localhost:4173';

/** Environment for the server under test. Overrides .env, so tests never touch dev services. */
export const testEnv = {
	DATABASE_URL: testDatabaseUrl(),
	ORIGIN: origin,
	BETTER_AUTH_URL: origin,
	BETTER_AUTH_SECRET: 'e2e-placeholder-secret-not-for-production',
	ADMIN_EMAIL: admin.email,
	ADMIN_PASSWORD: admin.password,
	// Nothing listens here, so tests can't send configuration to real agents.
	NATS_URL: 'nats://127.0.0.1:1'
};
