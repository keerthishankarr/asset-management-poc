import { test, expect } from '@playwright/test';

test.describe('Asset Detail Header Layout', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to assets page first
    await page.goto('http://localhost:4201/assets');
    
    // Wait for the assets table to load
    await page.waitForSelector('.asset-list-container');
    await page.waitForSelector('tbody tr', { timeout: 10000 });
  });

  test('should analyze current header layout structure', async ({ page }) => {
    // Click on the first asset name to navigate to details
    const firstAssetLink = page.locator('.asset-name-link').first();
    await expect(firstAssetLink).toBeVisible();
    
    // Get asset name for reference
    const assetName = await firstAssetLink.locator('strong').textContent();
    console.log(`Clicking on asset: ${assetName}`);
    
    await firstAssetLink.click();
    
    // Wait for detail page to load
    await page.waitForURL('**/assets/**');
    await page.waitForSelector('.asset-detail-container', { timeout: 10000 });
    
    // Analyze current header structure
    const headerAnalysis = await page.evaluate(() => {
      const container = document.querySelector('.asset-detail-container');
      if (!container) return { error: 'Asset detail container not found' };
      
      // Look for common header elements
      const possibleHeaders = [
        '.asset-detail-header',
        '.page-header', 
        '.header-section',
        '.detail-header',
        'header',
        '.asset-header'
      ];
      
      let headerElement = null;
      for (const selector of possibleHeaders) {
        headerElement = container.querySelector(selector);
        if (headerElement) break;
      }
      
      if (!headerElement) {
        // If no specific header, analyze the top section
        headerElement = container.children[0] as HTMLElement;
      }
      
      if (!headerElement) return { error: 'No header element found' };
      
      // Analyze the structure
      const headerRect = headerElement.getBoundingClientRect();
      const headerStyles = window.getComputedStyle(headerElement);
      
      // Find back button
      const backButton = headerElement.querySelector('button') || 
                        document.querySelector('button[nz-button]') ||
                        document.querySelector('.back-button') ||
                        container.querySelector('button');
      
      // Find asset name
      const assetNameElements = [
        headerElement.querySelector('h1'),
        headerElement.querySelector('h2'), 
        headerElement.querySelector('.asset-name'),
        headerElement.querySelector('.title')
      ].filter(el => el);
      
      // Find category
      const categoryElements = [
        headerElement.querySelector('.ant-tag'),
        headerElement.querySelector('.category'),
        headerElement.querySelector('nz-tag')
      ].filter(el => el);
      
      // Find edit button
      const editButton = headerElement.querySelector('button[nzType="primary"]') ||
                        headerElement.querySelector('.edit-button') ||
                        Array.from(headerElement.querySelectorAll('button'))
                          .find(btn => btn.textContent?.includes('Edit'));
      
      return {
        headerInfo: {
          className: headerElement.className,
          tagName: headerElement.tagName,
          innerHTML: headerElement.innerHTML.substring(0, 500) + '...',
          styles: {
            display: headerStyles.display,
            flexDirection: headerStyles.flexDirection,
            justifyContent: headerStyles.justifyContent,
            alignItems: headerStyles.alignItems,
            position: headerStyles.position
          },
          dimensions: {
            width: headerRect.width,
            height: headerRect.height,
            top: headerRect.top,
            left: headerRect.left
          }
        },
        elements: {
          backButton: backButton ? {
            exists: true,
            text: backButton.textContent?.trim(),
            className: backButton.className,
            position: backButton.getBoundingClientRect(),
            styles: {
              position: window.getComputedStyle(backButton).position,
              float: window.getComputedStyle(backButton).float,
              textAlign: window.getComputedStyle(backButton).textAlign
            }
          } : { exists: false },
          
          assetName: assetNameElements.length > 0 ? {
            exists: true,
            text: assetNameElements[0]?.textContent?.trim(),
            tagName: assetNameElements[0]?.tagName,
            className: assetNameElements[0]?.className,
            position: assetNameElements[0]?.getBoundingClientRect(),
            styles: {
              textAlign: window.getComputedStyle(assetNameElements[0]).textAlign,
              float: window.getComputedStyle(assetNameElements[0]).float
            }
          } : { exists: false },
          
          category: categoryElements.length > 0 ? {
            exists: true,
            text: categoryElements[0]?.textContent?.trim(),
            className: categoryElements[0]?.className,
            position: categoryElements[0]?.getBoundingClientRect()
          } : { exists: false },
          
          editButton: editButton ? {
            exists: true,
            text: editButton.textContent?.trim(),
            className: editButton.className,
            position: editButton.getBoundingClientRect(),
            styles: {
              position: window.getComputedStyle(editButton).position,
              float: window.getComputedStyle(editButton).float,
              textAlign: window.getComputedStyle(editButton).textAlign
            }
          } : { exists: false }
        }
      };
    });
    
    console.log('=== Asset Detail Header Analysis ===');
    console.log(JSON.stringify(headerAnalysis, null, 2));
    
    // Take screenshot for visual debugging
    await page.screenshot({ 
      path: 'tests/asset-detail-header-current.png',
      fullPage: false
    });
  });

  test('should check header layout requirements', async ({ page }) => {
    // Navigate to detail page
    const firstAssetLink = page.locator('.asset-name-link').first();
    await firstAssetLink.click();
    await page.waitForURL('**/assets/**');
    await page.waitForSelector('.asset-detail-container', { timeout: 10000 });
    
    // Check layout requirements
    const layoutCheck = await page.evaluate(() => {
      const issues = [];
      const requirements = {
        backButtonTopLeft: false,
        assetNameLeftAligned: false, 
        categoryWithAssetName: false,
        editButtonRightAligned: false,
        correctRowStructure: false
      };
      
      // Find elements
      const container = document.querySelector('.asset-detail-container');
      const backButton = container?.querySelector('button');
      const assetName = container?.querySelector('h1, h2, .asset-name, .title');
      const category = container?.querySelector('.ant-tag, nz-tag, .category');
      const editButton = Array.from(container?.querySelectorAll('button') || [])
        .find(btn => btn.textContent?.includes('Edit'));
      
      // Check back button position
      if (backButton) {
        const backRect = backButton.getBoundingClientRect();
        const containerRect = container?.getBoundingClientRect();
        
        if (containerRect) {
          const isTopLeft = backRect.top <= containerRect.top + 50 && 
                           backRect.left <= containerRect.left + 50;
          requirements.backButtonTopLeft = isTopLeft;
          if (!isTopLeft) {
            issues.push(`Back button not in top-left. Position: top=${backRect.top}, left=${backRect.left}`);
          }
        }
      } else {
        issues.push('Back button not found');
      }
      
      // Check asset name alignment
      if (assetName) {
        const nameStyles = window.getComputedStyle(assetName);
        const isLeftAligned = nameStyles.textAlign === 'left' || nameStyles.textAlign === 'start';
        requirements.assetNameLeftAligned = isLeftAligned;
        if (!isLeftAligned) {
          issues.push(`Asset name not left-aligned. Text-align: ${nameStyles.textAlign}`);
        }
      } else {
        issues.push('Asset name element not found');
      }
      
      // Check if asset name and category are in same row
      if (assetName && category) {
        const nameRect = assetName.getBoundingClientRect();
        const categoryRect = category.getBoundingClientRect();
        const sameRow = Math.abs(nameRect.top - categoryRect.top) < 30; // 30px tolerance
        requirements.categoryWithAssetName = sameRow;
        if (!sameRow) {
          issues.push(`Asset name and category not in same row. Name top: ${nameRect.top}, Category top: ${categoryRect.top}`);
        }
      }
      
      // Check edit button right alignment
      if (editButton) {
        const editStyles = window.getComputedStyle(editButton);
        const parentElement = editButton.parentElement;
        const parentStyles = parentElement ? window.getComputedStyle(parentElement) : null;
        
        const isRightAligned = editStyles.float === 'right' || 
                              parentStyles?.textAlign === 'right' ||
                              parentStyles?.justifyContent === 'flex-end' ||
                              editStyles.position === 'absolute';
        
        requirements.editButtonRightAligned = isRightAligned;
        if (!isRightAligned) {
          issues.push(`Edit button not right-aligned. Float: ${editStyles.float}, Parent align: ${parentStyles?.textAlign}`);
        }
      } else {
        issues.push('Edit button not found');
      }
      
      return {
        requirements,
        issues,
        summary: {
          totalRequirements: Object.keys(requirements).length,
          metRequirements: Object.values(requirements).filter(Boolean).length,
          totalIssues: issues.length
        }
      };
    });
    
    console.log('=== Layout Requirements Check ===');
    console.log('Requirements met:', layoutCheck.summary);
    console.log('Issues found:', layoutCheck.issues);
    
    // Take focused screenshot of just the header area
    const headerArea = page.locator('.asset-detail-container').first();
    await headerArea.screenshot({ 
      path: 'tests/asset-detail-header-issues.png'
    });
  });

  test('should suggest CSS fixes for header layout', async ({ page }) => {
    // Navigate to detail page
    const firstAssetLink = page.locator('.asset-name-link').first();
    await firstAssetLink.click();
    await page.waitForURL('**/assets/**');
    await page.waitForSelector('.asset-detail-container', { timeout: 10000 });
    
    // Generate CSS fix suggestions
    const suggestions = await page.evaluate(() => {
      const fixes = [];
      
      // Analyze current structure and suggest improvements
      const container = document.querySelector('.asset-detail-container');
      if (!container) return ['Container not found'];
      
      fixes.push('/* Correct Header Layout Structure */');
      fixes.push('.asset-detail-header {');
      fixes.push('  display: flex;');
      fixes.push('  flex-direction: column;');
      fixes.push('  gap: 16px;');
      fixes.push('  padding: 24px;');
      fixes.push('}');
      fixes.push('');
      
      fixes.push('/* Back Button - Top Left */');
      fixes.push('.back-button-row {');
      fixes.push('  display: flex;');
      fixes.push('  justify-content: flex-start;');
      fixes.push('  width: 100%;');
      fixes.push('}');
      fixes.push('');
      
      fixes.push('.back-button {');
      fixes.push('  align-self: flex-start;');
      fixes.push('  margin-bottom: 16px;');
      fixes.push('}');
      fixes.push('');
      
      fixes.push('/* Asset Name and Edit Button Row */');
      fixes.push('.title-row {');
      fixes.push('  display: flex;');
      fixes.push('  justify-content: space-between;');
      fixes.push('  align-items: center;');
      fixes.push('  width: 100%;');
      fixes.push('}');
      fixes.push('');
      
      fixes.push('.title-left {');
      fixes.push('  display: flex;');
      fixes.push('  align-items: center;');
      fixes.push('  gap: 12px;');
      fixes.push('  flex: 1;');
      fixes.push('}');
      fixes.push('');
      
      fixes.push('.asset-title {');
      fixes.push('  margin: 0;');
      fixes.push('  text-align: left;');
      fixes.push('  font-size: 24px;');
      fixes.push('  font-weight: 600;');
      fixes.push('}');
      fixes.push('');
      
      fixes.push('.title-right {');
      fixes.push('  display: flex;');
      fixes.push('  align-items: center;');
      fixes.push('}');
      fixes.push('');
      
      fixes.push('.edit-button {');
      fixes.push('  margin-left: auto;');
      fixes.push('}');
      
      return fixes;
    });
    
    console.log('=== Suggested CSS Fixes ===');
    suggestions.forEach(line => console.log(line));
  });
});