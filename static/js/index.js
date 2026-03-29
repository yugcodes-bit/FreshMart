// ── NAV SCROLL ──
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 20);
});

// ── SCROLL REVEAL ──
const reveals = document.querySelectorAll('.reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      setTimeout(() => entry.target.classList.add('visible'), i * 120);
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });
reveals.forEach(r => observer.observe(r));

document.querySelectorAll('.prod-card, .cat-card, .step-card, .testi-card')
  .forEach((el, i) => { el.style.transitionDelay = `${i * 0.07}s`; });

// ── CART ──
let cart = [];

function isLoggedIn() {
  // Check if nav shows username (logged in state)
  return document.getElementById('cart-count') !== null;
}

function addToCart(name, price, emoji) {
  if (!isLoggedIn()) {
    showToast('🔒 Please log in to add items!');
    setTimeout(() => window.location.href = '/login', 1200);
    return;
  }

  const existing = cart.find(i => i.name === name);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ name, price, emoji, qty: 1 });
  }

  updateCartUI();
  openCart();
  showToast(`${emoji} ${name} added to cart!`);
}

function updateCartUI() {
  const count    = cart.reduce((s, i) => s + i.qty, 0);
  const total    = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const countEl  = document.getElementById('cart-count');
  const totalEl  = document.getElementById('cartTotal');
  const itemsEl  = document.getElementById('cartItems');
  const footerEl = document.getElementById('cartFooter');

  if (countEl)  countEl.textContent  = count;
  if (totalEl)  totalEl.textContent  = `₹${total}`;
  if (footerEl) footerEl.style.display = cart.length ? 'block' : 'none';

  if (!itemsEl) return;

  if (cart.length === 0) {
    itemsEl.innerHTML = '<div class="cart-empty">Your cart is empty 🌿<br><small>Add some fresh items!</small></div>';
    return;
  }

  itemsEl.innerHTML = cart.map((item, idx) => `
    <div class="cart-item">
      <span class="ci-emoji">${item.emoji}</span>
      <div class="ci-info">
        <div class="ci-name">${item.name}</div>
        <div class="ci-price">₹${item.price} × ${item.qty} = ₹${item.price * item.qty}</div>
      </div>
      <div class="ci-qty">
        <button class="qty-btn" onclick="changeQty(${idx}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${idx}, 1)">+</button>
      </div>
    </div>
  `).join('');
}

function changeQty(idx, delta) {
  cart[idx].qty += delta;
  if (cart[idx].qty <= 0) cart.splice(idx, 1);
  updateCartUI();
}

function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('active');
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('active');
}

function goCheckout() {
  if (cart.length === 0) return;
  // Store cart in sessionStorage to pass to checkout page
  sessionStorage.setItem('cart', JSON.stringify(cart));
  window.location.href = '/checkout';
}

// ── TOAST ──
function showToast(msg) {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}