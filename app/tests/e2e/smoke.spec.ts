import { test, expect } from '@playwright/test';

const TOKEN_MAKER = 'Abzan Monument';

test('browse → open card → interactions → add to deck', async ({ page }) => {
  await page.goto('/');
  // Wait for hydration: the "X cards" counter renders after status === 'ready'
  await expect(page.getByText(/^\d+ cards$/)).toBeVisible({ timeout: 15_000 });

  // Filter by text to narrow to the token maker
  await page.getByLabel('Oracle text').fill('create');
  // Wait for filter to apply
  await page.waitForTimeout(200);

  // Click the Abzan Monument card image
  const card = page.getByRole('button', { name: new RegExp(TOKEN_MAKER, 'i') }).first();
  await expect(card).toBeVisible();
  await card.click();

  // Drawer opens with the card name as heading
  await expect(page.getByRole('heading', { name: TOKEN_MAKER })).toBeVisible();

  // Interactions panel renders
  await expect(page.getByText(/Interactions/)).toBeVisible();

  // Auto-confirm the "create a new deck?" prompt
  page.on('dialog', (d) => d.accept());

  // Add to deck
  await page.getByRole('button', { name: /Add to deck/ }).click();

  // Navigate to Active Deck
  await page.getByRole('link', { name: 'Active Deck' }).click();

  // Deck panel should show some card count > 0
  await expect(page.getByText(/1 cards|1 card/i)).toBeVisible({ timeout: 5_000 });
});
