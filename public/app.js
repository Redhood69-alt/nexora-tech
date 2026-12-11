const $ = selector => document.querySelector(selector);
const money = value => `B/. ${Number(value).toFixed(2)}`;
const CART_KEY = 'nexora_cart_v1';

let products = [];
let activeCategory = 'Todas';
let cart = loadCart();

function loadCart() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter(x =>
      Number.isSafeInteger(Number(x.id)) && Number.isSafeInteger(Number(x.cantidad)) && Number(x.cantidad) > 0
    ) : [];
  } catch { return []; }
}
function saveCart() {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  renderCart();
}
function toast(message) {
  const el = $('#toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove('show'), 2400);
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[char]);
}
function formatPrice(value) { return money(value); }

async function loadStore() {
  try {
    const [productResponse, categoryResponse] = await Promise.all([
      fetch('/api/products'), fetch('/api/categories')
    ]);
    if (!productResponse.ok || !categoryResponse.ok) throw new Error('No se pudo conectar con el servidor.');
    products = await productResponse.json();
    const categories = await categoryResponse.json();
    renderFilters(categories);
    renderProducts();
    renderCart();
  } catch (error) {
    $('#product-grid').innerHTML = `<div class="empty-state"><h3>No se pudo cargar la tienda</h3><p>${escapeHtml(error.message)} Verifica que el servidor esté iniciado.</p></div>`;
    $('#result-count').textContent = 'Servicio no disponible';
  }
}

function renderFilters(categories) {
  $('#category-filters').innerHTML = ['Todas', ...categories].map(category =>
    `<button class="chip ${category === activeCategory ? 'active' : ''}" data-category="${escapeHtml(category)}">${category === 'Todas' ? 'Todos' : escapeHtml(category)}</button>`
  ).join('');
}

function renderProducts() {
  const term = $('#search-input').value.trim().toLocaleLowerCase('es');
  const filtered = products.filter(product =>
    (activeCategory === 'Todas' || product.categoria === activeCategory) &&
    product.nombre.toLocaleLowerCase('es').includes(term)
  );
  $('#result-count').textContent = `${filtered.length} PRODUCTO${filtered.length === 1 ? '' : 'S'} DISPONIBLE${filtered.length === 1 ? '' : 'S'}`;
  $('#empty-state').classList.toggle('hidden', filtered.length > 0);
  $('#product-grid').innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image">
        <img src="${escapeHtml(product.imagen)}" alt="${escapeHtml(product.nombre)}" loading="lazy"
             onerror="this.style.display='none';this.parentElement.style.background='linear-gradient(135deg,#142d45,#243e58)'">
        ${product.destacado ? '<span class="product-label">DESTACADO</span>' : ''}
      </div>
      <div class="product-info">
        <span class="product-category">${escapeHtml(product.categoria)}</span>
        <h3>${escapeHtml(product.nombre)}</h3>
        <p>${escapeHtml(product.descripcion)}</p>
        <div class="product-bottom">
          <div><strong class="product-price">${formatPrice(product.precio)}</strong><small class="stock-note">${product.existencias > 0 ? `${product.existencias} disponibles` : 'Agotado'}</small></div>
          <button class="add-button" data-add="${product.id}" aria-label="Agregar ${escapeHtml(product.nombre)}" ${product.existencias < 1 ? 'disabled' : ''}>+</button>
        </div>
      </div>
    </article>`).join('');
}

function addToCart(id) {
  const product = products.find(item => item.id === id);
  if (!product || product.existencias < 1) return toast('Este producto está agotado.');
  const line = cart.find(item => item.id === id);
  const current = line ? line.cantidad : 0;
  if (current + 1 > product.existencias) return toast('No hay existencias suficientes.');
  if (line) line.cantidad += 1;
  else cart.push({ id, cantidad: 1 });
  saveCart();
  toast(`${product.nombre} agregado al carrito.`);
}
function cartDetails() {
  return cart.map(line => {
    const product = products.find(item => item.id === line.id);
    return product ? { ...product, cantidad: line.cantidad } : null;
  }).filter(Boolean);
}
function renderCart() {
  const details = cartDetails();
  const count = details.reduce((sum, item) => sum + item.cantidad, 0);
  const total = details.reduce((sum, item) => sum + item.precio * item.cantidad, 0);
  $('#cart-count').textContent = count;
  $('#drawer-count').textContent = `(${count})`;
  $('#cart-total').textContent = money(total);
  $('#checkout-total').textContent = money(total);
  $('#cart-items').innerHTML = details.length ? details.map(item => `
    <div class="cart-row">
      <img src="${escapeHtml(item.imagen)}" alt="">
      <div><h4>${escapeHtml(item.nombre)}</h4><small>${money(item.precio * item.cantidad)}</small>
        <div class="quantity-control">
          <button data-quantity="${item.id}" data-delta="-1" aria-label="Restar">−</button>
          <span>${item.cantidad}</span>
          <button data-quantity="${item.id}" data-delta="1" aria-label="Sumar" ${item.cantidad >= item.existencias ? 'disabled' : ''}>+</button>
        </div>
      </div>
      <button class="remove-item" data-remove="${item.id}" aria-label="Eliminar ${escapeHtml(item.nombre)}">×</button>
    </div>`).join('') : '<div class="cart-empty">Tu carrito está esperando algo extraordinario.<br><br>Agrega tu primer producto.</div>';
}
function changeQuantity(id, delta) {
  const line = cart.find(item => item.id === id);
  const product = products.find(item => item.id === id);
  if (!line || !product) return;
  const next = line.cantidad + delta;
  if (next <= 0) cart = cart.filter(item => item.id !== id);
  else if (next <= product.existencias) line.cantidad = next;
  else return toast('No hay existencias suficientes.');
  saveCart();
}
function openCart() {
  $('#cart-drawer').classList.add('open');
  $('#drawer-backdrop').classList.add('open');
  $('#cart-drawer').setAttribute('aria-hidden', 'false');
}
function closeCart() {
  $('#cart-drawer').classList.remove('open');
  $('#drawer-backdrop').classList.remove('open');
  $('#cart-drawer').setAttribute('aria-hidden', 'true');
}
function openCheckout() {
  if (!cart.length) return toast('Tu carrito está vacío.');
  $('#form-message').textContent = '';
  $('#form-message').classList.remove('error');
  $('#checkout-modal').classList.remove('hidden');
  $('#checkout-modal').classList.add('open');
}
function closeCheckout() {
  $('#checkout-modal').classList.remove('open');
  setTimeout(() => $('#checkout-modal').classList.add('hidden'), 200);
}

$('#category-filters').addEventListener('click', event => {
  const button = event.target.closest('[data-category]');
  if (!button) return;
  activeCategory = button.dataset.category;
  renderFilters([...new Set(products.map(p => p.categoria))]);
  renderProducts();
});
$('#search-input').addEventListener('input', renderProducts);
$('#product-grid').addEventListener('click', event => {
  const button = event.target.closest('[data-add]');
  if (button) addToCart(Number(button.dataset.add));
});
$('#cart-items').addEventListener('click', event => {
  const quantity = event.target.closest('[data-quantity]');
  const remove = event.target.closest('[data-remove]');
  if (quantity) changeQuantity(Number(quantity.dataset.quantity), Number(quantity.dataset.delta));
  if (remove) {
    cart = cart.filter(item => item.id !== Number(remove.dataset.remove));
    saveCart();
  }
});
$('#open-cart').addEventListener('click', openCart);
$('#close-cart').addEventListener('click', closeCart);
$('#drawer-backdrop').addEventListener('click', closeCart);
$('#checkout-button').addEventListener('click', () => {
  if (!cart.length) return toast('Tu carrito está vacío.');
  closeCart();
  openCheckout();
});
$('#close-checkout').addEventListener('click', closeCheckout);
$('#checkout-modal').addEventListener('click', event => {
  if (event.target === $('#checkout-modal')) closeCheckout();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { closeCart(); closeCheckout(); }
});

$('#checkout-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const button = $('#confirm-order');
  const message = $('#form-message');
  const formData = new FormData(form);
  const payload = {
    nombre: String(formData.get('nombre') || '').trim(),
    correo: String(formData.get('correo') || '').trim(),
    items: cart.map(item => ({ id: item.id, cantidad: item.cantidad }))
  };
  button.disabled = true;
  button.textContent = 'Procesando pedido...';
  message.textContent = '';
  message.classList.remove('error');

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'No se pudo registrar el pedido.');

    message.innerHTML = `¡Pedido registrado!<br><strong>Código: ${escapeHtml(result.codigo)}</strong><br>Total: ${money(result.total)}<br><br>Gracias por elegir NEXORA TECH.`;
    cart = [];
    localStorage.removeItem(CART_KEY);
    renderCart();
    form.reset();
    await loadStore();
    button.textContent = 'Pedido confirmado ✓';
    setTimeout(() => {
      closeCheckout();
      button.disabled = false;
      button.innerHTML = 'Confirmar pedido <span>→</span>';
    }, 3200);
  } catch (error) {
    message.textContent = error.message;
    message.classList.add('error');
    button.disabled = false;
    button.innerHTML = 'Intentar nuevamente <span>→</span>';
  }
});

loadStore();
