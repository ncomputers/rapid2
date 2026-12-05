import { test, expect } from '@playwright/test';

test.describe('Contact Form & Lead Capture Tests', () => {
  test('Contact form fields render and enforce required attributes', async ({ page }) => {
    await page.goto('/contact');

    const nameInput = page.locator('#name');
    const emailInput = page.locator('#email');
    const phoneInput = page.locator('#phone');
    const messageInput = page.locator('#message');
    const submitBtn = page.getByRole('button', { name: /Send Project Brief/i });

    await expect(nameInput).toBeVisible();
    await expect(emailInput).toBeVisible();
    await expect(phoneInput).toBeVisible();
    await expect(messageInput).toBeVisible();
    await expect(submitBtn).toBeVisible();

    // Verify required attributes (name, email, phone required; message optional for low-friction lead capture)
    await expect(nameInput).toHaveAttribute('required', '');
    await expect(emailInput).toHaveAttribute('required', '');
    await expect(phoneInput).toHaveAttribute('required', '');
    await expect(messageInput).not.toHaveAttribute('required', '');

    // Test filling in values
    await nameInput.fill('Playwright Test User');
    await emailInput.fill('test@rapidcorp.in');
    await phoneInput.fill('+91 98285 19299');
    await messageInput.fill('Automated e2e test verification message.');

    await expect(nameInput).toHaveValue('Playwright Test User');
  });

  test('Ask Price on a service page opens the product quote form', async ({ page }) => {
    await page.goto('/services/firewall-security');
    await page.getByRole('link', { name: /^Ask price for / }).first().click();
    await expect(page).toHaveURL(/\/products\/networking\/firewall\/.+#quote$/);
    await expect(page.locator('#quote-name')).toBeVisible();
  });

  test('Product page form sends the product with the lead', async ({ page }) => {
    let body: Record<string, string> = {};
    // Mocked: never deliver a test lead.
    await page.route('**/api/contact', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ json: { ok: true } });
    });
    await page.goto('/products/networking/network-switch/tp-link-omada-poe-switch-28-port-l2-plus-managed-24-ge-plus-4-sg2428p');
    await page.locator('#quote-name').fill('Test');
    await page.locator('#quote-phone').fill('9999999999');
    // Don't load real WhatsApp; just capture the link the form opens.
    await page.context().route('https://wa.me/**', (route) => route.fulfill({ body: 'ok' }));
    const popup = page.waitForEvent('popup');
    await page.getByRole('button', { name: 'Get Price on WhatsApp' }).click();
    await expect(page.getByText('Thank you. We will contact you')).toBeVisible();
    expect(body.message).toContain('SG2428P');
    const wa = decodeURIComponent((await popup).url());
    expect(wa).toContain('919828519299');
    expect(wa).toContain('SG2428P');
    expect(wa).toContain('Name: Test');
  });

  test('Product search finds products', async ({ page }) => {
    await page.goto('/products');
    await page.locator('#product-search').fill('fortigate 60f');
    await page.locator('#product-search').press('Enter');
    await expect(page).toHaveURL(/\/products\/search\?q=fortigate/);
    await page.goto('/products/search');
    await page.locator('#product-search').fill('sg2428p');
    await page.locator('#product-search').press('Enter');
    await expect(page.locator('main a[href$="-sg2428p"]').first()).toBeVisible();
    await expect(page.getByRole('status')).toContainText('1 products');
  });

  test('Catalogue product page shows specs and the quote form', async ({ page }) => {
    await page.goto('/products/computers/desktop/dell-optiplex-3070-sff-i5-9th-gen');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Dell OptiPlex 3070');
    await expect(page.getByRole('heading', { name: 'Specifications' })).toBeVisible();
    await expect(page.getByText('Refurbished').first()).toBeVisible();
    await expect(page.locator('#quote-name')).toBeVisible();
  });

  test('Old product links redirect to the new URLs', async ({ page }) => {
    await page.goto('/products/canon-mf3010');
    await expect(page).toHaveURL(/\/products\/printers\/printer$/);
    await page.goto('/products/fortigate-60f');
    await expect(page).toHaveURL(/\/products\/networking\/firewall$/);
    await page.goto('/products/dell-optiplex-3070-sff-i5-9th-gen');
    await expect(page).toHaveURL(/\/products\/computers\/desktop\/dell-optiplex-3070-sff-i5-9th-gen$/);
  });

  test('Category filters narrow the list', async ({ page }) => {
    await page.goto('/products/networking/network-switch');
    await page.locator('#f-brand').selectOption({ index: 1 });
    await expect(page).toHaveURL(/brand=/, { timeout: 15000 });
    await page.locator('#f-sort').selectOption('price-asc');
    await expect(page).toHaveURL(/sort=price-asc/, { timeout: 15000 });
    await expect(page.locator('main ul li').first()).toBeVisible();
  });

  test('Product form shows an error when the lead is not delivered', async ({ page }) => {
    await page.route('**/api/contact', (route) => route.fulfill({ status: 502, json: { error: 'x' } }));
    await page.goto('/products/networking/network-switch/tp-link-omada-poe-switch-28-port-l2-plus-managed-24-ge-plus-4-sg2428p');
    await page.locator('#quote-name').fill('Test');
    await page.locator('#quote-phone').fill('9999999999');
    await page.getByRole('button', { name: 'Get Price on WhatsApp' }).click();
    await expect(page.getByText('Could not send the form')).toBeVisible();
  });
});
