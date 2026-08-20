/**
 * Storage & Settings Management for yourVID
 * Centralized wrapper around chrome.storage.sync
 */

export const DEFAULT_SETTINGS = {
  // Enabled Toolbar Buttons
  enabledButtons: {
    loop: true,
    screenshot: true,
    speed: true,
    filters: true,
    audioBoost: true,
    pip: true
  },

  // Playback Defaults
  defaultPlaybackSpeed: 1.0,
  defaultVolume: 100,
  volumeStep: 5,
  speedStep: 0.25,

  // Mouse Wheel Action ('volume' | 'speed' | 'none')
  mouseWheelAction: 'volume',

  // Keyboard Shortcuts Enabled
  shortcutsEnabled: true,

  // Video Filters Defaults
  defaultFilters: {
    brightness: 100, // %
    contrast: 100,   // %
    saturate: 100,   // %
    nightMode: false,
    nightModeWarmth: 30 // %
  },

  // Audio Booster (Gain 1.0 - 6.0)
  defaultAudioGain: 1.0
};

/**
 * Retrieve all settings with defaults fallback
 */
export async function getSettings() {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.sync) {
      resolve(DEFAULT_SETTINGS);
      return;
    }

    chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
      resolve(items);
    });
  });
}

/**
 * Save settings partial or full object
 */
export async function saveSettings(newSettings) {
  return new Promise((resolve) => {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.sync) {
      resolve();
      return;
    }

    chrome.storage.sync.set(newSettings, () => {
      resolve();
    });
  });
}