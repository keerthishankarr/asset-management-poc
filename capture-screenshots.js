const { chromium } = require('@playwright/test');

async function captureScreenshots() {
  console.log('Starting screenshot capture process for /assets pages...');

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    // Screenshot 1: Main /assets page (combined view with tree and table)
    console.log('Capturing main /assets page...');
    await page.goto('http://localhost:4200/assets', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(3000); // Wait for data to load
    await page.screenshot({
      path: 'docs/screenshots/01-assets-main-page.png',
      fullPage: true
    });

    // Screenshot 2: Assets page with tree expanded
    console.log('Capturing assets page with hierarchy tree expanded...');
    const expandAllButton = page.locator('button:has-text("Expand All")');
    if (await expandAllButton.count() > 0) {
      await expandAllButton.first().click();
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: 'docs/screenshots/02-assets-tree-expanded.png',
        fullPage: true
      });
    }

    // Screenshot 3: Assets page with search filter applied
    console.log('Capturing assets page with search filter...');
    await page.goto('http://localhost:4200/assets', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    const searchInput = page.locator('input[placeholder*="Search"], input[placeholder*="search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('customer');
      await page.waitForTimeout(1500);
      await page.screenshot({
        path: 'docs/screenshots/03-assets-search-filter.png',
        fullPage: true
      });
    }

    // Screenshot 4: Assets page with category filter
    console.log('Capturing assets page with category filter...');
    await page.goto('http://localhost:4200/assets', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Try to open category dropdown and select a category
    const categorySelect = page.locator('nz-select[placeholder*="categor" i], nz-select[placeholder*="Select categor" i]').first();
    if (await categorySelect.count() > 0) {
      await categorySelect.click();
      await page.waitForTimeout(500);
      // Select "Customer" category if available
      const customerOption = page.locator('nz-option-item:has-text("Customer")').first();
      if (await customerOption.count() > 0) {
        await customerOption.click();
        await page.waitForTimeout(1500);
        await page.screenshot({
          path: 'docs/screenshots/04-assets-category-filter.png',
          fullPage: true
        });
      }
    }

    // Screenshot 5: Create Customer page
    console.log('Capturing Create Customer page...');
    await page.goto('http://localhost:4200/assets/create/customer', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: 'docs/screenshots/05-create-customer.png',
      fullPage: true
    });

    // Screenshot 6: Create Depot page
    console.log('Capturing Create Depot page...');
    await page.goto('http://localhost:4200/assets/create/depot', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: 'docs/screenshots/06-create-depot.png',
      fullPage: true
    });

    // Screenshot 7: Create Location page
    console.log('Capturing Create Location page...');
    await page.goto('http://localhost:4200/assets/create/location', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: 'docs/screenshots/07-create-location.png',
      fullPage: true
    });

    // Screenshot 8: Create Chargepoint page
    console.log('Capturing Create Chargepoint page...');
    await page.goto('http://localhost:4200/assets/create/chargepoint', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: 'docs/screenshots/08-create-chargepoint.png',
      fullPage: true
    });

    // Screenshot 9: Create EVSE page
    console.log('Capturing Create EVSE page...');
    await page.goto('http://localhost:4200/assets/create/evse', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: 'docs/screenshots/09-create-evse.png',
      fullPage: true
    });

    // Screenshot 10: Create Fleet page
    console.log('Capturing Create Fleet page...');
    await page.goto('http://localhost:4200/assets/create/fleet', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: 'docs/screenshots/10-create-fleet.png',
      fullPage: true
    });

    // Screenshot 11: Create Vehicle page
    console.log('Capturing Create Vehicle page...');
    await page.goto('http://localhost:4200/assets/create/vehicle', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({
      path: 'docs/screenshots/11-create-vehicle.png',
      fullPage: true
    });

    // Screenshot 12: Asset detail drawer (if we can click on an asset)
    console.log('Capturing asset detail view...');
    await page.goto('http://localhost:4200/assets', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Try to click on first asset ID link in the table
    const firstAssetLink = page.locator('table tbody tr td a, table tbody tr td .asset-id-link').first();
    if (await firstAssetLink.count() > 0 && await firstAssetLink.isVisible()) {
      await firstAssetLink.click();
      await page.waitForTimeout(2000);
      await page.screenshot({
        path: 'docs/screenshots/12-asset-detail-drawer.png',
        fullPage: true
      });
    }

    // Screenshot 13: Tree node selected with table filtered
    console.log('Capturing tree node selection with filtered table...');
    await page.goto('http://localhost:4200/assets', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Click on first tree node
    const firstTreeNode = page.locator('.ant-tree-node-content-wrapper').first();
    if (await firstTreeNode.count() > 0) {
      await firstTreeNode.click();
      await page.waitForTimeout(1500);
      await page.screenshot({
        path: 'docs/screenshots/13-tree-node-selected.png',
        fullPage: true
      });
    }

    // Screenshot 14: Pagination view
    console.log('Capturing pagination...');
    await page.goto('http://localhost:4200/assets', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);

    // Scroll to pagination area
    const pagination = page.locator('nz-pagination, .ant-pagination').first();
    if (await pagination.count() > 0) {
      await pagination.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      await page.screenshot({
        path: 'docs/screenshots/14-pagination.png',
        fullPage: false
      });
    }

    console.log('\nScreenshot capture complete!');
    console.log('Screenshots saved to docs/screenshots/');
    console.log('\nCaptured screenshots:');
    console.log('1. Main /assets page (combined tree + table view)');
    console.log('2. Assets page with hierarchy tree fully expanded');
    console.log('3. Assets page with search filter applied');
    console.log('4. Assets page with category filter applied');
    console.log('5. Create Customer page');
    console.log('6. Create Depot page');
    console.log('7. Create Location page');
    console.log('8. Create Chargepoint page');
    console.log('9. Create EVSE page');
    console.log('10. Create Fleet page');
    console.log('11. Create Vehicle page');
    console.log('12. Asset detail drawer view');
    console.log('13. Tree node selected with filtered table');
    console.log('14. Pagination controls');

  } catch (error) {
    console.error('Error capturing screenshots:', error);
  } finally {
    await browser.close();
  }
}

// Run the screenshot capture
captureScreenshots().catch(console.error);
