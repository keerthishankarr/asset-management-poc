import { test, expect } from '@playwright/test';

test.describe('Assets Table Button Visibility', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:4201/assets');
    
    // Wait for the page to load
    await page.waitForSelector('.asset-list-container');
    await page.waitForSelector('nz-table', { timeout: 10000 });
  });

  test('should have fully visible View Details buttons', async ({ page }) => {
    // Wait for table to load with data
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    
    // Get all View Details buttons
    const viewDetailsButtons = page.locator('tbody tr button:has-text("View Details")');
    const buttonCount = await viewDetailsButtons.count();
    
    console.log(`Found ${buttonCount} View Details buttons`);
    
    if (buttonCount === 0) {
      console.log('No View Details buttons found - checking table structure');
      
      // Debug table structure
      const tableStructure = await page.evaluate(() => {
        const table = document.querySelector('nz-table');
        const tbody = table?.querySelector('tbody');
        const rows = tbody?.querySelectorAll('tr');
        
        return {
          tableExists: !!table,
          tbodyExists: !!tbody,
          rowCount: rows?.length || 0,
          firstRowHtml: rows?.[0]?.innerHTML || 'No rows found'
        };
      });
      
      console.log('Table structure:', tableStructure);
      return;
    }
    
    // Check visibility of each button
    for (let i = 0; i < buttonCount; i++) {
      const button = viewDetailsButtons.nth(i);
      
      // Get button properties
      const buttonInfo = await button.evaluate((el) => {
        const rect = el.getBoundingClientRect();
        const styles = window.getComputedStyle(el);
        const parentCell = el.closest('td');
        const parentCellRect = parentCell?.getBoundingClientRect();
        
        return {
          text: el.textContent?.trim(),
          isVisible: rect.width > 0 && rect.height > 0,
          dimensions: {
            width: rect.width,
            height: rect.height,
            left: rect.left,
            right: rect.right,
            top: rect.top,
            bottom: rect.bottom
          },
          styles: {
            display: styles.display,
            visibility: styles.visibility,
            opacity: styles.opacity,
            overflow: styles.overflow,
            position: styles.position,
            zIndex: styles.zIndex
          },
          parentCell: parentCellRect ? {
            width: parentCellRect.width,
            height: parentCellRect.height,
            left: parentCellRect.left,
            right: parentCellRect.right
          } : null,
          isTruncated: parentCellRect ? rect.right > parentCellRect.right : false,
          isClipped: parentCellRect ? (rect.left < parentCellRect.left || rect.right > parentCellRect.right) : false
        };
      });
      
      console.log(`Button ${i + 1}:`, buttonInfo);
      
      // Check if button is properly visible
      expect(buttonInfo.isVisible).toBe(true);
      
      if (buttonInfo.isTruncated || buttonInfo.isClipped) {
        console.log(`❌ Button ${i + 1} is clipped or truncated!`);
        console.log(`  Button right edge: ${buttonInfo.dimensions.right}`);
        console.log(`  Cell right edge: ${buttonInfo.parentCell?.right}`);
      } else {
        console.log(`✅ Button ${i + 1} is fully visible`);
      }
    }
    
    // Take screenshot for visual debugging
    await page.screenshot({ 
      path: 'tests/assets-table-buttons-debug.png',
      fullPage: false
    });
  });

  test('should debug table column widths and layout', async ({ page }) => {
    // Wait for table to load
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    
    // Get table layout information
    const tableInfo = await page.evaluate(() => {
      const table = document.querySelector('nz-table table');
      const headers = table?.querySelectorAll('thead th');
      const firstRow = table?.querySelector('tbody tr');
      const cells = firstRow?.querySelectorAll('td');
      
      const headerInfo = Array.from(headers || []).map((th, index) => {
        const rect = th.getBoundingClientRect();
        const styles = window.getComputedStyle(th);
        return {
          index,
          text: th.textContent?.trim(),
          width: rect.width,
          styles: {
            width: styles.width,
            minWidth: styles.minWidth,
            maxWidth: styles.maxWidth,
            textAlign: styles.textAlign
          }
        };
      });
      
      const cellInfo = Array.from(cells || []).map((td, index) => {
        const rect = td.getBoundingClientRect();
        const styles = window.getComputedStyle(td);
        const button = td.querySelector('button');
        const buttonRect = button?.getBoundingClientRect();
        
        return {
          index,
          content: td.textContent?.trim().substring(0, 50) + '...',
          width: rect.width,
          styles: {
            width: styles.width,
            minWidth: styles.minWidth,
            maxWidth: styles.maxWidth,
            overflow: styles.overflow,
            textOverflow: styles.textOverflow,
            whiteSpace: styles.whiteSpace
          },
          hasButton: !!button,
          buttonInfo: button ? {
            width: buttonRect?.width,
            height: buttonRect?.height,
            fitsInCell: buttonRect ? buttonRect.width <= rect.width : false
          } : null
        };
      });
      
      return {
        tableWidth: table?.getBoundingClientRect().width,
        headers: headerInfo,
        cells: cellInfo
      };
    });
    
    console.log('=== Table Layout Debug ===');
    console.log(`Table width: ${tableInfo.tableWidth}px`);
    
    console.log('\n=== Header Columns ===');
    tableInfo.headers.forEach((header, i) => {
      console.log(`Column ${i + 1}: "${header.text}" - Width: ${header.width}px (CSS: ${header.styles.width})`);
    });
    
    console.log('\n=== Data Cells ===');
    tableInfo.cells.forEach((cell, i) => {
      console.log(`Cell ${i + 1}: Width: ${cell.width}px (CSS: ${cell.styles.width})`);
      console.log(`  Content: "${cell.content}"`);
      console.log(`  Overflow: ${cell.styles.overflow}`);
      
      if (cell.hasButton) {
        console.log(`  Button: ${cell.buttonInfo?.width}px x ${cell.buttonInfo?.height}px`);
        console.log(`  Button fits: ${cell.buttonInfo?.fitsInCell ? '✅' : '❌'}`);
      }
      console.log('');
    });
    
    // Check Actions column specifically
    const actionsColumnIndex = tableInfo.headers.findIndex(h => h.text === 'Actions');
    if (actionsColumnIndex >= 0) {
      const actionsHeader = tableInfo.headers[actionsColumnIndex];
      const actionsCell = tableInfo.cells[actionsColumnIndex];
      
      console.log('=== Actions Column Analysis ===');
      console.log(`Header width: ${actionsHeader.width}px`);
      console.log(`Cell width: ${actionsCell?.width}px`);
      console.log(`Button width: ${actionsCell?.buttonInfo?.width}px`);
      
      if (actionsCell?.buttonInfo) {
        const buttonFits = actionsCell.buttonInfo.fitsInCell;
        console.log(`Button fits in cell: ${buttonFits ? '✅' : '❌'}`);
        
        if (!buttonFits) {
          console.log('🔧 Actions column is too narrow for the button!');
        }
      }
    }
  });

  test('should suggest CSS fixes for button visibility', async ({ page }) => {
    // Wait for table to load
    await page.waitForSelector('tbody tr', { timeout: 10000 });
    
    // Analyze current CSS and suggest fixes
    const analysis = await page.evaluate(() => {
      const table = document.querySelector('nz-table table');
      const actionsHeader = Array.from(table?.querySelectorAll('thead th') || [])
        .find(th => th.textContent?.trim() === 'Actions');
      const actionsCell = table?.querySelector('tbody tr td:last-child');
      const button = actionsCell?.querySelector('button');
      
      if (!actionsHeader || !actionsCell || !button) {
        return { error: 'Could not find Actions column elements' };
      }
      
      const headerRect = actionsHeader.getBoundingClientRect();
      const cellRect = actionsCell.getBoundingClientRect();
      const buttonRect = button.getBoundingClientRect();
      
      const headerStyles = window.getComputedStyle(actionsHeader);
      const cellStyles = window.getComputedStyle(actionsCell);
      const buttonStyles = window.getComputedStyle(button);
      
      return {
        current: {
          headerWidth: headerRect.width,
          cellWidth: cellRect.width,
          buttonWidth: buttonRect.width,
          headerCSSWidth: headerStyles.width,
          cellCSSWidth: cellStyles.width,
          buttonCSSWidth: buttonStyles.width
        },
        issues: {
          headerTooNarrow: headerRect.width < buttonRect.width + 20, // 20px padding
          cellTooNarrow: cellRect.width < buttonRect.width + 10, // 10px padding
          buttonOverflowing: buttonRect.right > cellRect.right
        }
      };
    });
    
    console.log('=== CSS Analysis ===');
    console.log('Current dimensions:', analysis.current);
    console.log('Issues detected:', analysis.issues);
    
    // Generate CSS fix suggestions
    const suggestions = [];
    
    if (analysis.issues?.headerTooNarrow) {
      suggestions.push(`Increase Actions column header width to at least ${Math.ceil((analysis.current?.buttonWidth || 120) + 20)}px`);
    }
    
    if (analysis.issues?.cellTooNarrow) {
      suggestions.push(`Ensure Actions cell has sufficient width`);
    }
    
    if (analysis.issues?.buttonOverflowing) {
      suggestions.push(`Add proper cell padding and text alignment`);
    }
    
    console.log('\n=== Suggested Fixes ===');
    suggestions.forEach((suggestion, i) => {
      console.log(`${i + 1}. ${suggestion}`);
    });
    
    // Take a focused screenshot of the table
    const tableElement = page.locator('nz-table');
    await tableElement.screenshot({ 
      path: 'tests/assets-table-layout-debug.png'
    });
  });
});