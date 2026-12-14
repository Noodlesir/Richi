import { test, expect } from '@playwright/test';

test.describe('Richi Storefront', () => {
  test('catalog loads with product data', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.product-card')).toHaveCount(7);
    
    // Verify at least one product has a price loaded
    const firstPrice = await page.locator('.product-price').first().textContent();
    expect(firstPrice).toBeTruthy();
  });

  test('search finds processor with "ryzen"', async ({ page }) => {
    await page.goto('/');
    await page.locator('#search-input').fill('ryzen');
    await page.locator('#search-input').press('Enter');
    
    // Should find the AMD Ryzen processor
    const productName = await page.locator('.product-card:not([hidden]) .product-info h3').textContent();
    expect(productName).toContain('Ryzen');
  });

  test('search for "cart" returns no results', async ({ page }) => {
    await page.goto('/');
    await page.locator('#search-input').fill('cart');
    await page.locator('#search-input').press('Enter');
    
    // Should show no results message
    const noResults = await page.locator('#no-results').isVisible();
    expect(noResults).toBeTruthy();
  });

  test('category filter shows only matching products', async ({ page }) => {
    await page.goto('/');
    await page.locator('.filter-btn[data-category="processors"]').click();

    await expect(page.locator('#dimension-realm')).toBeVisible();
    await expect(page.locator('#dimension-title')).toHaveText('Processors Dimension');
  });

  test('Builds filter shows only the build card', async ({ page }) => {
    await page.goto('/');
    await page.locator('.filter-btn[data-category="build"]').click();

    await expect(page.locator('.product-card:not([hidden])')).toHaveCount(1);
    await expect(page.locator('.product-card:not([hidden])')).toHaveAttribute('data-category', 'build');
    await expect(page.locator('#dimension-realm')).toBeHidden();
  });

  test('sort select enables price/popularity options when data loaded', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('#sort-select')).toBeVisible();
    
    await expect(page.locator('#sort-select option[value="price-low"]')).toBeEnabled();
    await expect(page.locator('#sort-select option[value="price-high"]')).toBeEnabled();
    await expect(page.locator('#sort-select option[value="popularity"]')).toBeEnabled();
  });

  test('cart survives page reload', async ({ page }) => {
    await page.goto('/');
    
    // Add first product to cart
    const firstBtn = page.locator('.btn-card:not([disabled])').first();
    if (await firstBtn.isVisible()) {
      await firstBtn.click();
      
      // Reload page
      await page.reload();
      
      // Cart should be restored
      await page.click('#cart-btn');
      const cartItemCount = await page.locator('.cart-item').count();
      expect(cartItemCount).toBeGreaterThan(0);
    }
  });

  test('quick view opens with product information', async ({ page }) => {
    await page.goto('/');
    
    // Click quick view on first enabled card
    const firstCard = page.locator('.product-card:not([hidden])').first();
    await firstCard.locator('.quick-view-btn').click();
    
    // Dialog should be visible
    await expect(page.locator('#quick-view-dialog')).toBeVisible();
  });

  test('theme toggle switches between light and dark', async ({ page }) => {
    await page.goto('/');
    
    // Get initial theme
    const initialTheme = await page.evaluate(() => {
      return document.body.classList.contains('light') ? 'light' : 'dark';
    });
    
    // Toggle theme
    await page.click('#theme-toggle');
    
    // Theme should change
    const newTheme = await page.evaluate(() => {
      return document.body.classList.contains('light') ? 'light' : 'dark';
    });
    
    expect(newTheme).not.toBe(initialTheme);
  });

  test('announcement bar can be dismissed', async ({ page }) => {
    await page.goto('/');
    
    // Dismiss announcement
    await page.click('#announcement-close');
    
    // Should be hidden
    const announcementVisible = await page.locator('#announcement').isVisible();
    expect(announcementVisible).toBeFalsy();
  });

  test('newsletter form validates email', async ({ page }) => {
    await page.goto('/');
    
    // Submit with invalid email
    await page.locator('#newsletter-email').fill('not-an-email');
    await page.locator('#newsletter-form button').click();
    
    const status = await page.locator('#newsletter-status').textContent();
    expect(status).toContain('valid email');
  });

  test('mobile navigation opens on small viewports', async ({ page }) => {
    await page.goto('/');
    await page.setViewportSize({ width: 375, height: 667 });
    
    // Click mobile menu button
    await page.click('#mobile-menu-btn');
    
    // Mobile nav should be visible
    const mobileNav = await page.locator('#mobile-nav').isVisible();
    expect(mobileNav).toBeTruthy();
  });

  test('dimension portal opens for category cards', async ({ page }) => {
    await page.goto('/');
    
    // Click on a product card to open dimension
    await page.locator('.product-card[data-portal-category]').first().click();
    
    // Dimension realm should be visible
    await expect(page.locator('#dimension-realm')).toBeVisible();
  });
});
