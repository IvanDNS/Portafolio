const $ = (id) => document.getElementById(id);

// ── Reloj ───────────────────────────────────────────────────
function updateClock() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  const time = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
  for (const el of document.querySelectorAll('[data-clock]')) el.textContent = time;
}
updateClock();
setInterval(updateClock, 1000);

// ── Spotify + letras ────────────────────────────────────────
const audio = $('player');
const player = $('spotify-container');
const playButton = $('playButton');
const lyrics = [...player.querySelectorAll('.lyric')];
let current = -1; // -1 = se ve la portada

function showLyric(index) {
  current = index;
  player.classList.toggle('lyrics-open', index >= 0);
  lyrics.forEach((el, i) => el.classList.toggle('is-active', i === index));
}

// Con la música en pausa, al pasar el último texto se vuelve a la portada.
function step(delta) {
  if (audio.paused) {
    const slots = lyrics.length + 1;
    showLyric(((current + 1 + delta + slots) % slots) - 1);
  } else {
    showLyric((current + delta + lyrics.length) % lyrics.length);
  }
}

function syncPlayButton() {
  $('playIcon').classList.toggle('hidden', !audio.paused);
  $('pauseIcon').classList.toggle('hidden', audio.paused);
  playButton.setAttribute('aria-label', audio.paused ? 'Reproducir' : 'Pausar');
}

playButton.addEventListener('click', () => {
  if (audio.paused) {
    audio.play().catch((err) => {
      if (err.name !== 'AbortError') console.error('No se pudo reproducir:', err);
    });
  } else {
    audio.pause();
  }
});
$('prevLyric').addEventListener('click', () => step(-1));
$('nextLyric').addEventListener('click', () => step(1));

audio.addEventListener('play', () => {
  syncPlayButton();
  if (current < 0) showLyric(0);
});
audio.addEventListener('pause', () => {
  syncPlayButton();
  showLyric(-1);
});
audio.addEventListener('ended', () => {
  audio.currentTime = 0;
});
audio.addEventListener('timeupdate', () => {
  $('progress').style.transform = `scaleX(${audio.currentTime / audio.duration || 0})`;
});

// ── Me gusta ────────────────────────────────────────────────
for (const button of document.querySelectorAll('[data-like]')) {
  const count = $(button.dataset.like);
  const overlay = $(button.dataset.overlay);
  button.addEventListener('click', () => {
    count.textContent = String(Number(count.textContent) + 1);
    overlay.classList.remove('like-animation');
    void overlay.offsetWidth; // reinicia la animación
    overlay.classList.add('like-animation');
  });
}

// ── Easter egg de la edad ───────────────────────────────────
const edad = $('edad');
const edadLabel = $('edadLabel');
const age = Number(edad.textContent);
let ageTimer;

function resetAge() {
  clearTimeout(ageTimer);
  edad.textContent = String(age);
  edadLabel.textContent = 'Años';
}

edad.addEventListener('pointerenter', () => {
  resetAge();
  let value = age;
  let delay = 120;
  const tick = () => {
    edad.textContent = String(value);
    if (value === 0) {
      edadLabel.textContent = 'Easter egg 🥚🥚🐰🐰';
      return;
    }
    value -= 1;
    delay = Math.max(10, delay - 4);
    ageTimer = setTimeout(tick, delay);
  };
  tick();
});
edad.addEventListener('pointerleave', resetAge);
