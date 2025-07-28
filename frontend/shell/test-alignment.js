// Simple script to check search bar alignment
// Run this in the browser console on http://localhost:4201/assets

function checkSearchBarAlignment() {
  // Get hierarchy search bar position
  const hierarchySearch = document.querySelector('.hierarchy-panel .controls-card input[type="text"]');
  const assetTableSearch = document.querySelector('.table-panel .search-controls input[type="text"]');
  
  if (!hierarchySearch || !assetTableSearch) {
    console.log('Search bars not found. Make sure you are on the assets page.');
    return;
  }
  
  const hierarchyRect = hierarchySearch.getBoundingClientRect();
  const assetTableRect = assetTableSearch.getBoundingClientRect();
  
  console.log('Hierarchy search bar top position:', hierarchyRect.top);
  console.log('Asset table search bar top position:', assetTableRect.top);
  console.log('Difference:', Math.abs(hierarchyRect.top - assetTableRect.top), 'pixels');
  
  if (Math.abs(hierarchyRect.top - assetTableRect.top) < 5) {
    console.log('✅ Search bars are well aligned (within 5px)');
  } else {
    console.log('❌ Search bars are not aligned');
    if (hierarchyRect.top < assetTableRect.top) {
      console.log('Asset table search bar is', assetTableRect.top - hierarchyRect.top, 'pixels too low');
    } else {
      console.log('Asset table search bar is', hierarchyRect.top - assetTableRect.top, 'pixels too high');
    }
  }
  
  // Highlight the search bars for visual confirmation
  hierarchySearch.style.border = '2px solid red';
  assetTableSearch.style.border = '2px solid blue';
  
  setTimeout(() => {
    hierarchySearch.style.border = '';
    assetTableSearch.style.border = '';
  }, 3000);
}

checkSearchBarAlignment();