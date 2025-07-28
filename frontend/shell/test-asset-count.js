const { chromium } = require('playwright');

(async () => {
  console.log('Starting test for asset count display...');
  
  const browser = await chromium.launch({ 
    headless: false,
    slowMo: 1000
  });
  
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    // Navigate to the asset management page
    console.log('Navigating to asset management page...');
    await page.goto('http://localhost:4200/assets');
    
    // Wait for the page to load
    await page.waitForSelector('.asset-list-container', { timeout: 10000 });
    console.log('Page loaded successfully');
    
    // Check if the old description text is gone
    const oldDescription = await page.locator('p:has-text("Manage and view your")');
    const oldDescriptionExists = await oldDescription.count() > 0;
    console.log('Old description text removed:', !oldDescriptionExists);
    
    // Check if the Asset Hierarchy title exists
    const hierarchyTitle = await page.locator('.hierarchy-title');
    const hierarchyTitleExists = await hierarchyTitle.count() > 0;
    console.log('Asset Hierarchy title exists:', hierarchyTitleExists);
    
    if (hierarchyTitleExists) {
      // Check if the title contains "Asset Hierarchy"
      const titleText = await page.locator('.hierarchy-title span').textContent();
      console.log('Title text:', titleText?.trim());
      
      // Check if the asset count tag exists
      const assetCountTag = await page.locator('.asset-count-tag');
      const assetCountTagExists = await assetCountTag.count() > 0;
      console.log('Asset count tag exists:', assetCountTagExists);
      
      if (assetCountTagExists) {
        const countText = await assetCountTag.textContent();
        console.log('Asset count text:', countText?.trim());
        
        // Verify the format is correct (should contain "assets")
        const hasCorrectFormat = countText?.includes('assets');
        console.log('Asset count format correct:', hasCorrectFormat);
      }
    }
    
    // Check overall layout
    const headerSection = await page.locator('.page-header h1');
    const headerText = await headerSection.textContent();
    console.log('Page header text:', headerText?.trim());
    
    // Take a screenshot for visual verification
    await page.screenshot({ path: 'asset-count-test.png', fullPage: true });
    console.log('Screenshot saved as asset-count-test.png');
    
    console.log('✅ Asset count display test completed successfully');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
  
  await page.waitForTimeout(3000);
  await browser.close();
  console.log('Browser closed');
})();