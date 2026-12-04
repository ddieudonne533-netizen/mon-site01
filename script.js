'use strict';

const $ = s => document.querySelector(s);
const fx = $('#fx'), haut = $('#top');
const audio = $('#musique'), mbtn = $('#musicBtn');
const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches;
const alea = (a, b) => a + Math.random() * (b - a);
const COEURS = ['❤️', '💖', '💗', '💕', '✨', '🌹'];
const choisir = () => COEURS[Math.floor(Math.random() * COEURS.length)];

/* ---------- Effets ---------- */
function flotte() {                       // petits cœurs qui montent doucement
  if (fx.childElementCount > 35) return;
  const e = document.createElement('span');
  e.className = 'f';
  e.textContent = choisir();
  e.style.left = alea(0, 100) + 'vw';
  e.style.fontSize = alea(14, 30) + 'px';
  e.style.opacity = alea(.35, .8);
  e.style.animationDuration = alea(8, 15) + 's';
  fx.appendChild(e);
  setTimeout(() => e.remove(), 15500);
}

function petale() {                       // pétale de rose qui tombe
  if (fx.childElementCount > 70) return;
  const e = document.createElement('span');
  const t = alea(10, 20);
  e.className = 'petale';
  e.style.width = t + 'px';
  e.style.height = t * 1.3 + 'px';
  e.style.left = alea(0, 100) + 'vw';
  e.style.setProperty('--sw', alea(-90, 90) + 'px');
  e.style.animationDuration = alea(6, 11) + 's';
  fx.appendChild(e);
  setTimeout(() => e.remove(), 11500);
}

function explosion(n) {                   // cœurs qui explosent depuis le centre
  const dmax = Math.max(innerWidth, innerHeight) * .6;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('span');
    const a = Math.random() * Math.PI * 2, d = alea(.2, 1) * dmax;
    e.className = 'boom';
    e.textContent = choisir();
    e.style.fontSize = alea(18, 44) + 'px';
    e.style.animationDelay = alea(0, .25) + 's';
    e.style.setProperty('--dx', Math.cos(a) * d + 'px');
    e.style.setProperty('--dy', Math.sin(a) * d + 'px');
    haut.appendChild(e);
    setTimeout(() => e.remove(), 2400);
  }
}

if (!reduit) setInterval(flotte, 700);

/* ---------- Musique ---------- */
audio.volume = .6;
const majBtn = () => mbtn.classList.toggle('muet', audio.paused);
audio.addEventListener('error', () => { mbtn.hidden = true; });   // pas de MP3 = bouton caché
['play', 'pause'].forEach(ev => audio.addEventListener(ev, majBtn));
mbtn.addEventListener('click', () => {
  if (audio.paused) audio.play().catch(() => {}); else audio.pause();
});
majBtn();

/* ---------- Scènes ---------- */
function aller(id) {
  document.querySelectorAll('.scene').forEach(s => s.classList.remove('on'));
  $('#' + id).classList.add('on');
}

function reveler(liste, pas, defiler) {   // affiche les éléments un par un
  liste.forEach((el, i) => setTimeout(() => {
    el.classList.add('show');
    if (defiler) el.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, i * pas));
}

/* 1. Ouverture de l’enveloppe (le clic autorise aussi la musique) */
$('#enveloppe').addEventListener('click', function () {
  this.classList.add('open');
  audio.play().catch(() => {});
  setTimeout(() => aller('s2'), 1900);
  setTimeout(() => reveler([...document.querySelectorAll('#lettre .l')], 1500, true), 2500);
}, { once: true });

/* 2. Le bouton NON qui s’enfuit */
const non = $('#non'), oui = $('#oui');
const phrases = ['NON 🙈', 'Pas si vite 😏', 'Tu es sûre ? 🥺', 'Essaie encore 😜', 'Rattrape-moi !', 'Haha 🙈', 'Dis OUI 💕'];
let essais = 0;

function fuir(e) {
  e.preventDefault();
  e.stopPropagation();
  essais++;
  if (non.parentElement !== document.body) {          // 1re fois : on le sort de la lettre
    const r = non.getBoundingClientRect();
    non.style.left = r.left + 'px';
    non.style.top = r.top + 'px';
    non.classList.add('fuit');
    document.body.appendChild(non);
    non.getBoundingClientRect();                      // force l’affichage avant de bouger
  }
  const w = non.offsetWidth, h = non.offsetHeight, m = 10;
  const o = oui.getBoundingClientRect();
  let x, y, t = 0;
  do {                                                // nouvelle place, jamais sur le bouton OUI
    x = m + Math.random() * (innerWidth - w - 2 * m);
    y = m + Math.random() * (innerHeight - h - 2 * m);
    t++;
  } while (t < 40 && x < o.right + 16 && x + w > o.left - 16 && y < o.bottom + 16 && y + h > o.top - 16);
  non.style.left = x + 'px';
  non.style.top = y + 'px';
  non.style.transform = 'rotate(' + alea(-15, 15) + 'deg)';
  non.textContent = phrases[Math.min(essais, phrases.length - 1)];
  oui.style.transform = 'scale(' + Math.min(1 + essais * .1, 1.7) + ')';   // OUI grossit
}
['pointerenter', 'pointerdown', 'touchstart', 'click'].forEach(ev =>
  non.addEventListener(ev, fuir, { passive: false }));

/* 3. OUI : célébration */
oui.addEventListener('click', () => {
  non.remove();
  aller('s3');
  document.body.classList.add('fete');
  explosion(80);
  setTimeout(() => explosion(60), 1600);
  setTimeout(() => explosion(60), 3400);
  if (!reduit) {
    for (let i = 0; i < 30; i++) setTimeout(petale, i * 120);
    setInterval(petale, 260);
  }
  reveler([...document.querySelectorAll('.d')], 1400, false);
}, { once: true });
