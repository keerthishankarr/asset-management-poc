const { chromium } = require('playwright');

(async () => {
  console.log('Starting Playwright test for Chargepoint creation...');
  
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
    await page.waitForSelector('.add-asset-controls', { timeout: 10000 });
    console.log('Page loaded successfully');
    
    // Check if the Add Asset dropdown button exists
    const dropdownButton = await page.locator('.add-asset-dropdown button:last-child');
    const dropdownButtonExists = await dropdownButton.count() > 0;
    console.log('Add Asset dropdown button exists:', dropdownButtonExists);
    
    if (dropdownButtonExists) {
      // Click the dropdown button to open the menu
      console.log('Clicking dropdown button to open menu...');
      await dropdownButton.click();
      
      // Wait for dropdown menu to appear
      await page.waitForSelector('.ant-dropdown-menu', { timeout: 5000 });
      console.log('Dropdown menu opened');
      
      // Check if the Chargepoint option exists
      const chargepointOption = await page.locator('.ant-dropdown-menu li:has-text("Chargepoint")');
      const chargepointExists = await chargepointOption.count() > 0;
      console.log('Chargepoint option exists:', chargepointExists);
      
      if (chargepointExists) {
        console.log('Testing Chargepoint option click...');
        await chargepointOption.click();
        await page.waitForTimeout(2000);
        
        // Check if we navigated to chargepoint creation page
        const currentUrl = page.url();
        if (currentUrl.includes('/assets/create/chargepoint')) {
          console.log('✅ Chargepoint option navigation successful');
          
          // Test the form elements
          console.log('Testing form elements...');
          
          // Check if key form fields exist
          const chargepointNameField = await page.locator('#chargepointName');
          const customerSelect = await page.locator('#customer');
          const depotSelect = await page.locator('#depot');
          const locationSelect = await page.locator('#location');
          const typeSelect = await page.locator('#type');
          const statusSelect = await page.locator('#status');
          const saveButton = await page.locator('button:has-text("Create Chargepoint")');
          
          const fieldsExist = [
            await chargepointNameField.count() > 0,
            await customerSelect.count() > 0,
            await depotSelect.count() > 0,
            await locationSelect.count() > 0,
            await typeSelect.count() > 0,
            await statusSelect.count() > 0,
            await saveButton.count() > 0
          ];
          
          console.log('Form fields exist:', {
            chargepointName: fieldsExist[0],
            customer: fieldsExist[1],
            depot: fieldsExist[2], 
            location: fieldsExist[3],
            type: fieldsExist[4],
            status: fieldsExist[5],
            saveButton: fieldsExist[6]
          });
          
          // Test form validation - save button should be disabled initially
          const saveButtonDisabled = await saveButton.isDisabled();
          console.log('Save button initially disabled (validation):', saveButtonDisabled);
          
          // Fill in the chargepoint name
          await chargepointNameField.fill('Test Chargepoint');
          console.log('Filled chargepoint name');
          
          // Test customer dropdown
          await customerSelect.click();
          await page.waitForTimeout(500);
          
          const customerOptions = await page.locator('.ant-select-dropdown .ant-select-item');
          const customerOptionsCount = await customerOptions.count();
          console.log(`Found ${customerOptionsCount} customer options`);
          
          if (customerOptionsCount > 0) {
            await customerOptions.first().click();
            console.log('Selected first customer');
            await page.waitForTimeout(1000);
            
            // Check if depot dropdown is now enabled
            const depotDisabled = await depotSelect.isDisabled();
            console.log('Depot dropdown enabled after customer selection:', !depotDisabled);
            
            if (!depotDisabled) {
              // Test depot dropdown
              await depotSelect.click();
              await page.waitForTimeout(1000);
              
              const depotOptions = await page.locator('.ant-select-dropdown .ant-select-item');
              const depotOptionsCount = await depotOptions.count();
              console.log(`Found ${depotOptionsCount} depot options`);
              
              if (depotOptionsCount > 0) {
                await depotOptions.first().click();
                console.log('Selected first depot');
                await page.waitForTimeout(1000);
                
                // Check if location dropdown is now enabled
                const locationDisabled = await locationSelect.isDisabled();
                console.log('Location dropdown enabled after depot selection:', !locationDisabled);
                
                if (!locationDisabled) {
                  // Test location dropdown
                  await locationSelect.click();
                  await page.waitForTimeout(1000);
                  
                  const locationOptions = await page.locator('.ant-select-dropdown .ant-select-item');
                  const locationOptionsCount = await locationOptions.count();
                  console.log(`Found ${locationOptionsCount} location options`);
                  
                  if (locationOptionsCount > 0) {
                    await locationOptions.first().click();
                    console.log('Selected first location');
                    await page.waitForTimeout(500);
                    
                    // Check if save button is now enabled
                    const saveButtonEnabledNow = await saveButton.isEnabled();
                    console.log('Save button enabled after required fields filled:', saveButtonEnabledNow);
                  }
                }
              }
            }
          }
          
          console.log('✅ Chargepoint creation form test completed');
          
        } else {
          console.log('❌ Chargepoint option navigation failed - URL:', currentUrl);
        }
      }
    }
    
    console.log('✅ Chargepoint creation test completed successfully');
    
  } catch (error) {
    console.error('❌ Test failed with error:', error.message);
  }
  
  await page.waitForTimeout(3000);
  await browser.close();
  console.log('Browser closed');
})();