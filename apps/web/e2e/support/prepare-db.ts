/**
 * Creates the test database if needed, then applies the schema and seeds.
 * Playwright runs this before starting the server. Pass --reset to start from an empty database.
 */
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import postgres from 'postgres';
import { testEnv } from './env';

const url = new URL(testEnv.DATABASE_URL);
const name = decodeURIComponent(url.pathname.slice(1));
if (!name.endsWith('_test')) throw new Error(`Refusing to modify non-test database "${name}"`);

// Databases can't be created or dropped from inside themselves.
url.pathname = '/postgres';
const sql = postgres(url.href);
try {
	if (process.argv.includes('--reset')) {
		await sql`drop database if exists ${sql(name)} with (force)`;
	}
	const existing = await sql`select 1 from pg_database where datname = ${name}`;
	if (existing.length === 0) await sql`create database ${sql(name)}`;
} finally {
	await sql.end();
}

function run(...args: string[]) {
	const { status } = spawnSync('pnpm', ['exec', ...args], {
		cwd: path.resolve(import.meta.dirname, '../..'),
		env: { ...process.env, ...testEnv },
		stdio: ['ignore', 'inherit', 'inherit']
	});
	if (status !== 0) process.exit(status ?? 1);
}

run('drizzle-kit', 'push', '--force');
run('tsx', 'src/lib/server/scripts/seed.ts');
console.log(`Test database "${name}" is ready.`);
