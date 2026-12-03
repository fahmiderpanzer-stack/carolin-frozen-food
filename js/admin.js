/* ==========================================================================
   Admin Portal Management Script (admin.html)
   Authentication, Product CRUD, Stock Management & Order Status Updates
   ========================================================================== */
/* ==========================================================================
   Admin Portal Management Functions (admin.html)
   ========================================================================== */
const ADMIN_SESSION_KEY = 'carolin_admin_session';

function isAdminLoggedIn() {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
}

function handleAdminLogin(e) {
    if (e) e.preventDefault();
    const u = document.getElementById('adminUsername').value.trim();
    const p = document.getElementById('adminPassword').value.trim();

    if (u === 'admin' && p === 'admin123') {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
        showToast('✓ Selamat datang di Panel Administrator Carolin!');
        initAdminDashboard();
    } else {
        alert('Username atau Password admin salah!\n\nUntuk Demo PJBL 2 gunakan:\nUsername: admin\nPassword: admin123');
    }
}

function handleAdminLogout() {
    if (confirm('Apakah Anda yakin ingin keluar dari panel admin?')) {
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
        showToast('✓ Anda telah keluar dari panel admin.');
        initAdminDashboard();
    }
}

function initAdminDashboard() {
    const loginScreen = document.getElementById('adminLoginScreen');
    const dashboardScreen = document.getElementById('adminDashboardScreen');
    if (!loginScreen || !dashboardScreen) return;

    if (!isAdminLoggedIn()) {
        loginScreen.style.display = 'flex';
        dashboardScreen.style.display = 'none';
    } else {
        loginScreen.style.display = 'none';
        dashboardScreen.style.display = 'block';
        PRODUCTS = getProducts();
        renderAdminStats();
        renderAdminProducts();
        renderAdminOrders();
    }
}

function switchAdminTab(tabName) {
    const tabBtnProducts = document.getElementById('tabBtnProducts');
    const tabBtnOrders = document.getElementById('tabBtnOrders');
    const panelProducts = document.getElementById('panelProducts');
    const panelOrders = document.getElementById('panelOrders');

    if (tabName === 'products') {
        tabBtnProducts.classList.add('active');
        tabBtnOrders.classList.remove('active');
        panelProducts.classList.add('active');
        panelOrders.classList.remove('active');
    } else {
        tabBtnProducts.classList.remove('active');
        tabBtnOrders.classList.add('active');
        panelProducts.classList.remove('active');
        panelOrders.classList.add('active');
    }
}

function renderAdminStats() {
    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
    const products = getProducts();

    const totalIncome = orders.reduce((sum, o) => {
        if (!o.status.toLowerCase().includes('batal')) {
            return sum + (Number(o.total) || 0);
        }
        return sum;
    }, 0);

    const lowStockCount = products.filter(p => typeof p.stock === 'number' && p.stock <= 10).length;

    const elIncome = document.getElementById('statTotalIncome');
    const elOrders = document.getElementById('statTotalOrders');
    const elProducts = document.getElementById('statTotalProducts');
    const elLowStock = document.getElementById('statLowStock');
    const badgeProducts = document.getElementById('tabBadgeProductsCount');
    const badgeOrders = document.getElementById('tabBadgeOrdersCount');

    if (elIncome) elIncome.textContent = rupiah(totalIncome);
    if (elOrders) elOrders.textContent = orders.length + ' Pesanan';
    if (elProducts) elProducts.textContent = products.length + ' Menu';
    if (elLowStock) elLowStock.textContent = lowStockCount + ' Item';
    if (badgeProducts) badgeProducts.textContent = products.length;
    if (badgeOrders) badgeOrders.textContent = orders.length;
}

function renderAdminProducts(filterTerm = '', stockFilter = 'all') {
    const tbody = document.getElementById('adminProductTableBody');
    if (!tbody) return;

    let list = getProducts();

    if (filterTerm) {
        const term = filterTerm.toLowerCase();
        list = list.filter(p => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term));
    }

    if (stockFilter === 'safe') {
        list = list.filter(p => typeof p.stock === 'number' && p.stock > 10);
    } else if (stockFilter === 'low') {
        list = list.filter(p => typeof p.stock === 'number' && p.stock > 0 && p.stock <= 10);
    } else if (stockFilter === 'out') {
        list = list.filter(p => typeof p.stock === 'number' && p.stock <= 0);
    }

    if (list.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 36px; color: var(--text-muted);">
                    Tidak ada produk yang cocok dengan pencarian / filter.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = list.map(p => {
        const stock = typeof p.stock === 'number' ? p.stock : 0;
        let badgeHtml = '';
        if (stock <= 0) {
            badgeHtml = '<span class="stock-badge out">● Habis (0)</span>';
        } else if (stock <= 10) {
            badgeHtml = `<span class="stock-badge warning">▲ Menipis (${stock})</span>`;
        } else {
            badgeHtml = `<span class="stock-badge safe">✓ Aman (${stock})</span>`;
        }

        return `
            <tr>
                <td>
                    <div style="display: flex; align-items: center; gap: 12px;">
                        <img src="${p.image}" alt="${p.name}" style="width: 44px; height: 44px; border-radius: 8px; object-fit: cover; border: 1px solid var(--border-line);">
                        <div>
                            <strong style="color: var(--text-primary); font-size: 13.5px; display: block;">${p.name}</strong>
                            <small style="color: var(--text-muted); font-size: 11px;">ID: #${p.id} • Suhu: ${p.temp || '-18°C'}</small>
                        </div>
                    </div>
                </td>
                <td>
                    <span class="product-cat-tag" style="position: static; font-size: 11px; padding: 3px 8px;">${p.category}</span>
                </td>
                <td>
                    <strong style="color: var(--brand-primary); font-size: 13.5px;">${rupiah(p.price)}</strong>
                </td>
                <td>
                    <span style="font-weight: 800; font-size: 14px;">${stock} pack</span>
                </td>
                <td>${badgeHtml}</td>
                <td>
                    <div class="stock-quick-box">
                        <button type="button" class="btn-stock-save" onclick="handleQuickStockDelta(${p.id}, -5)" title="Kurangi 5 pack">−5</button>
                        <input type="number" id="quickStockInput_${p.id}" class="stock-quick-input" min="0" value="${stock}">
                        <button type="button" class="btn-stock-save" onclick="handleQuickStockSave(${p.id})" title="Simpan Jumlah">✓</button>
                        <button type="button" class="btn-stock-save" onclick="handleQuickStockDelta(${p.id}, 5)" title="Tambah 5 pack">+5</button>
                    </div>
                </td>
                <td>
                    <div class="table-actions">
                        <button type="button" class="btn-table-sm btn-table-edit" onclick="openEditProductModal(${p.id})">
                            ✎ Edit
                        </button>
                        <button type="button" class="btn-table-sm btn-table-del" onclick="handleDeleteProduct(${p.id})">
                            🗑 Hapus
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function filterAdminProducts() {
    const searchVal = document.getElementById('adminProductSearch').value;
    const filterVal = document.getElementById('adminStockFilter').value;
    renderAdminProducts(searchVal, filterVal);
}

function handleQuickStockDelta(id, delta) {
    const products = getProducts();
    const p = products.find(x => x.id === id);
    if (!p) return;
    p.stock = Math.max(0, (Number(p.stock) || 0) + delta);
    saveProducts(products);
    showToast(`✓ Stok ${p.name} kini: ${p.stock} pack`);
    renderAdminStats();
    filterAdminProducts();
}

function handleQuickStockSave(id) {
    const input = document.getElementById('quickStockInput_' + id);
    if (!input) return;
    const newQty = Math.max(0, parseInt(input.value, 10) || 0);
    const products = getProducts();
    const p = products.find(x => x.id === id);
    if (!p) return;
    p.stock = newQty;
    saveProducts(products);
    showToast(`✓ Stok ${p.name} berhasil diperbarui: ${p.stock} pack`);
    renderAdminStats();
    filterAdminProducts();
}

function openAddProductModal() {
    document.getElementById('modalProductTitle').textContent = 'Tambah Produk Makanan Beku';
    document.getElementById('formProductId').value = '';
    document.getElementById('formProductName').value = '';
    document.getElementById('formProductCategory').value = 'Ayam';
    document.getElementById('formProductPrice').value = '';
    document.getElementById('formProductStock').value = '25';
    document.getElementById('formProductTemp').value = '-18°C';
    document.getElementById('formProductImage').value = 'images/products/nugget-ayam.jpg';
    document.getElementById('formProductCustomImage').value = '';
    document.getElementById('formProductDesc').value = '';
    document.getElementById('modalProductForm').classList.add('active');
}

function openEditProductModal(id) {
    const p = getProducts().find(x => x.id === id);
    if (!p) return;

    document.getElementById('modalProductTitle').textContent = `Edit Produk: ${p.name}`;
    document.getElementById('formProductId').value = p.id;
    document.getElementById('formProductName').value = p.name;
    document.getElementById('formProductCategory').value = p.category;
    document.getElementById('formProductPrice').value = p.price;
    document.getElementById('formProductStock').value = typeof p.stock === 'number' ? p.stock : 20;
    document.getElementById('formProductTemp').value = p.temp || '-18°C';
    document.getElementById('formProductCustomImage').value = p.image || '';
    document.getElementById('formProductDesc').value = p.desc || '';
    document.getElementById('modalProductForm').classList.add('active');
}

function closeProductModal() {
    document.getElementById('modalProductForm').classList.remove('active');
}

function handleSaveProduct(e) {
    e.preventDefault();
    const idVal = document.getElementById('formProductId').value;
    const name = document.getElementById('formProductName').value.trim();
    const category = document.getElementById('formProductCategory').value;
    const price = parseInt(document.getElementById('formProductPrice').value, 10) || 0;
    const stock = Math.max(0, parseInt(document.getElementById('formProductStock').value, 10) || 0);
    const temp = document.getElementById('formProductTemp').value.trim() || '-18°C';
    const customImg = document.getElementById('formProductCustomImage').value.trim();
    const selectImg = document.getElementById('formProductImage').value;
    const image = customImg || selectImg || 'images/products/nugget-ayam.jpg';
    const desc = document.getElementById('formProductDesc').value.trim();

    const products = getProducts();

    if (idVal) {
        // Edit existing product
        const idx = products.findIndex(p => p.id === parseInt(idVal, 10));
        if (idx !== -1) {
            products[idx] = {
                ...products[idx],
                name,
                category,
                price,
                stock,
                temp,
                image,
                desc
            };
            showToast(`✓ Produk "${name}" berhasil diperbarui!`);
        }
    } else {
        // Add new product
        const newId = Date.now();
        products.push({
            id: newId,
            name,
            category,
            price,
            stock,
            image,
            rating: '5.0',
            sold: '0',
            temp,
            desc
        });
        showToast(`✓ Produk baru "${name}" berhasil ditambahkan!`);
    }

    saveProducts(products);
    closeProductModal();
    renderAdminStats();
    filterAdminProducts();
}

function handleDeleteProduct(id) {
    const products = getProducts();
    const p = products.find(x => x.id === id);
    if (!p) return;

    if (confirm(`Apakah Anda yakin ingin menghapus produk "${p.name}" dari katalog?`)) {
        const filtered = products.filter(x => x.id !== id);
        saveProducts(filtered);
        showToast(`✓ Produk "${p.name}" telah dihapus.`);
        renderAdminStats();
        filterAdminProducts();
    }
}

/* ==========================================================================
   Order Management & Status Updating (Admin)
   ========================================================================== */
function renderAdminOrders(searchTerm = '', statusFilter = 'all') {
    const tbody = document.getElementById('adminOrderTableBody');
    if (!tbody) return;

    let orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');

    if (searchTerm) {
        const term = searchTerm.toLowerCase();
        orders = orders.filter(o => 
            o.id.toLowerCase().includes(term) ||
            (o.customer && o.customer.name && o.customer.name.toLowerCase().includes(term)) ||
            (o.customer && o.customer.phone && o.customer.phone.includes(term))
        );
    }

    if (statusFilter !== 'all') {
        orders = orders.filter(o => o.status.toLowerCase().includes(statusFilter.toLowerCase()));
    }

    if (orders.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 36px; color: var(--text-muted);">
                    Belum ada data pesanan pelanggan yang masuk.
                    <div style="margin-top: 10px;">
                        <button type="button" class="btn-secondary" onclick="loadSampleDemoOrders()" style="padding: 6px 14px; font-size: 12px;">
                            + Buat Contoh Pesanan Demo
                        </button>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = orders.map(o => {
        let statusClass = 'status-process';
        if (o.status.includes('Selesai')) statusClass = 'status-done';
        else if (o.status.includes('Pengiriman')) statusClass = 'status-shipping';
        else if (o.status.includes('Menunggu')) statusClass = 'status-wait';
        else if (o.status.includes('Batal')) statusClass = 'status-cancel';

        const custName = (o.customer && o.customer.name) ? o.customer.name : 'Pelanggan';
        const custPhone = (o.customer && o.customer.phone) ? o.customer.phone : '-';
        const custCity = (o.customer && o.customer.city) ? o.customer.city : 'Malang';
        const itemsText = Array.isArray(o.items) ? o.items.map(i => `${i.qty}x ${i.name}`).join(', ') : '-';

        return `
            <tr>
                <td>
                    <strong style="color: var(--brand-primary); font-size: 13.5px;">#${o.id}</strong>
                </td>
                <td>
                    <div style="font-size: 12.5px; color: var(--text-primary); font-weight: 600;">${o.date || '-'}</div>
                    <small style="font-size: 11px; color: var(--text-muted);">${o.time || ''}</small>
                </td>
                <td>
                    <strong style="display: block; font-size: 13px; color: var(--text-primary);">${custName}</strong>
                    <small style="color: var(--text-muted); font-size: 11.5px;">Telp: ${custPhone} (${custCity})</small>
                </td>
                <td>
                    <div style="max-width: 220px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 12px; color: var(--text-secondary);" title="${itemsText}">
                        ${itemsText}
                    </div>
                    <strong style="color: var(--text-primary); font-size: 13.5px;">${rupiah(o.total)}</strong>
                </td>
                <td>
                    <span style="font-size: 12px; font-weight: 600; color: var(--text-secondary);">${o.courier || 'Instan Dingin'}</span>
                </td>
                <td>
                    <span class="order-status-pill ${statusClass}">${o.status}</span>
                    ${o.review ? `<span style="display: block; font-size: 11px; color: #d97706; font-weight: 700; margin-top: 3px;">★ ${o.review.rating}/5 Dinilai</span>` : ''}
                </td>
                <td>
                    <select class="order-status-select" onchange="handleUpdateOrderStatus('${o.id}', this.value)">
                        <option value="" disabled selected>Pilih Status Baru...</option>
                        <option value="Menunggu Pembayaran">Menunggu Pembayaran</option>
                        <option value="Diproses di Cold Hub (-18°C)">Diproses di Cold Hub (-18°C)</option>
                        <option value="Dalam Pengiriman (Kurir Dingin)">Dalam Pengiriman (Kurir Dingin)</option>
                        <option value="Selesai (Diterima & Dikonfirmasi Pelanggan)">Selesai (Diterima Pelanggan)</option>
                        <option value="Dibatalkan">Dibatalkan</option>
                    </select>
                </td>
                <td>
                    <div class="table-actions">
                        <button type="button" class="btn-table-sm btn-table-view" onclick="openOrderDetailModal('${o.id}')" title="Lihat Rincian Struk">
                            Detail
                        </button>
                        <button type="button" class="btn-table-sm btn-table-del" onclick="handleDeleteOrder('${o.id}')" title="Hapus Data Pesanan">
                            🗑
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function filterAdminOrders() {
    const searchVal = document.getElementById('adminOrderSearch').value;
    const filterVal = document.getElementById('adminOrderFilter').value;
    renderAdminOrders(searchVal, filterVal);
}

function handleUpdateOrderStatus(orderId, newStatus) {
    if (!newStatus) return;
    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return;

    orders[idx].status = newStatus;
    if (newStatus.includes('Selesai')) {
        orders[idx].confirmedByCustomer = true;
        orders[idx].confirmedAt = new Date().toLocaleDateString('id-ID') + ' (Dikonfirmasi Admin)';
    }

    localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
    showToast(`✓ Status pesanan #${orderId} diubah menjadi: "${newStatus}"`);
    renderAdminStats();
    filterAdminOrders();
}

function handleDeleteOrder(orderId) {
    if (confirm(`Apakah Anda yakin ingin menghapus data pesanan #${orderId}?`)) {
        let orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
        orders = orders.filter(o => o.id !== orderId);
        localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
        showToast(`✓ Pesanan #${orderId} telah dihapus.`);
        renderAdminStats();
        filterAdminOrders();
    }
}

function openOrderDetailModal(orderId) {
    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    const modalBody = document.getElementById('modalOrderBodyContent');
    const modalTitle = document.getElementById('modalOrderTitle');
    if (!modalBody || !modalTitle) return;

    modalTitle.textContent = `Rincian Invoice Pesanan #${order.id}`;

    const itemsHtml = Array.isArray(order.items) ? order.items.map(item => `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 0; border-bottom: 1px dashed var(--border-line); font-size: 13px;">
            <div>
                <strong>${item.name}</strong> × ${item.qty}
                <small style="display: block; color: var(--text-muted); font-size: 11px;">@ ${rupiah(item.price)}</small>
            </div>
            <strong style="color: var(--brand-primary);">${rupiah(item.price * item.qty)}</strong>
        </div>
    `).join('') : '<p>Tidak ada rincian item.</p>';

    const cust = order.customer || {};

    modalBody.innerHTML = `
        <div style="margin-bottom: 18px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; background: var(--bg-subtle); padding: 12px 16px; border-radius: var(--radius-inner);">
                <div>
                    <span style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Status Pesanan:</span>
                    <strong style="display: block; font-size: 13.5px; color: var(--brand-primary);">${order.status}</strong>
                </div>
                <div style="text-align: right;">
                    <span style="font-size: 11px; text-transform: uppercase; color: var(--text-muted); font-weight: 700;">Waktu Pesan:</span>
                    <span style="display: block; font-size: 12.5px; font-weight: 600;">${order.date} ${order.time || ''}</span>
                </div>
            </div>

            <div style="background: #ffffff; border: 1px solid var(--border-line); border-radius: var(--radius-inner); padding: 14px 16px; margin-bottom: 16px;">
                <h4 style="font-size: 13px; font-weight: 800; margin-bottom: 8px; color: var(--text-primary);">Data Penerima Paket Beku:</h4>
                <div style="font-size: 12.5px; line-height: 1.6; color: var(--text-secondary);">
                    <div><strong>Nama:</strong> ${cust.name || '-'}</div>
                    <div><strong>Telepon / WA:</strong> ${cust.phone || '-'}</div>
                    <div><strong>Alamat Tujuan:</strong> ${cust.address || '-'}, ${cust.district || ''}, ${cust.city || 'Malang'} ${cust.postal || ''}</div>
                    <div><strong>Metode Kirim:</strong> ${order.courier || 'Kurir Dingin'}</div>
                </div>
            </div>

            <div style="background: #ffffff; border: 1px solid var(--border-line); border-radius: var(--radius-inner); padding: 14px 16px; margin-bottom: 18px;">
                <h4 style="font-size: 13px; font-weight: 800; margin-bottom: 10px; color: var(--text-primary);">Daftar Produk yang Dipesan:</h4>
                ${itemsHtml}

                <div style="margin-top: 14px; padding-top: 10px; border-top: 2px solid var(--border-line);">
                    <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
                        <span>Subtotal Produk:</span>
                        <span>${rupiah(order.subtotal || 0)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
                        <span>Kemasan Insulated & Ice Gel:</span>
                        <span>${rupiah(order.packaging || 0)}</span>
                    </div>
                    <div style="display: flex; justify-content: space-between; font-size: 12.5px; margin-bottom: 4px;">
                        <span>Ongkos Kirim Dingin:</span>
                        <span>${rupiah(order.shipping || 0)}</span>
                    </div>
                    ${order.discount ? `
                    <div style="display: flex; justify-content: space-between; font-size: 12.5px; color: #047857; margin-bottom: 4px;">
                        <span>Diskon Voucher:</span>
                        <span>-${rupiah(order.discount)}</span>
                    </div>
                    ` : ''}
                    <div style="display: flex; justify-content: space-between; font-size: 16px; font-weight: 900; color: var(--brand-primary); margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--border-line);">
                        <span>Total Pembayaran:</span>
                        <span>${rupiah(order.total)}</span>
                    </div>
                </div>
            </div>

            ${order.review ? `
                <div style="background: #fffbeb; border: 1.5px solid #fde68a; border-radius: var(--radius-inner); padding: 14px 16px; margin-bottom: 16px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px; flex-wrap: wrap; gap: 8px;">
                        <strong style="color: #b45309; font-size: 13.5px;">Penilaian Pelanggan: ${order.review.rating}/5.0</strong>
                        <span style="font-size: 11.5px; color: #92400e;">${order.review.createdAt || ''}</span>
                    </div>
                    <div style="font-size: 12px; color: #78350f; margin-bottom: 8px;">
                        Suhu Rantai Dingin: <strong>${order.review.aspects?.cold || 5}/5</strong> • Kecepatan Kurir: <strong>${order.review.aspects?.courier || 5}/5</strong> • Kemasan: <strong>${order.review.aspects?.package || 5}/5</strong>
                    </div>
                    ${order.review.tags && order.review.tags.length ? `
                        <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 8px;">
                            ${order.review.tags.map(t => `<span style="background: #ffffff; border: 1px solid #fcd34d; font-size: 11px; padding: 2px 10px; border-radius: 999px; color: #92400e; font-weight: 600;">${t}</span>`).join('')}
                        </div>
                    ` : ''}
                    ${order.review.comment ? `<p style="font-size: 12.5px; font-style: italic; color: #451a03; margin: 4px 0 0 0; background: rgba(255,255,255,0.6); padding: 8px 12px; border-radius: 6px;">"${order.review.comment}"</p>` : ''}
                    ${order.review.photo ? `
                        <div style="margin-top: 8px;">
                            <img src="${order.review.photo}" alt="Foto Bukti Ulasan" style="width: 80px; height: 80px; object-fit: cover; border-radius: 8px; border: 1px solid #fde68a;">
                        </div>
                    ` : ''}
                </div>
            ` : ''}

            <div style="display: flex; justify-content: flex-end; gap: 10px;">
                <button type="button" class="btn-secondary" onclick="closeOrderDetailModal()">Tutup</button>
                <button type="button" class="btn-primary" onclick="window.open('konfirmasi.html?orderId=${order.id}', '_blank')">
                    Lihat Struk Resmi ↗
                </button>
            </div>
        </div>
    `;

    document.getElementById('modalOrderDetail').classList.add('active');
}

function closeOrderDetailModal() {
    document.getElementById('modalOrderDetail').classList.remove('active');
}

function previewSelectedImage(src) {
    const customInput = document.getElementById('formProductCustomImage');
    if (customInput && !customInput.value.trim()) {
        customInput.placeholder = src || 'Contoh: images/products/nama-file.jpg';
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initAdminDashboard();
});
