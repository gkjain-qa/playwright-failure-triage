import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
});

test('adds a todo item', async ({ page }) => {
  await page.getByPlaceholder('What needs to be done?').fill('Buy milk');
  await page.getByPlaceholder('What needs to be done?').press('Enter');
  await expect(page.getByTestId('todo-title')).toHaveText('Buy milk');
});

test('completes a todo item', async ({ page }) => {
  await page.getByPlaceholder('What needs to be done?').fill('Walk the dog');
  await page.getByPlaceholder('What needs to be done?').press('Enter');
  await page.getByRole('checkbox', { name: 'Toggle Todo' }).check();
  await expect(page.getByTestId('todo-item')).toHaveClass(/completed/);
});

test('shows the remaining item count', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('One');
  await input.press('Enter');
  await input.fill('Two');
  await input.press('Enter');
  await expect(page.locator('.todo-count')).toContainText('2 items left');
});