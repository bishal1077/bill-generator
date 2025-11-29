(() => {
  'use strict';

  // ====== ACCOUNT MANAGER INITIALIZATION ======
  const accountManager = new AccountManager();

  // ====== DOM REFERENCES ======
  // Auth
  const authSection = document.getElementById('auth');
  const setupForm = document.getElementById('setupForm');
  const loginForm = document.getElementById('loginForm');
  const authMsg = document.getElementById('authMsg');
  const switchToLoginLink = document.getElementById('switchToLogin');
  const switchToSetupLink = document.getElementById('switchToSetup');

  // Sidebar & Navigation
  const sidebar = document.getElementById('sidebar');
  const sidebarToggle = document.getElementById('sidebarToggle');
  const sidebarToggleMobile = document.getElementById('sidebarToggleMobile');
  const navDashboard = document.getElementById('navDashboard');
  const navBills = document.getElementById('navBills');
  const navCatalog = document.getElementById('navCatalog');
  const navAccount = document.getElementById('navAccount');
  const themeToggleNav = document.getElementById('themeToggleNav');
  const logoutNavBtn = document.getElementById('logoutNavBtn');

  // Views
  const dashboardView = document.getElementById('dashboardView');
  const billsView = document.getElementById('billsView');
  const catalogView = document.getElementById('catalogView');
  const accountView = document.getElementById('accountView');
  const pageTitle = document.getElementById('pageTitle');

  // Header
  const ownerBadge = document.getElementById('ownerBadge');
  const ownerName = document.getElementById('ownerName');
  const shopName = document.getElementById('shopName');

  // Bill Generator
  const addForm = document.getElementById('addForm');
  const codeEl = document.getElementById('code');
  const nameEl = document.getElementById('name');
  const priceEl = document.getElementById('price');
  const qtyEl = document.getElementById('qty');
  const billRows = document.getElementById('billRows');
  const billEmpty = document.getElementById('billEmpty');
  const totalItems = document.getElementById('totalItems');
  const totalQty = document.getElementById('totalQty');
  const grandTotal = document.getElementById('grandTotal');
  const clearAllBtn = document.getElementById('clearAll');
  const printBtn = document.getElementById('printBtn');
  const billMsg = document.getElementById('billMsg');
  const clearLookupBtn = document.getElementById('clearLookup');

  // Extras
  const extrasForm = document.getElementById('extrasForm');
  const extraName = document.getElementById('extraName');
  const extraAmount = document.getElementById('extraAmount');
  const extrasRows = document.getElementById('extrasRows');
  const extrasEmpty = document.getElementById('extrasEmpty');
  const extrasTable = document.getElementById('extrasTable');
  const extrasTotal = document.getElementById('extrasTotal');
  const itemsSubtotal = document.getElementById('itemsSubtotal');

  // Catalog
  const adminAddForm = document.getElementById('adminAddForm');
  const adminCode = document.getElementById('adminCode');
  const adminName = document.getElementById('adminName');
  const adminPrice = document.getElementById('adminPrice');
  const catalogRows = document.getElementById('catalogRows');
  const catalogEmpty = document.getElementById('catalogEmpty');
  const clearCatalogBtn = document.getElementById('clearCatalog');

  // Dashboard Metrics
  const totalBills = document.getElementById('totalBills');
  const dashboardProducts = document.getElementById('dashboardProducts');
  const totalRevenue = document.getElementById('totalRevenue');
  const avgBillValue = document.getElementById('avgBillValue');

  // Catalog Metrics
  const totalProducts = document.getElementById('totalProducts');
  const avgPrice = document.getElementById('avgPrice');
  const totalValue = document.getElementById('totalValue');

  // Overlay
  const ownerOverlay = document.getElementById('ownerOverlay');
  const overlayOwnerName = document.getElementById('overlayOwnerName');
  const overlayShopName = document.getElementById('overlayShopName');

  // Account Management
  const accountUsername = document.getElementById('accountUsername');
  const accountEmail = document.getElementById('accountEmail');
  const accountPhone = document.getElementById('accountPhone');
  const accountOwner = document.getElementById('accountOwner');
  const accountShop = document.getElementById('accountShop');
  const accountCreated = document.getElementById('accountCreated');
  const updateAccountForm = document.getElementById('updateAccountForm');
  const changePasswordForm = document.getElementById('changePasswordForm');
  const exportDataBtn = document.getElementById('exportDataBtn');
  const importDataBtn = document.getElementById('importDataBtn');
  const importFileInput = document.getElementById('importFileInput');
  const forgotPasswordBtn = document.getElementById('forgotPassword');

  // ====== STORAGE KEYS ======
  const CATALOG_KEY = 'bill_catalog_v1';
  const ITEMS_KEY = 'bill_items_v1';
  const EXTRAS_KEY = 'bill_extras_v1';
  const THEME_KEY = 'ui_theme';
  const HISTORY_KEY = 'bill_history_v1';

  // ====== IN-MEMORY CACHES ======
  let catalogCache = null;
  let itemsCache = null;
  let extrasCache = null;
  let historyCache = null;

  // ====== STORAGE HELPERS (with caching) ======
  function loadCatalog() {
    if (catalogCache !== null) return catalogCache;
    catalogCache = accountManager.loadUserData(CATALOG_KEY, []);
    return catalogCache;
  }
  function saveCatalog(items) { 
    catalogCache = items || []; 
    accountManager.saveUserData(CATALOG_KEY, catalogCache); 
  }

  function loadItems() {
    if (itemsCache !== null) return itemsCache;
    itemsCache = accountManager.loadUserData(ITEMS_KEY, []);
    return itemsCache;
  }
  function saveItems(items) { 
    itemsCache = items || []; 
    accountManager.saveUserData(ITEMS_KEY, itemsCache); 
  }

  function loadExtras() {
    if (extrasCache !== null) return extrasCache;
    extrasCache = accountManager.loadUserData(EXTRAS_KEY, []);
    return extrasCache;
  }
  function saveExtras(extras) { 
    extrasCache = extras || []; 
    accountManager.saveUserData(EXTRAS_KEY, extrasCache); 
  }

  function loadHistory() {
    if (historyCache !== null) return historyCache;
    historyCache = accountManager.loadUserData(HISTORY_KEY, []);
    return historyCache;
  }
  function saveHistory(h) { 
    historyCache = h || []; 
    accountManager.saveUserData(HISTORY_KEY, historyCache); 
  }

  function loadTheme() { const t = localStorage.getItem(THEME_KEY); return t === 'light' ? 'light' : 'dark'; }
  function applyTheme(t) { document.body.dataset.theme = t; }
  function toggleTheme() { const t = loadTheme() === 'light' ? 'dark' : 'light'; localStorage.setItem(THEME_KEY, t); applyTheme(t); }

  function isAuthed() { return accountManager.isAuthenticated(); }
  function getCurrentUser() { return accountManager.getCurrentUser(); }



  function money(num) {
    return parseFloat(num || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function clamp(min, val, max) {
    return Math.max(min, Math.min(max, val));
  }

  // ====== UI STATE ======
  function showAuth() {
    authSection.style.display = 'flex';
    dashboardView.style.display = 'none';
    billsView.style.display = 'none';
    catalogView.style.display = 'none';
    ownerBadge.style.display = 'none';
    setupForm.style.display = 'none';
    loginForm.style.display = 'block';
  }

  function showApp(view = 'dashboard') {
    authSection.style.display = 'none';
    dashboardView.style.display = view === 'dashboard' ? 'block' : 'none';
    billsView.style.display = view === 'bills' ? 'block' : 'none';
    catalogView.style.display = view === 'catalog' ? 'block' : 'none';
    accountView.style.display = view === 'account' ? 'block' : 'none';
    ownerBadge.style.display = 'block';

    const user = getCurrentUser();
    if (user) {
      ownerName.textContent = user.ownerName || 'User';
      shopName.textContent = user.shopName || 'Shop';
    }

    if (view === 'bills') {
      renderBill();
      renderExtras();
    } else if (view === 'account') {
      loadAccountInfo();
    }

    updatePageTitle(view);
    updateDashboardMetrics();
  }

  function updatePageTitle(view) {
    const titles = { 
      dashboard: 'Dashboard', 
      bills: 'Bill Generator', 
      catalog: 'Product Catalog',
      account: 'Account Settings'
    };
    pageTitle.textContent = titles[view] || 'Dashboard';
  }

  // ====== SIDEBAR ======
  sidebarToggle.addEventListener('click', () => { sidebar.classList.toggle('closed'); });
  sidebarToggleMobile.addEventListener('click', () => { sidebar.classList.toggle('closed'); });

  navDashboard.addEventListener('click', () => {
    if (!isAuthed()) return;
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    navDashboard.classList.add('active');
    showApp('dashboard');
  });

  navBills.addEventListener('click', () => {
    if (!isAuthed()) return;
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    navBills.classList.add('active');
    showApp('bills');
  });

  navCatalog.addEventListener('click', () => {
    if (!isAuthed()) return;
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    navCatalog.classList.add('active');
    showApp('catalog');
  });

  navAccount.addEventListener('click', () => {
    if (!isAuthed()) return;
    document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
    navAccount.classList.add('active');
    showApp('account');
  });

  themeToggleNav.addEventListener('click', toggleTheme);
  logoutNavBtn.addEventListener('click', () => { 
    accountManager.logout(); 
    showAuth(); 
    sidebar.classList.remove('closed'); 
    // Clear caches
    catalogCache = null;
    itemsCache = null;
    extrasCache = null;
    historyCache = null;
  });

  // ====== AUTH FORM SWITCHING ======
  switchToLoginLink.addEventListener('click', (e) => {
    e.preventDefault();
    setupForm.style.display = 'none';
    loginForm.style.display = 'block';
    if (authMsg) authMsg.classList.remove('show');
  });

  switchToSetupLink.addEventListener('click', (e) => {
    e.preventDefault();
    loginForm.style.display = 'none';
    setupForm.style.display = 'block';
    if (authMsg) authMsg.classList.remove('show');
  });

  // ====== BILL OPERATIONS ======
  function getByCode(code) {
    return loadCatalog().find(c => c.code === code) || null;
  }

  function totals() {
    const items = loadItems();
    const extras = loadExtras();
    let itemsTotal = 0;
    let totalQtySum = 0;
    items.forEach(it => {
      itemsTotal += (it.unitPrice * it.qty);
      totalQtySum += it.qty;
    });
    let extrasSum = 0;
    extras.forEach(ex => {
      extrasSum += ex.amount;
    });
    const total = itemsTotal + extrasSum;
    return { itemsTotal, extrasSum, total, totalQtySum };
  }

  function lineTotal(item) {
    return item.unitPrice * item.qty;
  }

  // New: show messages for bills (not auth)
  function showBillMsg(msg, timeout = 3000) {
    if (!billMsg) return;
    billMsg.textContent = msg;
    billMsg.style.display = 'block';
    clearTimeout(showBillMsg._t);
    showBillMsg._t = setTimeout(() => billMsg.style.display = 'none', timeout);
  }

  // Render the bill using DocumentFragment
  function renderBill() {
    const items = loadItems();
    billRows.innerHTML = '';
    billEmpty.style.display = items.length ? 'none' : 'block';

    if (!items.length) {
      updateTotals();
      return;
    }

    const frag = document.createDocumentFragment();
    items.forEach((item) => {
      const tr = document.createElement('tr');
      tr.dataset.id = item.id;
      tr.innerHTML = `
        <td>${item.code}</td>
        <td>${item.name}</td>
        <td>Rs ${money(item.unitPrice)}</td>
        <td><input type="number" class="qtyInp" min="1" value="${item.qty}" data-id="${item.id}" /></td>
        <td class="line-total">Rs ${money(lineTotal(item))}</td>
        <td><button class="btn-delete" data-id="${item.id}">Delete</button></td>
      `;
      frag.appendChild(tr);
    });
    billRows.appendChild(frag);
    updateTotals();
  }

  function updateTotals() {
    const { itemsTotal, extrasSum, total, totalQtySum } = totals();
    const items = loadItems();
    totalItems.textContent = items.length;
    totalQty.textContent = totalQtySum;
    itemsSubtotal.textContent = 'Rs ' + money(itemsTotal);
    extrasTotal.textContent = 'Rs ' + money(extrasSum);
    grandTotal.textContent = 'Rs ' + money(total);
    // Update dashboard metrics as totals changed (lightweight)
    totalRevenue.textContent = 'Rs ' + money(total);
  }

  function addItem(code, qty, overrideName = null, overrideUnitPrice = null) {
    const entry = getByCode(code);
    if (!entry) {
      showBillMsg('Product code not found');
      return false;
    }
    const items = loadItems();
    const idx = items.findIndex(it => it.code === code);
    if (idx >= 0) {
      items[idx].qty += qty;
    } else {
      const name = overrideName || entry.name;
      const unitPrice = (overrideUnitPrice != null) ? overrideUnitPrice : entry.unitPrice;
      items.push({ id: crypto.randomUUID(), code, name, unitPrice: parseFloat(unitPrice) || 0, qty });
    }
    saveItems(items);
    renderBill();
    return true;
  }

  function removeItem(id) {
    const items = loadItems().filter(it => it.id !== id);
    saveItems(items);
    renderBill();
  }

  // Update a single item in-place without full re-render
  function updateItem(id, qty) {
    const items = loadItems();
    const idx = items.findIndex(it => it.id === id);
    if (idx >= 0) {
      items[idx].qty = clamp(1, qty, 9999);
      saveItems(items);
      // Update only the row values
      const row = document.querySelector(`tr[data-id="${id}"]`);
      if (row) {
        const item = items[idx];
        const lineCell = row.querySelector('.line-total');
        if (lineCell) lineCell.textContent = 'Rs ' + money(lineTotal(item));
      } else {
        // fallback to full render
        renderBill();
      }
      updateTotals();
    }
  }

  // Bill form submission
  addForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = String(codeEl.value).trim();
    const qty = parseInt(qtyEl.value) || 1;
    const nameOverride = String(nameEl.value).trim();
    const priceOverride = parseFloat(priceEl.value) || null;

    if (!code) { showBillMsg('Enter product code'); return; }

    // If code exists in catalog, add using catalog; otherwise message
    const found = getByCode(code);
    if (!found) { showBillMsg('Product code not found'); return; }

    addItem(code, qty, nameOverride || null, priceOverride != null ? priceOverride : null);
    addForm.reset();
    codeEl.focus();
  });

  // Code lookup autofill
  function tryLookupAndFill() {
    const code = String(codeEl.value).trim();
    if (!code) {
      clearLookupBtn.style.display = 'none';
      nameEl.readOnly = false;
      priceEl.readOnly = false;
      nameEl.value = '';
      priceEl.value = '';
      return;
    }
    const f = getByCode(code);
    if (f) {
      nameEl.value = f.name;
      priceEl.value = f.unitPrice;
      nameEl.readOnly = true;
      priceEl.readOnly = true;
      clearLookupBtn.style.display = 'inline-block';
    } else {
      nameEl.readOnly = false;
      priceEl.readOnly = false;
      clearLookupBtn.style.display = 'none';
    }
  }

  codeEl.addEventListener('input', tryLookupAndFill);
  codeEl.addEventListener('blur', tryLookupAndFill);

  clearLookupBtn && clearLookupBtn.addEventListener('click', () => {
    codeEl.value = '';
    nameEl.value = '';
    priceEl.value = '';
    nameEl.readOnly = false;
    priceEl.readOnly = false;
    clearLookupBtn.style.display = 'none';
    codeEl.focus();
  });

  // Bill qty updates and deletions
  billRows.addEventListener('input', (e) => {
    if (e.target.classList.contains('qtyInp')) {
      const id = e.target.dataset.id;
      const qty = parseInt(e.target.value) || 1;
      updateItem(id, qty);
    }
  });

  billRows.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-delete')) {
      const id = e.target.dataset.id;
      removeItem(id);
    }
  });

  clearAllBtn.addEventListener('click', () => {
    localStorage.removeItem(ITEMS_KEY);
    localStorage.removeItem(EXTRAS_KEY);
    itemsCache = [];
    extrasCache = [];
    renderBill();
    renderExtras();
  });

  // When printing: save bill to history, then print. After printing we clear current items/extras.
  printBtn.addEventListener('click', () => {
    const items = loadItems();
    if (!items.length) { showBillMsg('No items to print'); return; }

    const extras = loadExtras();
    const t = totals();
    const bill = {
      id: crypto.randomUUID(),
      items: JSON.parse(JSON.stringify(items)),
      extras: JSON.parse(JSON.stringify(extras)),
      totals: t,
      createdAt: Date.now()
    };
    const history = loadHistory();
    history.push(bill);
    saveHistory(history);

    // trigger print, then clear current bill
    window.print();

    // After print, clear current items and extras
    localStorage.removeItem(ITEMS_KEY);
    localStorage.removeItem(EXTRAS_KEY);
    itemsCache = [];
    extrasCache = [];
    renderBill();
    renderExtras();
    updateDashboardMetrics();
  });

  // ====== EXTRAS OPERATIONS ======
  function renderExtras() {
    const extras = loadExtras();
    extrasRows.innerHTML = '';
    extrasEmpty.style.display = extras.length ? 'none' : 'block';
    extrasTable.style.display = extras.length ? 'table' : 'none';

    if (!extras.length) {
      updateTotals();
      return;
    }

    const frag = document.createDocumentFragment();
    extras.forEach((ex, idx) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${ex.name}</td><td>Rs ${money(ex.amount)}</td><td><button class="btn-delete-extra" data-idx="${idx}">Remove</button></td>`;
      frag.appendChild(tr);
    });
    extrasRows.appendChild(frag);
    updateTotals();
  }

  extrasForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = String(extraName.value).trim();
    const amount = parseFloat(extraAmount.value) || 0;
    if (!name || amount <= 0) { showBillMsg('Invalid extra name or amount'); return; }
    const extras = loadExtras();
    extras.push({ name, amount });
    saveExtras(extras);
    extrasForm.reset();
    renderExtras();
  });

  extrasRows.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-delete-extra')) {
      const idx = parseInt(e.target.dataset.idx);
      const extras = loadExtras();
      extras.splice(idx, 1);
      saveExtras(extras);
      renderExtras();
    }
  });

  // ====== CATALOG OPERATIONS ======
  function loadCatalogRender() {
    const items = loadCatalog();
    catalogRows.innerHTML = '';
    catalogEmpty.style.display = items.length ? 'none' : 'block';

    if (!items.length) {
      updateCatalogStats();
      return;
    }

    const frag = document.createDocumentFragment();
    items.forEach(it => {
      const tr = document.createElement('tr');
      tr.dataset.code = String(it.code);
      tr.innerHTML = `
        <td><input class="codeInp" value="${it.code}" /></td>
        <td><input class="nameInp" value="${it.name}" /></td>
        <td><input type="number" class="priceInp" min="0" step="0.01" value="${it.unitPrice}" /></td>
        <td><button class="btn-delete" data-code="${it.code}">Delete</button></td>
      `;
      frag.appendChild(tr);
    });
    catalogRows.appendChild(frag);
    updateCatalogStats();
  }

  function updateCatalogStats() {
    const items = loadCatalog();
    const avg = items.length > 0 ? items.reduce((sum, it) => sum + (it.unitPrice || 0), 0) / items.length : 0;
    const total = items.reduce((sum, it) => sum + (it.unitPrice || 0), 0);

    totalProducts.textContent = items.length;
    avgPrice.textContent = 'Rs ' + money(avg);
    totalValue.textContent = 'Rs ' + money(total);
    dashboardProducts.textContent = items.length;
  }

  function upsertCatalog(code, name, price) {
    const items = loadCatalog();
    const idx = items.findIndex(x => x.code === code);
    if (idx >= 0) items[idx] = { code, name, unitPrice: price };
    else items.push({ code, name, unitPrice: price });
    saveCatalog(items);
    loadCatalogRender();
  }

  function updateCatalogRow(code, patch) {
    const items = loadCatalog();
    const idx = items.findIndex(x => x.code === code);
    if (idx >= 0) {
      items[idx] = { ...items[idx], ...patch };
      saveCatalog(items);
      loadCatalogRender();
    }
  }

  function removeCatalogEntry(code) {
    const items = loadCatalog().filter(x => x.code !== code);
    saveCatalog(items);
    loadCatalogRender();
  }

  adminAddForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const code = String(adminCode.value).trim();
    const name = String(adminName.value).trim();
    const price = parseFloat(adminPrice.value) || 0;
    if (!code || !name) return;
    upsertCatalog(code, name, price);
    adminAddForm.reset();
    adminCode.focus();
  });

  catalogRows.addEventListener('input', (e) => {
    const t = e.target;
    const tr = t.closest('tr');
    const code = tr?.dataset.code;
    if (!code) return;

    if (t.classList.contains('codeInp')) {
      const newCode = String(t.value).trim();
      const items = loadCatalog();
      const idx = items.findIndex(x => x.code === code);
      if (idx >= 0) {
        items[idx].code = newCode;
        saveCatalog(items);
        loadCatalogRender();
      }
    } else if (t.classList.contains('nameInp')) {
      updateCatalogRow(code, { name: String(t.value).trim() });
    } else if (t.classList.contains('priceInp')) {
      updateCatalogRow(code, { unitPrice: parseFloat(t.value) || 0 });
    }
  });

  catalogRows.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-delete')) {
      const code = e.target.dataset.code;
      removeCatalogEntry(code);
    }
  });

  clearCatalogBtn.addEventListener('click', () => {
    localStorage.removeItem(CATALOG_KEY);
    catalogCache = [];
    loadCatalogRender();
  });

  // ====== DASHBOARD METRICS ======
  function updateDashboardMetrics() {
    const bills = loadItems();
    const catalog = loadCatalog();
    const { total } = totals();

    const history = loadHistory();
    let avgBill = 0;
    if (history.length > 0) {
      // compute simple average from history
      const sum = history.reduce((s, b) => s + (b.totals?.total || 0), 0);
      avgBill = sum / history.length;
    } else {
      avgBill = bills.length > 0 ? total : 0;
    }

    totalBills.textContent = history.length;
    dashboardProducts.textContent = catalog.length;
    totalRevenue.textContent = 'Rs ' + money(total);
    avgBillValue.textContent = 'Rs ' + money(avgBill);
  }

  // ====== AUTH HANDLERS ======
  setupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = String(document.getElementById('setupUser').value).trim();
    const password = String(document.getElementById('setupPass').value);
    const email = String(document.getElementById('setupEmail').value).trim();
    const phone = String(document.getElementById('setupPhone').value).trim();
    const ownerName = String(document.getElementById('setupOwner').value).trim();
    const shopName = String(document.getElementById('setupShop').value).trim();
    
    try {
      await accountManager.createAccount({ username, password, email, phone, ownerName, shopName });
      await accountManager.login(username, password);
      setupForm.reset();
      showOverlay(ownerName, shopName, () => showApp('dashboard'));
    } catch (error) {
      showAuthMsg(error.message);
    }
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = String(document.getElementById('loginUser').value).trim();
    const password = String(document.getElementById('loginPass').value);
    
    try {
      const result = await accountManager.login(username, password);
      loginForm.reset();
      showOverlay(result.account.ownerName, result.account.shopName, () => showApp('dashboard'));
    } catch (error) {
      showAuthMsg(error.message);
    }
  });

  // ====== HELPERS ======
  function showAuthMsg(msg) {
    authMsg.textContent = msg;
    authMsg.classList.add('show');
  }

  function showOverlay(owner, shop, onDone) {
    overlayOwnerName.textContent = owner;
    overlayShopName.textContent = 'Owner of (' + shop + ')';
    ownerOverlay.style.display = 'flex';
    try { document.documentElement.style.overflow = 'hidden'; } catch (e) {}
    
    setTimeout(() => {
      try { document.documentElement.style.overflow = ''; } catch (e) {}
      ownerOverlay.style.display = 'none';
      if (typeof onDone === 'function') onDone();
    }, 1500);
  }

  // ====== ACCOUNT MANAGEMENT HANDLERS ======
  function loadAccountInfo() {
    const user = getCurrentUser();
    if (!user) return;

    accountUsername.textContent = user.username;
    accountEmail.textContent = user.email;
    accountPhone.textContent = user.phone;
    accountOwner.textContent = user.ownerName;
    accountShop.textContent = user.shopName;
    accountCreated.textContent = new Date(user.createdAt).toLocaleDateString();

    // Pre-fill update form
    document.getElementById('updateEmail').value = user.email;
    document.getElementById('updatePhone').value = user.phone;
    document.getElementById('updateOwner').value = user.ownerName;
    document.getElementById('updateShop').value = user.shopName;

    // Update stats
    document.getElementById('statTotalBills').textContent = user.stats.totalBills || 0;
    document.getElementById('statTotalRevenue').textContent = 'Rs ' + money(user.stats.totalRevenue || 0);
    document.getElementById('statProductsCount').textContent = user.stats.productsCount || 0;
    document.getElementById('statLastLogin').textContent = user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never';
  }

  updateAccountForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    const updates = {
      email: document.getElementById('updateEmail').value.trim(),
      phone: document.getElementById('updatePhone').value.trim(),
      ownerName: document.getElementById('updateOwner').value.trim(),
      shopName: document.getElementById('updateShop').value.trim()
    };

    try {
      await accountManager.updateAccount(user.id, updates);
      showBillMsg('Account updated successfully');
      loadAccountInfo();
      // Update header
      ownerName.textContent = updates.ownerName;
      shopName.textContent = updates.shopName;
    } catch (error) {
      showBillMsg('Error updating account: ' + error.message);
    }
  });

  changePasswordForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const user = getCurrentUser();
    if (!user) return;

    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;

    if (newPassword !== confirmPassword) {
      showBillMsg('New passwords do not match');
      return;
    }

    try {
      await accountManager.changePassword(user.id, currentPassword, newPassword);
      showBillMsg('Password changed successfully');
      changePasswordForm.reset();
    } catch (error) {
      showBillMsg('Error changing password: ' + error.message);
    }
  });

  exportDataBtn.addEventListener('click', () => {
    try {
      const userData = accountManager.exportUserData();
      const blob = new Blob([JSON.stringify(userData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sync-data-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showBillMsg('Data exported successfully');
    } catch (error) {
      showBillMsg('Error exporting data: ' + error.message);
    }
  });

  importDataBtn.addEventListener('click', () => {
    importFileInput.click();
  });

  importFileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const userData = JSON.parse(e.target.result);
        accountManager.importUserData(userData);
        showBillMsg('Data imported successfully');
        // Refresh caches
        catalogCache = null;
        itemsCache = null;
        extrasCache = null;
        historyCache = null;
        // Refresh views
        loadCatalogRender();
        renderBill();
        updateDashboardMetrics();
      } catch (error) {
        showBillMsg('Error importing data: ' + error.message);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  forgotPasswordBtn.addEventListener('click', () => {
    showBillMsg('Contact support to reset your password. This is a local storage app.');
  });

  // ====== INITIALIZATION ======
  applyTheme(loadTheme());
  // ensure caches reflect storage
  catalogCache = null;
  itemsCache = null;
  extrasCache = null;
  historyCache = null;

  if (isAuthed()) {
    loadCatalogRender();
    renderBill();
    showApp('dashboard');
    navDashboard.classList.add('active');
  } else {
    showAuth();
  }
})();
