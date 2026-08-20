// Background Service Worker for yourVID
chrome.runtime.onInstalled.addListener(() => {
  console.log('yourVID PRO installed successfully.');
});

// Listener for messages from popup or content scripts if needed
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'PING') {
    sendResponse({ status: 'PONG' });
  }
});
