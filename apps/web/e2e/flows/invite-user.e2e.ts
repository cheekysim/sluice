import { test, expect } from '@playwright/test';
import { db, closeDb } from '../support/db';

test.afterAll(closeDb);

test('check for owner user', async ({ page }) => {
	await page.goto('/dashboard/users');
	await expect(page).toHaveURL('/dashboard/users');
	await expect(page.getByRole('cell', { name: 'Owner' }).first()).toBeVisible();
});

test('add a new user', async ({ page, browser }) => {
	const inviteLink = await test.step('create an invite', async () => {
		await page.goto('/dashboard/users');
		await expect(page).toHaveURL('/dashboard/users');
		await page.getByRole('link', { name: 'Create User' }).click();
		await expect(page).toHaveURL('/dashboard/users/create');
		await page.getByRole('textbox', { name: 'Email' }).fill('test_user@example.com');
		await page.getByRole('button', { name: 'Create Invite' }).click();
		await expect(page.getByText('Invite created successfully')).toBeVisible();
		const inviteLink = await page.getByText(/\/invite\?/).textContent();
		if (!inviteLink) {
			throw new Error('Invite link not found');
		}
		return inviteLink;
	});

	const guestContext = await browser.newContext({ storageState: { cookies: [], origins: [] } });
	const guest = await guestContext.newPage();

	await test.step('guest accepts invite', async () => {
		// Accept the invite as a signed-out visitor, in a fresh context without the admin's cookies.
		await guest.goto(inviteLink);
		await expect(guest).toHaveURL(/\/invite\?token=.*/);
		await guest.getByRole('textbox', { name: 'Name' }).fill('Test User');
		await guest.getByRole('textbox', { name: 'Password', exact: true }).fill('TestPassword123!');
		await guest.getByRole('textbox', { name: 'Confirm Password' }).fill('TestPassword123!');
		await guest.getByRole('button', { name: 'Create Account' }).click();
		await expect(guest).toHaveURL('/dashboard');
		await expect(guest.getByRole('button', { name: 'test_user@example.com' })).toBeVisible();
	});

	await test.step('check viewer permissions', async () => {
		const navItems = guest.getByTestId(/^nav-/);
		await expect(navItems).toHaveCount(2);
		await expect(guest.getByTestId('nav-dashboard')).toBeVisible();
		await expect(guest.getByTestId('nav-settings')).toBeVisible();
		await guestContext.close();
	});

	await test.step('cleanup', async () => {
		await page.goto('/dashboard/users');
		const newUser = await db.query.user.findFirst({
			where: {
				email: 'test_user@example.com'
			},
			columns: {
				id: true
			}
		});
		if (!newUser) {
			throw new Error('New user not found in database');
		}
		const id = newUser.id;
		await page.getByTestId(`user-actions-${id}`).click();
		await page.getByRole('menuitem', { name: 'Delete User' }).click();
		await page.getByRole('button', { name: 'Delete' }).click();
	});
});
