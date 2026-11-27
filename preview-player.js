(function () {
  let audioCtx = null;
  let timerId = null;
  let visTimerId = null;
  let isPlaying = false;

  const MOOD_SCALES = {
    happy: [261.63, 293.66, 329.63, 392.0, 440.0, 523.25],
    fire: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0],
    calm: [261.63, 329.63, 392.0, 493.88, 587.33],
    sad: [220.0, 246.94, 261.63, 329.63, 349.23, 440.0],
    dreamy: [293.66, 349.23, 440.0, 523.25, 659.25],
  };

  const SOUND_WAVE = {
    guitar: 'triangle',
    synth: 'sawtooth',
    beat: 'square',
    piano: 'sine',
    grand: 'triangle',
  };

  function getCurrentSong() {
    const title = document.getElementById('result-title')?.textContent || '';
    const artist = document.getElementById('result-artist')?.textContent || '';
    return (window.SONGS || []).find((s) => s.title === title && s.artist === artist) || null;
  }

  function stopPreview() {
    isPlaying = false;
    if (timerId) clearInterval(timerId);
    if (visTimerId) clearInterval(visTimerId);
    timerId = null;
    visTimerId = null;

    const btn = document.getElementById('btn-preview-toggle');
    const status = document.getElementById('preview-status');
    if (btn) {
      btn.textContent = '▶ 무드 미리듣기';
      btn.classList.remove('playing');
    }
    if (status) status.textContent = '브라우저 내장 사운드 프리뷰';
    document.querySelectorAll('.vis-bar').forEach((bar) => (bar.style.height = '6px'));
  }

  function startPreview() {
    const song = getCurrentSong();
    if (!song) return;

    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AudioContext();
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();

    stopPreview();
    isPlaying = true;

    const btn = document.getElementById('btn-preview-toggle');
    const status = document.getElementById('preview-status');
    if (btn) {
      btn.textContent = '⏹ 미리듣기 정지';
      btn.classList.add('playing');
    }
    if (status) status.textContent = `재생 중: ${song.title}`;

    const scale = MOOD_SCALES[song.mood] || MOOD_SCALES.happy;
    const wave = SOUND_WAVE[song.sound] || 'sine';
    const tempoMs = song.mood === 'fire' || song.mood === 'happy' ? 280 : 460;

    let step = 0;
    const playStep = () => {
      if (!isPlaying) return;
      const now = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      const charCode = song.title.charCodeAt(step % song.title.length) || 65;
      const freq = scale[(charCode + step) % scale.length];

      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + tempoMs / 1000);

      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + tempoMs / 1000);
      step++;
    };

    playStep();
    timerId = setInterval(playStep, tempoMs);

    visTimerId = setInterval(() => {
      document.querySelectorAll('.vis-bar').forEach((bar) => {
        bar.style.height = `${Math.floor(Math.random() * 16) + 5}px`;
      });
    }, 140);
  }

  function mountPlayerUI() {
    const resultScreen = document.getElementById('screen-result');
    const resultLink = document.getElementById('result-link');
    if (!resultScreen || !resultLink || document.getElementById('extra-player-box')) return;

    const box = document.createElement('div');
    box.id = 'extra-player-box';
    box.className = 'extra-player-box';
    box.innerHTML = `
      <div class="player-top">
        <button id="btn-preview-toggle" type="button" class="player-btn">▶ 무드 미리듣기</button>
        <span id="preview-status" class="player-status">브라우저 내장 사운드 프리뷰</span>
      </div>
      <div class="visualizer">
        ${Array.from({ length: 16 }, () => '<span class="vis-bar"></span>').join('')}
      </div>
    `;

    resultScreen.insertBefore(box, resultLink);

    document.getElementById('btn-preview-toggle').addEventListener('click', () => {
      if (isPlaying) stopPreview();
      else startPreview();
    });

    document.getElementById('btn-restart')?.addEventListener('click', stopPreview);
  }

  window.PreviewPlayer = { stopPreview, mountPlayerUI };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountPlayerUI);
  } else {
    mountPlayerUI();
  }
})();
