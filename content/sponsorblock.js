/**
 * yourVID - SponsorBlock Client
 * Queries the public SponsorBlock API and skips sponsored segments.
 */

class SponsorBlockController {
  constructor() {
    this.segments = [];
    this.currentVideoId = null;
    this.enabled = true;
    this.categories = ['sponsor', 'selfpromo', 'interaction', 'intro', 'outro'];
    this.monitorInterval = null;

    this.init();
  }

  init() {
    this.loadSettings();
    this.startMonitor();
  }

  loadSettings() {
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.sync) {
      chrome.storage.sync.get(['sponsorBlockEnabled', 'sponsorBlockCategories'], (res) => {
        if (typeof res.sponsorBlockEnabled === 'boolean') this.enabled = res.sponsorBlockEnabled;
        if (Array.isArray(res.sponsorBlockCategories)) this.categories = res.sponsorBlockCategories;
      });
    }
  }

  getVideoId() {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('v');
  }

  async fetchSegments(videoId) {
    if (!videoId || !this.enabled) return;
    this.currentVideoId = videoId;
    this.segments = [];

    try {
      const cats = encodeURIComponent(JSON.stringify(this.categories));
      const res = await fetch(`https://sponsor.ajay.app/api/skipSegments?videoID=${videoId}&categories=${cats}`);
      if (res.ok) {
        this.segments = await res.json();
        console.log(`[yourVID] SponsorBlock loaded ${this.segments.length} segments.`);
      }
    } catch (err) {
      console.warn('[yourVID] SponsorBlock fetch error:', err);
    }
  }

  startMonitor() {
    clearInterval(this.monitorInterval);
    this.monitorInterval = setInterval(() => {
      if (!this.enabled || !this.segments.length) return;

      const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
      if (!video || video.paused) return;

      const curr = video.currentTime;
      for (const seg of this.segments) {
        const [start, end] = seg.segment;
        if (curr >= start && curr < end - 0.2) {
          console.log(`[yourVID] Skipping ${seg.category} segment from ${start} to ${end}`);
          video.currentTime = end;
          this.showToast(`Skipped ${seg.category} segment`);
          break;
        }
      }
    }, 400);
  }

  showToast(text) {
    let toast = document.querySelector('.yte-hud-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'yte-hud-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = `🛡️ ${text}`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  }
}

window.yteSponsorBlock = new SponsorBlockController();