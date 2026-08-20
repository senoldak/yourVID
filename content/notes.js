/**
 * yourVID - Timestamped Video Notepad
 * Take notes synced with video playback timestamps.
 */

class VideoNotesController {
  constructor() {
    this.panel = null;
    this.isOpen = false;
  }

  getVideoId() {
    return new URLSearchParams(window.location.search).get('v');
  }

  async getNotes() {
    const id = this.getVideoId();
    if (!id || typeof chrome === 'undefined' || !chrome.storage) return [];
    return new Promise((res) => {
      chrome.storage.local.get([`yte_notes_${id}`], (data) => {
        res(data[`yte_notes_${id}`] || []);
      });
    });
  }

  async saveNote(text) {
    const id = this.getVideoId();
    const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
    if (!id || !text.trim() || !video) return;

    const time = Math.floor(video.currentTime);
    const notes = await this.getNotes();
    notes.push({ time, text: text.trim(), id: Date.now() });
    notes.sort((a, b) => a.time - b.time);

    chrome.storage.local.set({ [`yte_notes_${id}`]: notes }, () => {
      this.renderNotesList();
    });
  }

  async deleteNote(noteId) {
    const id = this.getVideoId();
    let notes = await this.getNotes();
    notes = notes.filter((n) => n.id !== noteId);
    chrome.storage.local.set({ [`yte_notes_${id}`]: notes }, () => {
      this.renderNotesList();
    });
  }

  formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  createPanel() {
    if (this.panel && document.body.contains(this.panel)) return;

    this.panel = document.createElement('div');
    this.panel.className = 'yte-notes-panel';
    this.panel.innerHTML = `
      <div class="yte-notes-header">
        <span style="font-weight:600;font-size:14px;color:#fff;">📝 yourVID Video Notes</span>
        <button class="yte-notes-close" style="background:none;border:none;color:#aaa;cursor:pointer;font-size:16px;">✕</button>
      </div>
      <div class="yte-notes-input-area" style="display:flex;gap:6px;padding:10px;">
        <input type="text" id="yte-note-input" placeholder="Add a note for this timestamp..." style="flex:1;background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.15);border-radius:6px;padding:6px 10px;color:#fff;outline:none;font-size:12px;">
        <button id="yte-note-add-btn" class="yte-btn" style="background:var(--yte-primary,#ff0055);color:#fff;border-radius:6px;font-size:12px;">Add</button>
      </div>
      <div class="yte-notes-list" id="yte-notes-container" style="max-height:260px;overflow-y:auto;padding:0 10px 10px 10px;"></div>
    `;

    document.body.appendChild(this.panel);

    this.panel.querySelector('.yte-notes-close').addEventListener('click', () => this.togglePanel(false));
    const input = this.panel.querySelector('#yte-note-input');
    const addBtn = this.panel.querySelector('#yte-note-add-btn');

    const handleAdd = () => {
      if (input.value) {
        this.saveNote(input.value);
        input.value = '';
      }
    };
    addBtn.addEventListener('click', handleAdd);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleAdd();
    });
  }

  async renderNotesList() {
    if (!this.panel) return;
    const container = this.panel.querySelector('#yte-notes-container');
    const notes = await this.getNotes();

    if (!notes.length) {
      container.innerHTML = '<div style="color:#888;font-size:12px;text-align:center;padding:16px;">No notes recorded for this video yet.</div>';
      return;
    }

    container.innerHTML = notes.map((n) => `
      <div class="yte-note-item" style="display:flex;align-items:center;justify-content:space-between;padding:6px 8px;margin-bottom:6px;background:rgba(255,255,255,0.04);border-radius:6px;font-size:12px;">
        <span class="yte-note-seek" data-time="${n.time}" style="color:var(--yte-accent,#00f0ff);font-weight:600;cursor:pointer;margin-right:8px;">${this.formatTime(n.time)}</span>
        <span style="flex:1;color:#eee;word-break:break-word;">${n.text}</span>
        <button class="yte-note-del" data-id="${n.id}" style="background:none;border:none;color:#ff5555;cursor:pointer;margin-left:6px;font-size:14px;">🗑️</button>
      </div>
    `).join('');

    container.querySelectorAll('.yte-note-seek').forEach((el) => {
      el.addEventListener('click', (e) => {
        const time = parseFloat(e.target.dataset.time);
        const video = document.querySelector('video.html5-main-video') || document.querySelector('video');
        if (video) video.currentTime = time;
      });
    });

    container.querySelectorAll('.yte-note-del').forEach((el) => {
      el.addEventListener('click', (e) => {
        const noteId = parseInt(e.target.dataset.id, 10);
        this.deleteNote(noteId);
      });
    });
  }

  togglePanel(forceState) {
    this.isOpen = typeof forceState === 'boolean' ? forceState : !this.isOpen;
    if (this.isOpen) {
      this.createPanel();
      this.renderNotesList();
      this.panel.style.display = 'block';
    } else if (this.panel) {
      this.panel.style.display = 'none';
    }
    return this.isOpen;
  }
}

window.yteNotes = new VideoNotesController();