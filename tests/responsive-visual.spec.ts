import { test, expect } from '@playwright/test';

test.describe('Responsive Layout & Visual Integrity Tests', () => {
  const pagesToTest = ['/', '/about', '/services', '/services/cctv-surveillance', '/products', '/products/security', '/products/networking/network-switch', '/products/networking/network-switch/tp-link-omada-poe-switch-28-port-l2-plus-managed-24-ge-plus-4-sg2428p', '/services/firewall-security', '/services/wifi-solutions', '/services/biometric-attendance', '/contact'];

  for (const p of pagesToTest) {
    test(`Verify no horizontal scroll overflow on ${p}`, async ({ page }) => {
      await page.goto(p);

      // Verify page layout doesn't overflow viewport horizontally
      const isOverflowing = await page.evaluate(() => {
        return document.documentElement.scrollWidth > window.innerWidth;
      });
      expect(isOverflowing).toBe(false);

      // A WhatsApp link is always reachable (floating button, or the product page action bar)
      await expect(page.locator('a[href*="wa.me/919828519299"]:visible').first()).toBeVisible();
    });
  }

  test('Header CTA stays inside the viewport', async ({ page, isMobile }) => {
    test.skip(isMobile, 'CTA is in the drawer on mobile');
    await page.goto('/');
    const box = await page.locator('header').getByRole('link', { name: /Get Consultation/i }).boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
  });
});
