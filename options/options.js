import { getSettings, saveSettings } from '../utils/storage.js';

document.addEventListener('DOMContentLoaded', async () => {
  const settings = await getSettings();

  // Button checkboxes
  const btnLoop = document.getElementById('btn-loop');
  const btnScreenshot = document.getElementById('btn-screenshot');
  const btnSpeed = document.getElementById('btn-speed');
  const btnFilters = document.getElementById('btn-filters');
  const btnAudioBoost = document.getElementById('btn-audioBoost');
  const btnPip = document.getElementById('btn-pip');

  // Select inputs
  const defaultSpeed = document.getElementById('default-speed');
  const wheelAction = document.getElementById('wheel-action');
  const saveBtn = document.getElementById('save-btn');
  const saveStatus = document.getElementById('save-status');

  // Populate UI from storage
  if (settings.enabledButtons) {
    btnLoop.checked = settings.enabledButtons.loop ?? true;
    btnScreenshot.checked = settings.enabledButtons.screenshot ?? true;
    btnSpeed.checked = settings.enabledButtons.speed ?? true;
    btnFilters.checked = settings.enabledButtons.filters ?? true;
    btnAudioBoost.checked = settings.enabledButtons.audioBoost ?? true;
    btnPip.checked = settings.enabledButtons.pip ?? true;
  }

  if (settings.defaultPlaybackSpeed) {
    defaultSpeed.value = settings.defaultPlaybackSpeed.toString();
  }

  if (settings.mouseWheelAction) {
    wheelAction.value = settings.mouseWheelAction;
  }

  // Save changes
  async function persist() {
    const updated = {
      ...settings,
      enabledButtons: {
        loop: btnLoop.checked,
        screenshot: btnScreenshot.checked,
        speed: btnSpeed.checked,
        filters: btnFilters.checked,
        audioBoost: btnAudioBoost.checked,
        pip: btnPip.checked
      },
      defaultPlaybackSpeed: parseFloat(defaultSpeed.value),
      mouseWheelAction: wheelAction.value
    };

    await saveSettings(updated);

    saveStatus.classList.add('show');
    setTimeout(() => {
      saveStatus.classList.remove('show');
    }, 2000);
  }

  saveBtn.addEventListener('click', persist);

  // Auto save on change
  document.querySelectorAll('input[type="checkbox"], select').forEach((el) => {
    el.addEventListener('change', persist);
  });
});