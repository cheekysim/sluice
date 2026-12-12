import { defineConfig, devices } from '@playwright/test';
import path from 'path';
import { testEnv } from './e2e/support/env';

/** Signed-in session, written by e2e/auth.setup.ts. Contains a live cookie, so it is gitignored. */
export const authFile = path.resolve(import.meta.dirname, 'e2e/auth.json');

export default defineConfig({
	webServer: {
		command: 'pnpm run test:db:reset && pnpm run build && pnpm run preview',
		env: testEnv,
		port: 4173,
		timeout: 180_000
	},
	testDir: './e2e',
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: { testIdAttribute: 'data-pw', trace: 'on-first-retry' },
	projects: [
		{ name: 'setup', testMatch: '**/*.setup.ts' },
		{
			name: 'chromium',
			testMatch: '**/*.e2e.ts',
			use: { ...devices['Desktop Chrome'], storageState: authFile },
			dependencies: ['setup']
		}
	]
});
