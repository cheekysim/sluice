import { test, expect } from '@playwright/test';

test('check for owner user', async ({ page }) => {
	await page.goto('/dashboard/users');
	await expect(page).toHaveURL('/dashboard/users');
	await expect(page.getByRole('cell', { name: 'Owner' }).first()).toBeVisible();
});
