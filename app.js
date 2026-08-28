const defaultMenu = [
  { id: 'idli', name: 'Idli', price: 10, mark: 'ID', image: 'download.jpg' }, { id: 'dosa', name: 'Dosa', price: 20, mark: 'DS', image: 'download (1).jpg' },
  { id: 'poori', name: 'Poori', price: 0, mark: 'PR', image: 'download (2).jpg', options: [{ name: '1 Poori', price: 25 }, { name: '2 Pooris', price: 50 }] }, { id: 'vada', name: 'Vada', price: 10, mark: 'VD', image: 'download (3).jpg' },
  { id: 'bajji', name: 'Bajji', price: 10, mark: 'BJ', image: 'images.jpg' }, { id: 'boonda', name: 'Masala boonda', price: 10, mark: 'MB', image: 'download (4).jpg' },
  { id: 'cool-drink', name: 'Cool drink', price: 0, mark: 'CD', image: 'download (5).jpg', options: [{ name: 'Cool drink - Rs 10', price: 10 }, { name: 'Cool drink - Rs 15', price: 15 }, { name: 'Cool drink - Rs 20', price: 20 }, { name: 'Cool drink - Rs 25', price: 25 }] },
  { id: 'veg-puff', name: 'Veg puff', price: 20, mark: 'VP', image: 'download (8).jpg' }, { id: 'egg-puff', name: 'Egg puff', price: 25, mark: 'EP', image: 'download (7).jpg' },
  { id: 'ice-cream', name: 'Ice cream', price: 0, mark: 'IC', image: 'images (1).jpg', options: [{ name: 'Ice cream - Rs 15', price: 15 }, { name: 'Ice cream - Rs 20', price: 20 }, { name: 'Ice cream - Rs 25', price: 25 }] },
  { id: 'chinna-boonda', name: 'Chinna boonda', price: 10, mark: 'CB', image: 'download (6).jpg' }
];
let menu = [...defaultMenu, ...JSON.parse(localStorage.getItem('canteenCustomMenu') || '[]')];
const upiId = 'canteen@okaxis';
let cart = [];
let history = JSON.parse(localStorage.getItem('canteenBills') || '[]');
let selectedRange = 'today';
const money = value => `Rs ${value.toLocaleString('en-IN')}`;
const el = id => document.getElementById(id);

function renderMenu() {
  el('menuCount').textContent = `${menu.length} items`;
  el('menuGrid').innerHTML = menu.map(item => `<button class="menu-card" data-item="${item.id}"><span class="dish-photo"><img src="${item.image}" alt="${item.name}" loading="eager"><span class="dish-visual">${item.mark}</span></span><span><span class="dish-name">${item.name}</span><span class="dish-price">${item.options ? (item.id === 'ice-cream' ? 'Choose a price' : item.id === 'poori' ? 'Choose quantity' : 'Choose a drink') : money(item.price)}</span></span><span class="add-mark">+</span></button>`).join('');
  document.querySelectorAll('.menu-card').forEach(button => button.addEventListener('click', () => addMenuItem(button.dataset.item)));
}
function openItemForm() { el('itemModal').hidden = false; el('newItemName').focus(); }
function closeItemForm() { el('itemModal').hidden = true; el('itemForm').reset(); }
function saveNewItem(event) {
  event.preventDefault();
  const name = el('newItemName').value.trim();
  const price = Number(el('newItemPrice').value);
  const file = el('newItemImage').files[0];
  const imageUrl = el('newItemImageUrl').value.trim();
  const addItem = image => { const item = { id: `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`, name, price, mark: name.slice(0, 2).toUpperCase(), image: image || 'images.jpg' }; menu.push(item); localStorage.setItem('canteenCustomMenu', JSON.stringify(menu.filter(entry => !defaultMenu.some(defaultItem => defaultItem.id === entry.id)))); renderMenu(); closeItemForm(); showToast(`${name} added to menu`); };
  if (file) { const reader = new FileReader(); reader.addEventListener('load', () => addItem(reader.result)); reader.readAsDataURL(file); } else addItem(imageUrl);
}
function addMenuItem(id) {
  const item = menu.find(entry => entry.id === id);
  if (item.options) return showChoicePicker(item);
  addToCart(item);
}
function showChoicePicker(item) {
  const picker = document.createElement('div');
  picker.className = 'choice-picker';
  picker.innerHTML = `<div class="choice-sheet" role="dialog" aria-modal="true"><button class="close-choice" aria-label="Close choices">x</button><p class="eyebrow">SELECT ONE</p><h2>${item.name}</h2><div class="choice-list">${item.options.map(option => `<button class="choice-option" data-name="${option.name}" data-price="${option.price}"><span>${option.name}</span><strong>${money(option.price)}</strong></button>`).join('')}</div></div>`;
  document.body.appendChild(picker);
  picker.querySelector('.close-choice').addEventListener('click', () => picker.remove());
  picker.querySelectorAll('.choice-option').forEach(button => button.addEventListener('click', () => { addToCart({ id: `${item.id}-${button.dataset.name}`, name: button.dataset.name, price: Number(button.dataset.price) }); picker.remove(); }));
}
function addToCart(item) {
  const existing = cart.find(entry => entry.id === item.id);
  if (existing) existing.quantity += 1; else cart.push({ ...item, quantity: 1 });
  renderCart();
  el('cartItems').classList.remove('cart-updated');
  document.querySelector('.bill-summary').classList.remove('total-updated');
  void el('cartItems').offsetWidth;
  el('cartItems').classList.add('cart-updated');
  document.querySelector('.bill-summary').classList.add('total-updated');
  setTimeout(() => { el('cartItems').classList.remove('cart-updated'); document.querySelector('.bill-summary').classList.remove('total-updated'); }, 700);
  const card = [...document.querySelectorAll('.menu-card')].find(menuCard => item.id === menuCard.dataset.item || item.id.startsWith(`${menuCard.dataset.item}-`));
  if (card) {
    card.classList.remove('item-added');
    void card.offsetWidth;
    card.classList.add('item-added');
    setTimeout(() => card.classList.remove('item-added'), 700);
  }
  showToast(`${item.name} added to bill`);
}
function clearCart() {
  if (!cart.length) return;
  const panel = document.querySelector('.cart-panel');
  panel.classList.add('cart-clearing');
  setTimeout(() => {
    cart = [];
    renderCart();
    panel.classList.remove('cart-clearing');
    showToast('Bill cleared');
  }, 300);
}
function renderCart() {
  if (!cart.length) { el('cartItems').innerHTML = '<div class="empty-cart"><span class="empty-icon">+</span><p>Your cart is empty</p><small>Choose something delicious from the menu.</small></div>'; } else {
    el('cartItems').innerHTML = cart.map(item => `<div class="cart-line"><div><div class="cart-line-name">${item.name}</div><div class="cart-line-price">${money(item.price)} each</div></div><div class="quantity"><button data-action="minus" data-id="${item.id}">-</button><span>${item.quantity}</span><button data-action="plus" data-id="${item.id}">+</button></div></div>`).join('');
    document.querySelectorAll('.quantity button').forEach(button => button.addEventListener('click', () => changeQuantity(button.dataset.id, button.dataset.action)));
  }
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  el('subtotal').textContent = money(total); el('total').textContent = money(total); el('payButton').disabled = !cart.length;
}
function changeQuantity(id, action) { const item = cart.find(entry => entry.id === id); if (!item) return; item.quantity += action === 'plus' ? 1 : -1; cart = cart.filter(entry => entry.quantity > 0); renderCart(); }
function openPayment() {
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const payload = `upi://pay?pa=${upiId}&pn=College%20Tea%20and%20Tables&am=${total}&cu=INR`;
  el('modalTotal').textContent = money(total); el('upiIdLabel').textContent = upiId; el('qrImage').src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(payload)}`; el('paymentModal').hidden = false;
}
function closePayment() { el('paymentModal').hidden = true; }
function completeBill() { const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0); history.unshift({ id: Date.now(), total, items: cart.reduce((sum, item) => sum + item.quantity, 0), time: new Date().toISOString() }); localStorage.setItem('canteenBills', JSON.stringify(history)); cart = []; closePayment(); renderCart(); renderReports(); showToast('Bill saved to income sheet'); }
function inRange(date, range) { const now = new Date(); const target = new Date(date); if (range === 'today') return target.toDateString() === now.toDateString(); if (range === 'week') { const start = new Date(now); start.setDate(now.getDate() - now.getDay()); start.setHours(0,0,0,0); return target >= start; } if (range === 'month') return target.getMonth() === now.getMonth() && target.getFullYear() === now.getFullYear(); return target.getFullYear() === now.getFullYear(); }
function renderReports() { const filtered = history.filter(bill => inRange(bill.time, selectedRange)); const income = filtered.reduce((sum, bill) => sum + bill.total, 0); el('reportIncome').textContent = money(income); el('reportBills').textContent = filtered.length; el('reportAverage').textContent = money(filtered.length ? Math.round(income / filtered.length) : 0); el('reportPeriod').textContent = { today: 'Today', week: 'This week', month: 'This month', year: 'This year' }[selectedRange]; el('ledgerList').innerHTML = filtered.length ? filtered.slice(0, 12).map(bill => `<div class="ledger-row"><strong>${new Date(bill.time).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })} <span>${new Date(bill.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</span></strong><span>${bill.items} item${bill.items === 1 ? '' : 's'}</span><span class="paid-tag">Paid ${money(bill.total)}</span></div>`).join('') : '<div class="no-history">Completed bills will appear here.</div>'; }
function reportData() { return history.filter(bill => inRange(bill.time, selectedRange)); }
function downloadFile(content, filename, type) { const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([content], { type })); link.download = filename; link.click(); URL.revokeObjectURL(link.href); }
function downloadReportImage() { const bills = reportData(); const label = { today: 'Today', week: 'This week', month: 'This month', year: 'This year' }[selectedRange]; const income = bills.reduce((sum, bill) => sum + bill.total, 0); const rows = bills.slice(0, 12).map((bill, index) => `<text x="70" y="${260 + index * 42}" font-size="18" fill="#173f35">${new Date(bill.time).toLocaleDateString('en-IN')} - ${bill.items} items</text><text x="900" y="${260 + index * 42}" text-anchor="end" font-size="18" fill="#e87854">Rs ${bill.total}</text>`).join(''); const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${Math.max(430, 290 + bills.slice(0, 12).length * 42)}"><rect width="100%" height="100%" fill="#f6f8f1"/><text x="70" y="70" font-family="Arial" font-size="16" font-weight="bold" fill="#70817a">COLLEGE KAD  /  INCOME SHEET</text><text x="70" y="130" font-family="Georgia" font-size="42" font-weight="bold" fill="#0d2e27">${label}</text><text x="70" y="185" font-family="Arial" font-size="25" fill="#173f35">Total income: Rs ${income}   |   Bills closed: ${bills.length}</text><line x1="70" y1="220" x2="930" y2="220" stroke="#d6e2d8"/>${rows || '<text x="70" y="270" font-size="18" fill="#70817a">No completed bills in this period.</text>'}</svg>`; downloadFile(svg, `income-${selectedRange}.svg`, 'image/svg+xml'); showToast('Income sheet image downloaded'); }
function downloadReportCsv() { const rows = [['Date', 'Time', 'Items', 'Total']].concat(reportData().map(bill => { const date = new Date(bill.time); return [date.toLocaleDateString('en-IN'), date.toLocaleTimeString('en-IN'), bill.items, bill.total]; })); downloadFile(rows.map(row => row.join(',')).join('\n'), `income-${selectedRange}.csv`, 'text/csv'); showToast('Income sheet CSV downloaded'); }
function printReport() { const bills = reportData(); const label = { today: 'Today', week: 'This week', month: 'This month', year: 'This year' }[selectedRange]; const income = bills.reduce((sum, bill) => sum + bill.total, 0); const rows = bills.map(bill => `<tr><td>${new Date(bill.time).toLocaleDateString('en-IN')}</td><td>${new Date(bill.time).toLocaleTimeString('en-IN')}</td><td>${bill.items}</td><td>Rs ${bill.total}</td></tr>`).join(''); const printWindow = window.open('', '_blank'); if (!printWindow) return showToast('Allow pop-ups to create PDF'); printWindow.document.write(`<title>College கட - ${label} income</title><style>body{font-family:Arial;color:#173f35;padding:40px}h1{font-family:Georgia;font-size:34px}table{width:100%;border-collapse:collapse;margin-top:25px}td,th{text-align:left;padding:12px;border-bottom:1px solid #d6e2d8}td:last-child,th:last-child{text-align:right}.summary{font-size:18px;margin:20px 0}</style><h1>College கட Income Sheet</h1><div class="summary"><strong>${label}</strong> &nbsp; Total income: <strong>Rs ${income}</strong> &nbsp; Bills: <strong>${bills.length}</strong></div><table><thead><tr><th>Date</th><th>Time</th><th>Items</th><th>Total</th></tr></thead><tbody>${rows || '<tr><td colspan="4">No completed bills in this period.</td></tr>'}</tbody></table>`); printWindow.document.close(); printWindow.focus(); printWindow.print(); }
function showToast(message) { const toast = el('toast'); toast.textContent = message; toast.classList.add('show'); setTimeout(() => toast.classList.remove('show'), 2200); }
document.querySelectorAll('.nav-button').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('.nav-button').forEach(item => item.classList.remove('active')); button.classList.add('active'); document.querySelectorAll('.view').forEach(view => view.classList.remove('active-view')); el(button.dataset.view === 'counter' ? 'counter' : 'reports').classList.add('active-view'); if (button.dataset.view === 'reports') renderReports(); }));
document.querySelectorAll('.range-tab').forEach(button => button.addEventListener('click', () => { document.querySelectorAll('.range-tab').forEach(item => item.classList.remove('active')); button.classList.add('active'); selectedRange = button.dataset.range; renderReports(); }));
el('clearCart').addEventListener('click', clearCart); el('payButton').addEventListener('click', openPayment); el('closeModal').addEventListener('click', closePayment); el('paidButton').addEventListener('click', completeBill); el('clearHistory').addEventListener('click', () => { if (history.length && confirm('Clear all saved bills?')) { history = []; localStorage.removeItem('canteenBills'); renderReports(); } });
el('downloadImage').addEventListener('click', downloadReportImage); el('downloadCsv').addEventListener('click', downloadReportCsv); el('printReport').addEventListener('click', printReport);
el('addItemButton').addEventListener('click', openItemForm); el('closeItemModal').addEventListener('click', closeItemForm); el('itemForm').addEventListener('submit', saveNewItem);
el('todayLabel').textContent = `· ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}`; renderMenu(); renderCart(); renderReports();