/**
 * yourVID - WebAudio Studio
 * 10-Band Graphic Equalizer, Night Mode Compressor, and Mono Audio.
 */

class AudioStudio {
  constructor() {
    this.audioCtx = null;
    this.source = null;
    this.gainNode = null;
    this.compressorNode = null;
    this.monoMerger = null;
    this.filters = [];
    this.isInitialized = false;

    // Frequencies: 32Hz, 64Hz, 125Hz, 250Hz, 500Hz, 1kHz, 2kHz, 4kHz, 8kHz, 16kHz
    this.freqs = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000];
    this.gains = new Array(10).fill(0);
    this.compressorActive = false;
    this.monoActive = false;
  }

  initAudioGraph() {
    if (this.isInitialized) return;

    const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
    if (!video) return;

    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      this.audioCtx = new AudioContextClass();
      this.source = this.audioCtx.createMediaElementSource(video);

      // Create EQ filters
      let lastNode = this.source;
      this.filters = this.freqs.map((f) => {
        const filter = this.audioCtx.createBiquadFilter();
        filter.type = f <= 64 ? 'lowshelf' : f >= 8000 ? 'highshelf' : 'peaking';
        filter.frequency.value = f;
        filter.gain.value = 0;
        filter.Q.value = 1.0;
        lastNode.connect(filter);
        lastNode = filter;
        return filter;
      });

      // Dynamics Compressor (Night Mode)
      this.compressorNode = this.audioCtx.createDynamicsCompressor();
      this.compressorNode.threshold.setValueAtTime(-24, this.audioCtx.currentTime);
      this.compressorNode.knee.setValueAtTime(30, this.audioCtx.currentTime);
      this.compressorNode.ratio.setValueAtTime(12, this.audioCtx.currentTime);
      this.compressorNode.attack.setValueAtTime(0.003, this.audioCtx.currentTime);
      this.compressorNode.release.setValueAtTime(0.25, this.audioCtx.currentTime);

      // Master Gain
      this.gainNode = this.audioCtx.createGain();
      this.gainNode.gain.value = 1.0;

      // Connect pipeline
      lastNode.connect(this.gainNode);
      this.gainNode.connect(this.audioCtx.destination);

      this.isInitialized = true;
      console.log('[yourVID] AudioStudio Graph initialized.');
    } catch (e) {
      console.warn('[yourVID] AudioStudio init error:', e);
    }
  }

  setBandGain(index, gainDb) {
    this.initAudioGraph();
    if (this.filters[index]) {
      this.gains[index] = gainDb;
      this.filters[index].gain.setValueAtTime(gainDb, this.audioCtx.currentTime);
    }
  }

  applyPreset(presetName) {
    this.initAudioGraph();
    const presets = {
      flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
      bassBoost: [6, 5, 4, 2, 0, 0, 0, 0, 0, 0],
      vocal: [-2, -2, -1, 1, 3, 4, 3, 1, 0, -1],
      podcast: [-4, -3, 0, 2, 4, 4, 3, 2, 0, -2],
      treble: [0, 0, 0, 0, 0, 1, 3, 5, 6, 7],
      rock: [5, 4, 2, -1, -2, 0, 2, 4, 5, 6]
    };

    const gains = presets[presetName] || presets.flat;
    gains.forEach((g, idx) => this.setBandGain(idx, g));
  }

  toggleCompressor(active) {
    this.initAudioGraph();
    this.compressorActive = active;
    // Simple bypass / insert
    if (this.compressorActive) {
      this.gainNode.disconnect();
      this.gainNode.connect(this.compressorNode);
      this.compressorNode.connect(this.audioCtx.destination);
    } else {
      this.compressorNode.disconnect();
      this.gainNode.disconnect();
      this.gainNode.connect(this.audioCtx.destination);
    }
  }
}

window.yteAudioStudio = new AudioStudio();