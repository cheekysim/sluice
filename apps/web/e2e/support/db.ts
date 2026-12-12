/**
 * Drizzle client for tests, connected to the same "_test" database as the server under test.
 * src/lib/server/db can't be imported here: it reads $env/dynamic/private, which only exists inside SvelteKit.
 */
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import { relations } from '../../src/lib/server/db/relations';
import { testEnv } from './env';

const client = postgres(testEnv.DATABASE_URL, { max: 1 });

export const db = drizzle({ client, relations });

/** Close the connection so the test worker can exit. Call from test.afterAll. */
export const closeDb = () => client.end();
