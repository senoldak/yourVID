/**
 * yourVID - Enhanced Frame Capture & Subtitle Stamping
 */

class VideoCapture {
  constructor() {
    this.loopA = null;
    this.loopB = null;
    this.isLooping = false;
    this.loopInterval = null;
  }

  getVideoElement() {
    return document.querySelector('video.html5-main-video') || document.querySelector('video');
  }

  async takeScreenshot(includeSubtitles = false, copyToClipboard = false) {
    const video = this.getVideoElement();
    if (!video) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || video.clientWidth;
    canvas.height = video.videoHeight || video.clientHeight;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    // Render subtitles onto frame if requested
    if (includeSubtitles) {
      const subSegments = document.querySelectorAll('.ytp-caption-segment');
      if (subSegments.length > 0) {
        const text = Array.from(subSegments).map((s) => s.textContent).join(' ');
        ctx.font = `${Math.floor(canvas.height * 0.05)}px sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'black';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 4;
        ctx.strokeText(text, canvas.width / 2, canvas.height * 0.9);
        ctx.fillText(text, canvas.width / 2, canvas.height * 0.9);
      }
    }

    if (copyToClipboard && navigator.clipboard && window.ClipboardItem) {
      canvas.toBlob(async (blob) => {
        if (blob) {
          await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
          this.showToast('Frame Copied to Clipboard');
        }
      });
      return;
    }

    const timestamp = Math.floor(video.currentTime);
    const filename = `youtube_frame_${timestamp}s_${Date.now()}.png`;

    const a = document.createElement('a');
    a.download = filename;
    a.href = canvas.toDataURL('image/png');
    a.click();
    this.showToast('Screenshot Downloaded');
  }

  setPointA() {
    const video = this.getVideoElement();
    if (!video) return;
    this.loopA = video.currentTime;
    this.showToast(`Loop Point A: ${this.formatTime(this.loopA)}`);
  }

  setPointB() {
    const video = this.getVideoElement();
    if (!video) return;
    this.loopB = video.currentTime;
    this.showToast(`Loop Point B: ${this.formatTime(this.loopB)}`);
  }

  toggleLoop() {
    this.isLooping = !this.isLooping;
    const video = this.getVideoElement();
    if (!video) return false;

    if (this.isLooping) {
      if (this.loopA === null) this.loopA = 0;
      if (this.loopB === null) this.loopB = video.duration;

      this.loopInterval = setInterval(() => {
        if (video.currentTime >= this.loopB || video.currentTime < this.loopA) {
          video.currentTime = this.loopA;
        }
      }, 100);
      this.showToast('A-B Loop Started');
    } else {
      clearInterval(this.loopInterval);
      this.showToast('Loop Stopped');
    }
    return this.isLooping;
  }

  formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  showToast(text) {
    let toast = document.querySelector('.yte-hud-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'yte-hud-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = `📸 ${text}`;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
  }
}

window.yteCapture = new VideoCapture();