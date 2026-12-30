// Abre el teléfono desde la tarjeta y cada app desde su icono.
const modal = document.getElementById('skillsModal');
const phone = document.getElementById('phone');
const home = document.getElementById('phoneHome');
const card = document.getElementById('skillsCard');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const ms = (n) => (reducedMotion.matches ? 0 : n);

const statusBar = document.getElementById('phoneStatus');

let app = null; // { panel, button, motion }

function openPhone() {
  if (modal.open) return;
  const from = document.getElementById('cardPhone').getBoundingClientRect();
  modal.showModal();
  const to = phone.getBoundingClientRect();
  // Sale del teléfono inclinado de la tarjeta y termina derecho
  const x = from.left + 150 - (to.left + to.width / 2);
  const y = from.top + 160 - (to.top + to.height / 2);
  phone.animate(
    [{ transform: `translate(${x}px, ${y}px) rotate(-18deg) scale(0.6)`, opacity: 0.3 }, { transform: 'none', opacity: 1 }],
    { duration: ms(550), easing: EASE },
  );
}

function openApp(button) {
  if (app) return;
  const panel = document.getElementById(`app-${button.dataset.app}`);
  const icon = button.querySelector('[data-app-icon]').getBoundingClientRect();
  const screen = phone.querySelector('.phone-screen').getBoundingClientRect();
  const inset = [icon.top - screen.top, screen.right - icon.right, screen.bottom - icon.bottom, icon.left - screen.left];
  panel.hidden = false;
  home.inert = true;
  statusBar.style.color = getComputedStyle(panel).color; // legible también sobre apps claras
  const motion = panel.animate(
    [{ clipPath: `inset(${inset.map((v) => `${v}px`).join(' ')} round 16px)` }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }],
    { duration: ms(380), easing: EASE, fill: 'both' },
  );
  app = { panel, button, motion };
  panel.querySelector('[data-app-back]').focus({ preventScroll: true });
}

// Invierte la misma animación: se puede cerrar aunque aún se esté abriendo.
function closeApp() {
  if (!app || app.closing) return;
  const closing = app;
  closing.closing = true;
  statusBar.style.color = '';
  home.inert = false;
  closing.button.focus({ preventScroll: true });
  closing.motion.onfinish = () => {
    closing.panel.hidden = true;
    closing.motion.cancel();
    if (app === closing) app = null;
  };
  closing.motion.reverse();
}

function resetApp() {
  if (!app) return;
  app.motion.onfinish = null;
  app.motion.cancel();
  app.panel.hidden = true;
  statusBar.style.color = '';
  home.inert = false;
  app = null;
}

card.addEventListener('click', openPhone);
document.getElementById('closeSkills').addEventListener('click', () => modal.close());
modal.addEventListener('click', (e) => {
  if (e.target === modal) modal.close(); // clic fuera del teléfono
});
modal.addEventListener('close', resetApp);

// Escape vuelve al inicio del teléfono; desde el inicio, cierra.
modal.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && app && !app.closing) {
    e.preventDefault();
    closeApp();
  }
});

for (const button of modal.querySelectorAll('[data-app]')) button.addEventListener('click', () => openApp(button));
for (const button of modal.querySelectorAll('[data-app-back]')) button.addEventListener('click', closeApp);
