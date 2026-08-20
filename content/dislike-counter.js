/**
 * yourVID - Return YouTube Dislike (RYD) Integration
 * Fetches real dislikes via Return YouTube Dislike API and shows count.
 */

class DislikeCounter {
  constructor() {
    this.currentVideoId = null;
    this.init();
  }

  init() {
    this.checkAndFetch();
  }

  async checkAndFetch() {
    const urlParams = new URLSearchParams(window.location.search);
    const videoId = urlParams.get('v');
    if (!videoId || videoId === this.currentVideoId) return;

    this.currentVideoId = videoId;
    try {
      const res = await fetch(`https://returnyoutubedislikeapi.com/votes?videoId=${videoId}`);
      if (res.ok) {
        const data = await res.json();
        this.renderDislikeCount(data.dislikes);
      }
    } catch (e) {
      console.warn('[yourVID] RYD fetch error:', e);
    }
  }

  formatCount(count) {
    if (count >= 1000000) return (count / 1000000).toFixed(1) + 'M';
    if (count >= 1000) return (count / 1000).toFixed(1) + 'K';
    return count?.toString() || '0';
  }

  renderDislikeCount(dislikes) {
    const formatted = this.formatCount(dislikes);
    const dislikeBtn = 
      document.querySelector('dislike-button-view-model button') ||
      document.querySelector('#segmented-dislike-button button');
    
    if (dislikeBtn) {
      let badge = dislikeBtn.querySelector('.yte-dislike-count');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'yte-dislike-count';
        badge.style.marginLeft = '6px';
        badge.style.fontSize = '12px';
        badge.style.fontWeight = '500';
        dislikeBtn.appendChild(badge);
      }
      badge.textContent = formatted;
    }
  }
}

window.yteDislikes = new DislikeCounter();