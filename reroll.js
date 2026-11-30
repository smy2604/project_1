(function () {
  let rerollCount = 0;

  function getCurrentSong() {
    const title = document.getElementById('result-title')?.textContent || '';
    const artist = document.getElementById('result-artist')?.textContent || '';
    return (window.SONGS || []).find((s) => s.title === title && s.artist === artist) || null;
  }

  function updateInfoText(poolSize) {
    const info = document.getElementById('reroll-info');
    if (!info) return;
    if (poolSize <= 1) {
      info.textContent = '조건에 맞는 곡이 1곡뿐이에요';
    } else {
      info.textContent = `같은 조건 후보 ${poolSize}곡 중 다른 곡 추천 (${rerollCount}회 변경)`;
    }
  }

  function rerollSong() {
    const songs = window.SONGS || [];
    const labels = window.LABELS || {};
    const current = getCurrentSong();
    if (!current || songs.length === 0) return;

    let pool = songs.filter(
      (s) => s.title !== current.title && (s.genre === current.genre || s.mood === current.mood)
    );
    if (pool.length === 0) {
      pool = songs.filter((s) => s.title !== current.title);
    }

    const next = pool[Math.floor(Math.random() * pool.length)];
    if (!next) return;

    if (window.PreviewPlayer?.stopPreview) {
      window.PreviewPlayer.stopPreview();
    }

    rerollCount += 1;

    document.getElementById('result-title').textContent = next.title;
    document.getElementById('result-artist').textContent = next.artist;

    const tags = document.getElementById('result-tags');
    if (tags) {
      tags.innerHTML = '';
      ['genre', 'mood', 'situation', 'sound', 'weather'].forEach((key) => {
        if (labels[key]?.[next[key]]) {
          const span = document.createElement('span');
          span.className = 'tag';
          span.textContent = '#' + labels[key][next[key]];
          tags.appendChild(span);
        }
      });
    }

    const link = document.getElementById('result-link');
    if (link) {
      const query = encodeURIComponent(`${next.artist} ${next.title}`);
      link.href = `https://www.youtube.com/results?search_query=${query}`;
    }

    updateInfoText(pool.length + 1);
  }

  function mountRerollUI() {
    const resultScreen = document.getElementById('screen-result');
    const restartBtn = document.getElementById('btn-restart');
    if (!resultScreen || !restartBtn || document.getElementById('btn-reroll')) return;

    const rerollBtn = document.createElement('button');
    rerollBtn.id = 'btn-reroll';
    rerollBtn.type = 'button';
    rerollBtn.className = 'btn reroll';
    rerollBtn.textContent = '🎲 다른 곡 다시 뽑기';

    const info = document.createElement('p');
    info.id = 'reroll-info';
    info.className = 'reroll-info';
    info.textContent = '마음에 들지 않으면 다른 곡을 뽑아보세요';

    resultScreen.insertBefore(rerollBtn, restartBtn);
    resultScreen.insertBefore(info, restartBtn);

    rerollBtn.addEventListener('click', rerollSong);

    restartBtn.addEventListener('click', () => {
      rerollCount = 0;
      info.textContent = '마음에 들지 않으면 다른 곡을 뽑아보세요';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountRerollUI);
  } else {
    mountRerollUI();
  }
})();
