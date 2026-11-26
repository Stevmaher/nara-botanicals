const body = document.body;
const header = document.getElementById('siteHeader');
const toggle = document.querySelector('.cart-toggle');
const close = document.querySelector('.drawer-close');
const overlay = document.querySelector('.drawer-overlay');
const count = document.querySelector('.cart-count');

function syncHeader() {
  header.classList.toggle('scrolled', window.scrollY > 500);
}
window.addEventListener('scroll', syncHeader, { passive: true });
syncHeader();

if (new URLSearchParams(location.search).get('cart') === '1') body.classList.add('cart-open');
toggle?.addEventListener('click', () => body.classList.toggle('cart-open'));
close?.addEventListener('click', () => body.classList.remove('cart-open'));
overlay?.addEventListener('click', () => body.classList.remove('cart-open'));
const cart = {};
const itemsEl = document.querySelector('.cart-items');
const emptyEl = document.querySelector('.cart-empty');
const subEl = document.querySelector('.cart-subtotal');
const checkout = document.querySelector('.checkout');
const money = (n) => '$' + n.toFixed(2);
function renderCart() {
  const list = Object.values(cart);
  const qty = list.reduce((a, l) => a + l.qty, 0);
  const total = list.reduce((a, l) => a + l.qty * l.price, 0);
  count.textContent = qty;
  subEl.textContent = money(total);
  emptyEl.hidden = list.length > 0;
  checkout.disabled = list.length === 0;
  itemsEl.innerHTML = '';
  list.forEach((l) => {
    const row = document.createElement('div');
    row.className = 'item';
    row.innerHTML = '<i class="tone-' + l.tone + '"></i><div><b></b><span>' + money(l.price) + '</span><div class="qty"><button type="button" data-act="dec" aria-label="Decrease quantity">−</button><em>' + l.qty + '</em><button type="button" data-act="inc" aria-label="Increase quantity">+</button></div></div><div class="item-side"><strong>' + money(l.price * l.qty) + '</strong><button type="button" class="remove" data-act="rm">Remove</button></div>';
    row.querySelector('b').textContent = l.name;
    row.dataset.id = l.id;
    itemsEl.appendChild(row);
  });
}
itemsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-act]');
  if (!btn) return;
  const id = btn.closest('.item').dataset.id;
  if (btn.dataset.act === 'inc') cart[id].qty += 1;
  if (btn.dataset.act === 'dec') { cart[id].qty -= 1; if (cart[id].qty <= 0) delete cart[id]; }
  if (btn.dataset.act === 'rm') delete cart[id];
  renderCart();
});
checkout.addEventListener('click', () => {
  Object.keys(cart).forEach((k) => delete cart[k]);
  renderCart();
  emptyEl.querySelector('p').textContent = 'Thank you, order placed (demo)';
  setTimeout(() => { emptyEl.querySelector('p').textContent = 'Your bag is empty'; }, 2600);
});
document.querySelectorAll('.cards button[data-id]').forEach((button) => button.addEventListener('click', () => {
  const d = button.dataset;
  if (cart[d.id]) cart[d.id].qty += 1; else cart[d.id] = { id: d.id, name: d.name, price: parseFloat(d.price), tone: d.tone, qty: 1 };
  renderCart();
  button.classList.add('added'); setTimeout(() => button.classList.remove('added'), 900);
}));
renderCart();

let productShowPlayed = false;
function playProductShow() {
  if (productShowPlayed) return;
  productShowPlayed = true;
  const products = document.getElementById('products');
  window.setTimeout(() => {
    products.classList.add('spotlight');
    window.setTimeout(() => products.classList.remove('spotlight'), 3100);
  }, 650);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in-view');
    if (entry.target.id === 'products') playProductShow();
  });
}, { threshold: 0.22 });
document.querySelectorAll('.panel').forEach((panel) => observer.observe(panel));

const ritualRow = document.querySelector('.ritual-row');
const heroImage = document.querySelector('.hero-right img');
function parallax() {
  const vh = window.innerHeight || 1;
  if (ritualRow) {
    const r = ritualRow.getBoundingClientRect();
    if (r.bottom >= 0 && r.top <= vh && !document.getElementById('rituals').classList.contains('in-view')) {
      const p = Math.max(0, Math.min(1, (vh - r.top) / (vh + r.height)));
      ritualRow.style.transform = `translateX(${(p - 0.5) * -60}px)`;
    }
  }
  if (heroImage) {
    const p = Math.max(0, Math.min(1, window.scrollY / vh));
    heroImage.style.transform = `scale(${1 + p * 0.035}) translateY(${p * -18}px)`;
  }
}
let ticking = false;
window.addEventListener('scroll', () => {
  if (!ticking) {
    requestAnimationFrame(() => { parallax(); ticking = false; });
    ticking = true;
  }
}, { passive: true });
parallax();

// Internal preview helper: /?shot=products renders a specific section for visual checks.
const shotTarget = new URLSearchParams(location.search).get('shot');
if (shotTarget) {
  document.querySelectorAll('.panel').forEach((panel) => panel.classList.add('in-view'));
  window.setTimeout(() => document.getElementById(shotTarget)?.scrollIntoView(), 120);
}

(() => {
  const btn = document.querySelector('.menu-toggle');
  const nav = document.getElementById('mainNav');
  if (!btn || !nav) return;
  const set = (open) => {
    document.body.classList.toggle('menu-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  btn.addEventListener('click', () => set(!document.body.classList.contains('menu-open')));
  nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => set(false)));
  document.querySelector('.menu-close')?.addEventListener('click', () => set(false));
  document.addEventListener('click', (e) => { if (document.body.classList.contains('menu-open') && !nav.contains(e.target) && !btn.contains(e.target)) set(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') set(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900) set(false); });
  document.querySelectorAll('.cart-toggle').forEach((c) => c.addEventListener('click', () => set(false)));
})();

(() => {
  const f = document.getElementById('newsForm');
  if (!f) return;
  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const i = f.querySelector('input'), n = f.querySelector('.sf-note');
    if (!/^\S+@\S+\.\S+$/.test(i.value.trim())) { n.textContent = 'Please enter a valid email.'; n.className = 'sf-note err'; return; }
    n.textContent = 'Thank you for subscribing (demo, nothing is stored).'; n.className = 'sf-note ok'; i.value = '';
  });
})();
