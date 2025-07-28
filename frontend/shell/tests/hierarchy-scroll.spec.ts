import { test, expect } from '@playwright/test';

test.describe('Asset Hierarchy Scrolling', () => {
  test.beforeEach(async ({ page }) => {
    // Start the Angular dev server (assuming it's running on localhost:4200)
    await page.goto('http://localhost:4201/assets');
    
    // Wait for the page to load
    await page.waitForSelector('.asset-list-container');
    await page.waitForSelector('.hierarchy-panel');
  });

  test('should have scrollable hierarchy tree container', async ({ page }) => {
    // Wait for hierarchy to load
    await page.waitForSelector('.hierarchy-tree-container', { timeout: 10000 });
    
    // Get the hierarchy tree container
    const treeContainer = page.locator('.hierarchy-tree-container');
    
    // Check if the container exists
    await expect(treeContainer).toBeVisible();
    
    // Get computed styles of the tree container
    const containerStyles = await treeContainer.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        height: styles.height,
        maxHeight: styles.maxHeight,
        overflowY: styles.overflowY,
        overflowX: styles.overflowX,
        scrollHeight: el.scrollHeight,
        clientHeight: el.clientHeight,
        hasVerticalScroll: el.scrollHeight > el.clientHeight
      };
    });
    
    console.log('Tree Container Styles:', containerStyles);
    
    // Check if overflow-y is set to auto or scroll
    expect(['auto', 'scroll']).toContain(containerStyles.overflowY);
    
    // Get the hierarchy card styles
    const hierarchyCard = page.locator('.hierarchy-card');
    const cardStyles = await hierarchyCard.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        height: styles.height,
        maxHeight: styles.maxHeight,
        display: styles.display,
        flexDirection: styles.flexDirection
      };
    });
    
    console.log('Hierarchy Card Styles:', cardStyles);
    
    // Get the hierarchy content styles
    const hierarchyContent = page.locator('.hierarchy-content');
    const contentStyles = await hierarchyContent.evaluate((el) => {
      const styles = window.getComputedStyle(el);
      return {
        height: styles.height,
        display: styles.display,
        flexDirection: styles.flexDirection,
        overflow: styles.overflow,
        flex: styles.flex
      };
    });
    
    console.log('Hierarchy Content Styles:', contentStyles);
    
    // Get all tree nodes to check content length
    const treeNodes = page.locator('.hierarchy-tree .ant-tree-treenode');
    const nodeCount = await treeNodes.count();
    console.log('Number of tree nodes:', nodeCount);
    
    // Check if we can scroll within the container
    if (containerStyles.hasVerticalScroll) {
      console.log('Vertical scroll is available - testing scroll functionality');
      
      // Try to scroll down
      await treeContainer.evaluate((el) => {
        el.scrollTop = 100;
      });
      
      // Check if scroll position changed
      const scrollTop = await treeContainer.evaluate((el) => el.scrollTop);
      console.log('Scroll position after scrolling:', scrollTop);
      
      if (scrollTop > 0) {
        console.log('✓ Scrolling works correctly');
      } else {
        console.log('✗ Scrolling did not work');
      }
    } else {
      console.log('No vertical scroll needed - content fits within container');
    }
    
    // Take a screenshot for visual debugging
    await page.screenshot({ 
      path: 'tests/hierarchy-scroll-debug.png',
      fullPage: false
    });
  });

  test('should debug CSS layout structure', async ({ page }) => {
    // Wait for hierarchy to load
    await page.waitForSelector('.hierarchy-tree-container', { timeout: 10000 });
    
    // Get the entire hierarchy panel structure
    const hierarchyStructure = await page.evaluate(() => {
      const getElementInfo = (selector: string) => {
        const el = document.querySelector(selector);
        if (!el) return null;
        
        const styles = window.getComputedStyle(el);
        const rect = el.getBoundingClientRect();
        
        return {
          exists: true,
          styles: {
            height: styles.height,
            maxHeight: styles.maxHeight,
            minHeight: styles.minHeight,
            overflow: styles.overflow,
            overflowY: styles.overflowY,
            overflowX: styles.overflowX,
            display: styles.display,
            flex: styles.flex,
            flexDirection: styles.flexDirection,
            flexShrink: styles.flexShrink,
            flexGrow: styles.flexGrow,
            position: styles.position
          },
          dimensions: {
            width: rect.width,
            height: rect.height,
            scrollHeight: (el as any).scrollHeight,
            clientHeight: (el as any).clientHeight,
            scrollWidth: (el as any).scrollWidth,
            clientWidth: (el as any).clientWidth
          }
        };
      };
      
      return {
        hierarchyPanel: getElementInfo('.hierarchy-panel'),
        hierarchyCard: getElementInfo('.hierarchy-card'),
        hierarchyContent: getElementInfo('.hierarchy-content'),
        hierarchyControls: getElementInfo('.hierarchy-controls'),
        hierarchyTreeContainer: getElementInfo('.hierarchy-tree-container'),
        hierarchyTree: getElementInfo('.hierarchy-tree')
      };
    });
    
    console.log('=== CSS Layout Debug Information ===');
    console.log(JSON.stringify(hierarchyStructure, null, 2));
    
    // Check for layout issues
    const treeContainer = hierarchyStructure.hierarchyTreeContainer;
    if (treeContainer) {
      const isScrollable = treeContainer.dimensions.scrollHeight > treeContainer.dimensions.clientHeight;
      const hasOverflow = ['auto', 'scroll'].includes(treeContainer.styles.overflowY);
      
      console.log('=== Scroll Analysis ===');
      console.log(`Content height: ${treeContainer.dimensions.scrollHeight}px`);
      console.log(`Container height: ${treeContainer.dimensions.clientHeight}px`);
      console.log(`Should scroll: ${isScrollable}`);
      console.log(`Has overflow-y: ${hasOverflow}`);
      console.log(`Overflow-Y value: ${treeContainer.styles.overflowY}`);
      
      if (isScrollable && hasOverflow) {
        console.log('✓ Container should be scrollable');
      } else if (!isScrollable) {
        console.log('ℹ Content fits within container - no scroll needed');
      } else {
        console.log('✗ Scroll issue detected - content exceeds container but overflow not set correctly');
      }
    }
  });
});