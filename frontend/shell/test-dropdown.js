const { chromium } = require('playwright');

(async () => {
  console.log('Starting Playwright test for Add Asset dropdown...');
  
  const browser = await chromium.launch({ 
    headless: false, // Set to false to see the browser in action
    slowMo: 1000 // Slow down actions by 1 second for visibility
  });
  
  const context = await browser.newContext();
  const page = await context.newPage();
  
  try {
    // Navigate to the asset management page
    console.log('Navigating to asset management page...');
    await page.goto('http://localhost:4200/assets');
    
    // Wait for the page to load
    await page.waitForSelector('.add-asset-controls', { timeout: 10000 });
    console.log('Page loaded successfully');
    
    // Check if the Add Asset button group exists
    const buttonGroup = await page.locator('.add-asset-dropdown');
    const buttonGroupExists = await buttonGroup.count() > 0;
    console.log('Add Asset button group exists:', buttonGroupExists);
    
    if (buttonGroupExists) {
      // Check if both buttons exist in the group
      const mainButton = await page.locator('.add-asset-dropdown button:first-child');
      const dropdownButton = await page.locator('.add-asset-dropdown button:last-child');
      
      const mainButtonExists = await mainButton.count() > 0;
      const dropdownButtonExists = await dropdownButton.count() > 0;
      
      console.log('Main "Add Asset" button exists:', mainButtonExists);
      console.log('Dropdown arrow button exists:', dropdownButtonExists);
      
      if (mainButtonExists) {
        const mainButtonText = await mainButton.textContent();
        console.log('Main button text:', mainButtonText?.trim());
      }
      
      if (dropdownButtonExists) {
        // Click the dropdown button to open the menu
        console.log('Clicking dropdown button to open menu...');
        await dropdownButton.click();
        
        // Wait for dropdown menu to appear
        await page.waitForSelector('.ant-dropdown-menu', { timeout: 5000 });
        console.log('Dropdown menu opened');
        
        // Check if all three menu items exist
        const customerOption = await page.locator('.ant-dropdown-menu li:has-text("Customer")');
        const depotOption = await page.locator('.ant-dropdown-menu li:has-text("Depot")');
        const locationOption = await page.locator('.ant-dropdown-menu li:has-text("Location")');
        
        const customerExists = await customerOption.count() > 0;
        const depotExists = await depotOption.count() > 0;
        const locationExists = await locationOption.count() > 0;
        
        console.log('Customer option exists:', customerExists);
        console.log('Depot option exists:', depotExists);
        console.log('Location option exists:', locationExists);
        
        // Test clicking on each option
        if (customerExists) {
          console.log('Testing Customer option click...');
          await customerOption.click();
          await page.waitForTimeout(1000);
          
          // Check if we navigated to customer creation page
          const currentUrl = page.url();
          if (currentUrl.includes('/assets/create/customer')) {
            console.log('✅ Customer option navigation successful');
            await page.goBack();
            await page.waitForTimeout(1000);
          } else {
            console.log('❌ Customer option navigation failed');
          }
        }
        
        // Re-open dropdown for next test
        await dropdownButton.click();
        await page.waitForSelector('.ant-dropdown-menu', { timeout: 5000 });
        
        if (depotExists) {
          console.log('Testing Depot option click...');
          await depotOption.click();
          await page.waitForTimeout(1000);
          
          // Check if we navigated to depot creation page
          const currentUrl = page.url();
          if (currentUrl.includes('/assets/create/depot')) {
            console.log('✅ Depot option navigation successful');
            await page.goBack();
            await page.waitForTimeout(1000);
          } else {
            console.log('❌ Depot option navigation failed');
          }
        }
        
        // Re-open dropdown for next test
        await dropdownButton.click();
        await page.waitForSelector('.ant-dropdown-menu', { timeout: 5000 });
        
        if (locationExists) {
          console.log('Testing Location option click...');
          await locationOption.click();
          await page.waitForTimeout(1000);
          
          // Check if we navigated to location creation page
          const currentUrl = page.url();
          if (currentUrl.includes('/assets/create/location')) {
            console.log('✅ Location option navigation successful');
            await page.goBack();
            await page.waitForTimeout(1000);
          } else {
            console.log('❌ Location option navigation failed');
          }
        }
        
        // Test main button click
        console.log('Testing main "Add Asset" button click...');
        await mainButton.click();
        await page.waitForTimeout(1000);
        
        const finalUrl = page.url();
        if (finalUrl.includes('/assets/create/customer')) {
          console.log('✅ Main button click navigation successful (goes to Customer creation)');
        } else {
          console.log('❌ Main button click navigation failed');
        }
      }
    }
    
    console.log('✅ Playwright test completed successfully');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
  
  // Keep browser open for a few seconds to see the final state
  await page.waitForTimeout(3000);
  await browser.close();
  console.log('Browser closed');
})();