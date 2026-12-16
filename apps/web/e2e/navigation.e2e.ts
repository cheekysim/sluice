import { test, expect } from '@playwright/test';

test('navigate through dashboard links', async ({ page }) => {
	await page.goto('/dashboard');
	await expect(page).toHaveURL('/dashboard');
	await page.getByTestId('nav-nodes').click();
	await expect(page).toHaveURL('/dashboard/nodes');
	await page.getByTestId('nav-users').click();
	await expect(page).toHaveURL('/dashboard/users');
	await page.getByTestId('nav-roles').click();
	await expect(page).toHaveURL('/dashboard/roles');
	await page.getByTestId('nav-invites').click();
	await expect(page).toHaveURL('/dashboard/invites');
	await page.getByTestId('nav-settings').click();
	await expect(page).toHaveURL('/dashboard/settings');
	await page.getByTestId('nav-dashboard').click();
	await expect(page).toHaveURL('/dashboard');
});
