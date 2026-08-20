/**
 * Video Filters Controller
 * Real-time CSS Filter injection controller
 */

class VideoFiltersController {
  constructor() {
    this.brightness = 100;
    this.contrast = 100;
    this.saturate = 100;
    this.nightMode = false;
    this.nightModeWarmth = 30;
  }

  getVideoElement() {
    return document.querySelector('video.html5-main-video') || document.querySelector('video');
  }

  applyFilters() {
    const video = this.getVideoElement();
    if (!video) return;

    const filters = [];
    if (this.brightness !== 100) filters.push(`brightness(${this.brightness}%)`);
    if (this.contrast !== 100) filters.push(`contrast(${this.contrast}%)`);
    if (this.saturate !== 100) filters.push(`saturate(${this.saturate}%)`);
    if (this.nightMode) {
      filters.push(`sepia(${this.nightModeWarmth}%)`);
      filters.push(`hue-rotate(-15deg)`);
    }

    video.style.filter = filters.length > 0 ? filters.join(' ') : '';
  }

  setFilter(type, value) {
    if (type === 'brightness') this.brightness = value;
    if (type === 'contrast') this.contrast = value;
    if (type === 'saturate') this.saturate = value;
    if (type === 'nightMode') this.nightMode = value;
    if (type === 'nightModeWarmth') this.nightModeWarmth = value;
    this.applyFilters();
  }

  resetFilters() {
    this.brightness = 100;
    this.contrast = 100;
    this.saturate = 100;
    this.nightMode = false;
    this.applyFilters();
  }
}

window.yteFilters = new VideoFiltersController();
