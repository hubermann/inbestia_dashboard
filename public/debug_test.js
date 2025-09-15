// Simple debug test to verify JavaScript execution
console.log('🟢 DEBUG TEST: JavaScript is executing IMMEDIATELY');

// Add a simple alert to test if JS is working
alert('🟢 DEBUG: JavaScript is working!');

// Try to modify page immediately
document.body.style.backgroundColor = '#ffffcc';
document.body.innerHTML += '<div style="position: fixed; top: 10px; right: 10px; background: red; color: white; padding: 10px; z-index: 9999;">JS WORKING!</div>';

// Also try with timeout
setTimeout(() => {
  console.log('🟢 DEBUG TEST: Timeout executed');
  
  const container = document.getElementById('dashboard-root');
  if (container) {
    console.log('🟢 DEBUG TEST: Container found via timeout!');
    
    // Replace the loading spinner with simple HTML
    container.innerHTML = `
      <div style="padding: 24px; background: white; border-radius: 8px; margin: 24px;">
        <h2 style="color: #1677ff; margin-bottom: 16px;">✅ JavaScript Test Successful!</h2>
        <p style="margin-bottom: 16px;">This proves JavaScript is executing correctly.</p>
        <div style="background: #f6ffed; border: 1px solid #b7eb8f; padding: 16px; border-radius: 6px;">
          <strong>Problem Identified:</strong>
          <ul style="margin: 8px 0 0 20px;">
            <li>Basic JavaScript execution works</li>
            <li>The issue is specifically with ES Module loading</li>
            <li>React components are not mounting due to module import issues</li>
          </ul>
        </div>
      </div>
    `;
    
    console.log('🟢 DEBUG TEST: Content replaced successfully');
  } else {
    console.error('🔴 DEBUG TEST: Container still not found!');
    document.body.innerHTML += '<div style="position: fixed; bottom: 10px; right: 10px; background: red; color: white; padding: 10px; z-index: 9999;">CONTAINER NOT FOUND!</div>';
  }
}, 1000);