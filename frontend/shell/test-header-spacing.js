// Script to test the gap between Assets header and search component
// Run this in the browser console on http://localhost:4201/assets

function checkHeaderSpacing() {
  // Get the Assets header
  const assetsHeader = document.querySelector('.asset-table-panel .table-header h2');
  const searchControls = document.querySelector('.table-panel .search-controls');
  
  if (!assetsHeader || !searchControls) {
    console.log('Elements not found. Make sure you are on the assets page.');
    return;
  }
  
  const headerRect = assetsHeader.getBoundingClientRect();
  const searchRect = searchControls.getBoundingClientRect();
  
  const gap = searchRect.top - headerRect.bottom;
  
  console.log('Assets header bottom position:', headerRect.bottom);
  console.log('Search controls top position:', searchRect.top);
  console.log('Gap between header and search controls:', gap, 'pixels');
  
  if (gap < 20) {
    console.log('✅ Gap is reduced and looks good (< 20px)');
  } else if (gap < 30) {
    console.log('⚠️ Gap is moderate (20-30px)');
  } else {
    console.log('❌ Gap is still quite large (> 30px)');
  }
  
  // Highlight the elements for visual confirmation
  assetsHeader.style.border = '2px solid red';
  searchControls.style.border = '2px solid blue';
  
  setTimeout(() => {
    assetsHeader.style.border = '';
    searchControls.style.border = '';
  }, 3000);
}

checkHeaderSpacing();