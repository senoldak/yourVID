// Popup Logic & Communication with Content Scripts
document.addEventListener('DOMContentLoaded', () => {
  const openOptionsBtn = document.getElementById('open-options');
  const actionScreenshot = document.getElementById('action-screenshot');
  const actionBoost = document.getElementById('action-boost');
  const actionReset = document.getElementById('action-reset');

  openOptionsBtn.addEventListener('click', () => {
    if (chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open(chrome.runtime.getURL('options/options.html'));
    }
  });

  async function sendAction(actionName, data = {}) {
    if (typeof chrome === 'undefined' || !chrome.tabs) return;

    try {
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!activeTab || !activeTab.id) return;

      chrome.tabs.sendMessage(activeTab.id, { action: actionName, ...data }, (response) => {
        if (chrome.runtime.lastError || !response) {
          if (chrome.scripting) {
            chrome.scripting.executeScript({
              target: { tabId: activeTab.id },
              func: (action, payload) => {
                if (action === 'TAKE_SCREENSHOT') {
                  if (window.yteCapture) window.yteCapture.takeScreenshot();
                  else {
                    const v = document.querySelector('video.html5-main-video') || document.querySelector('video');
                    if (v) {
                      const c = document.createElement('canvas');
                      c.width = v.videoWidth || v.clientWidth;
                      c.height = v.videoHeight || v.clientHeight;
                      const ctx = c.getContext('2d');
                      ctx.drawImage(v, 0, 0, c.width, c.height);
                      const a = document.createElement('a');
                      a.download = `youtube_screenshot_${Date.now()}.png`;
                      a.href = c.toDataURL('image/png');
                      a.click();
                    }
                  }
                } else if (action === 'AUDIO_BOOST') {
                  if (window.ytePlayback) {
                    window.ytePlayback.setupAudioBoost();
                    window.ytePlayback.setAudioBoost(payload.gain || 2.0);
                  }
                } else if (action === 'RESET_FILTERS') {
                  if (window.yteFilters) window.yteFilters.resetFilters();
                  else {
                    const v = document.querySelector('video.html5-main-video') || document.querySelector('video');
                    if (v) v.style.filter = '';
                  }
                }
              },
              args: [actionName, data]
            }).catch(err => console.error('[yourVID] Direct script execution failed:', err));
          }
        }
      });
    } catch (e) {
      console.error('[yourVID] sendAction error:', e);
    }
  }

  if (actionScreenshot) {
    actionScreenshot.addEventListener('click', () => {
      sendAction('TAKE_SCREENSHOT');
    });
  }

  if (actionBoost) {
    actionBoost.addEventListener('click', () => {
      sendAction('AUDIO_BOOST', { gain: 2.0 });
    });
  }

  if (actionReset) {
    actionReset.addEventListener('click', () => {
      sendAction('RESET_FILTERS');
    });
  }
});