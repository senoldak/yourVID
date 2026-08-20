/**
 * yourVID - AI Video Summarizer & Transcript Exporter (Zero API required)
 * Extracts timedtext transcripts and generates extractive summaries or one-click ChatGPT prompts.
 */

class AISummarizerController {
  constructor() {
    this.modal = null;
  }

  getVideoId() {
    return new URLSearchParams(window.location.search).get('v');
  }

  async getTranscriptText() {
    // Check if YouTube captions segment elements are already active
    const rendered = document.querySelectorAll('.ytp-caption-segment');
    if (rendered.length > 5) {
      return Array.from(rendered).map(el => el.textContent).join(' ');
    }

    // Try fetching transcript via YouTube page context or meta
    try {
      const pageText = document.documentElement.innerHTML;
      const match = pageText.match(/"captionTracks":\s*(\[.*?\])/);
      if (match && match[1]) {
        const tracks = JSON.parse(match[1]);
        if (tracks.length > 0) {
          const res = await fetch(tracks[0].baseUrl);
          const xml = await res.text();
          const parser = new DOMParser();
          const doc = parser.parseFromString(xml, 'text/xml');
          const texts = Array.from(doc.querySelectorAll('text')).map(t => t.textContent);
          return texts.join(' ');
        }
      }
    } catch (e) {
      console.warn('[yourVID] Transcript extract notice:', e);
    }
    return document.title.replace('- YouTube', '').trim();
  }

  generateLocalSummary(text) {
    if (!text || text.length < 50) return ['Video title and transcript are too short to generate a summary.'];
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
    if (sentences.length <= 3) return sentences;

    // Fast heuristic extractive summary (first, middle, key sentences)
    return [
      '📌 ' + sentences[0].trim(),
      '📌 ' + sentences[Math.floor(sentences.length / 2)].trim(),
      '📌 ' + sentences[sentences.length - 1].trim()
    ];
  }

  createModal() {
    if (this.modal && document.body.contains(this.modal)) return;

    this.modal = document.createElement('div');
    this.modal.className = 'yte-ai-modal';
    this.modal.innerHTML = `
      <div class="yte-ai-header" style="display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid rgba(255,255,255,0.1);">
        <span style="font-weight:700;font-size:15px;color:#fff;">🤖 yourVID AI Video Summary & Assistant</span>
        <button class="yte-ai-close" style="background:none;border:none;color:#aaa;cursor:pointer;font-size:18px;">✕</button>
      </div>
      <div class="yte-ai-body" style="padding:16px;">
        <div id="yte-ai-summary-content" style="color:#eee;font-size:13px;line-height:1.6;margin-bottom:16px;background:rgba(255,255,255,0.03);padding:12px;border-radius:8px;">
          Scanning transcript...
        </div>
        <div style="display:flex;gap:8px;">
          <button id="yte-ai-btn-chatgpt" class="yte-btn" style="flex:1;background:#10a37f;color:#fff;border-radius:6px;font-size:12px;padding:8px;">⚡ Open in ChatGPT & Query</button>
          <button id="yte-ai-btn-copy" class="yte-btn" style="background:rgba(255,255,255,0.1);color:#fff;border-radius:6px;font-size:12px;padding:8px;">📋 Copy Transcript</button>
        </div>
      </div>
    `;

    document.body.appendChild(this.modal);

    this.modal.querySelector('.yte-ai-close').addEventListener('click', () => {
      this.modal.style.display = 'none';
    });
  }

  async open() {
    this.createModal();
    this.modal.style.display = 'block';
    const content = this.modal.querySelector('#yte-ai-summary-content');
    content.textContent = 'Analyzing transcript...';

    const text = await this.getTranscriptText();
    const bullets = this.generateLocalSummary(text);
    content.innerHTML = '<div style="font-weight:600;margin-bottom:8px;color:#00f0ff;">Key Takeaways:</div>' + 
      bullets.map(b => `<div style="margin-bottom:6px;">${b}</div>`).join('');

    const title = document.title.replace('- YouTube', '').trim();

    this.modal.querySelector('#yte-ai-btn-chatgpt').onclick = () => {
      const prompt = encodeURIComponent(`Please provide a concise, structured bullet-point summary and key lessons of the following YouTube video ("${title}"):\n\n${text.slice(0, 3000)}`);
      window.open(`https://chatgpt.com/?q=${prompt}`, '_blank');
    };

    this.modal.querySelector('#yte-ai-btn-copy').onclick = () => {
      navigator.clipboard.writeText(text).then(() => {
        alert('Video transcript copied to clipboard!');
      });
    };
  }
}

window.yteAI = new AISummarizerController();