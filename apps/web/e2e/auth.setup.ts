import { test as setup, expect } from '@playwright/test';
import { existsSync } from 'fs';
import { authFile } from '../playwright.config';
import { admin } from './support/env';

// Start from the session saved by a previous run, if there is one.
setup.use({ storageState: existsSync(authFile) ? authFile : undefined });

setup('authenticate', async ({ page }) => {
	// Redirects to /login when the saved session is missing or has expired.
	await page.goto('/dashboard');

	if (new URL(page.url()).pathname === '/login') {
		await page.locator('#email').fill(admin.email);
		await page.locator('#password').fill(admin.password);
		await page.locator('button[type="submit"]').click();
	}

	await expect(page).toHaveURL('/dashboard');
	await page.context().storageState({ path: authFile });
});
