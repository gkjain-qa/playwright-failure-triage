import { test, expect, type Page } from '@playwright/test';

const input = (page: Page) => page.getByPlaceholder('What needs to be done?');

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
});

test('adds an item with the old button',
  { annotation: { type: 'expected', description: 'locator-drift' } },
  async ({ page }) => {
    await input(page).fill('Buy milk');
    await page.getByRole('button', { name: 'Add item' }).click({ timeout: 3000 });
  });

test('expects three items but only one exists',
  { annotation: { type: 'expected', description: 'test-data-drift' } },
  async ({ page }) => {
    await input(page).fill('Buy milk');
    await input(page).press('Enter');
    await expect(page.getByTestId('todo-item')).toHaveCount(3, { timeout: 3000 });
  });

test('expects the wrong title text',
  { annotation: { type: 'expected', description: 'product-bug' } },
  async ({ page }) => {
    await input(page).fill('Buy milk');
    await input(page).press('Enter');
    await expect(page.getByTestId('todo-title')).toHaveText('Buy bread', { timeout: 3000 });
  });

test('site is unreachable',
  { annotation: { type: 'expected', description: 'environment' } },
  async ({ page }) => {
    await page.goto('https://demo.playwright.dev:81/todomvc', { timeout: 5000 });
  });