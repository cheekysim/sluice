import { test, expect } from '@playwright/test';
import { admin } from './support/env';

test.describe('signed out', () => {
	// Ignore the saved session: /login redirects signed-in users to the dashboard.
	test.use({ storageState: { cookies: [], origins: [] } });

	test('login page has expected elements', async ({ page }) => {
		await page.goto('/login');
		await expect(page.getByText('Login to your account', { exact: true })).toBeVisible();
		await expect(page.locator('#email')).toBeVisible();
		await expect(page.locator('#password')).toBeVisible();
		await expect(page.locator('button[type="submit"]')).toBeVisible();
	});

	test('login with valid credentials', async ({ page }) => {
		await page.goto('/login');
		await page.locator('#email').fill(admin.email);
		await page.locator('#password').fill(admin.password);
		await page.locator('button[type="submit"]').click();
		await expect(page).toHaveURL('/dashboard');
	});
});
