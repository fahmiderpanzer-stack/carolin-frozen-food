/* ==========================================================================
   Shopping Cart Page Script (keranjang.html)
   ========================================================================== */
function changeQty(id, delta) {
    let cart = getCart();
    const item = cart.find(x => x.id === id);

    if (item) {
        item.qty += delta;
    }

    cart = cart.filter(x => x.qty > 0);
    saveCart(cart);
    renderCart();
    renderCheckoutSummary();
}

function removeItem(id) {
    const p = PRODUCTS.find(x => x.id === id);
    saveCart(getCart().filter(x => x.id !== id));
    renderCart();
    renderCheckoutSummary();
    showToast(`Produk telah dihapus dari keranjang.`);
}

function togglePackaging(type) {
    localStorage.setItem(PACKAGING_KEY, type);
    renderCart();
    renderCheckoutSummary();
}

function renderCart() {
    const el = document.getElementById('cartContent');
    if (!el) return;

    const cart = getCart();

    if (!cart.length) {
        el.innerHTML = `
            <div class="empty-state-box">
                <div class="empty-state-icon">
                    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                </div>
                <h3>Keranjang Belanja Masih Kosong</h3>
                <p>Belum ada produk beku yang Anda pilih. Yuk, lengkapi persediaan makanan praktis di rumah!</p>
                <a class="btn-primary" href="menu.html">Lihat Menu Produk →</a>
            </div>
        `;
        return;
    }

    const t = cartTotals();
    const isSubzero = localStorage.getItem(PACKAGING_KEY) === 'subzero';

    el.innerHTML = `
        <div class="cart-layout">
            <section class="cart-list-card">
                <h2 style="font-size: 16px; font-weight: 800; margin-bottom: 16px;">Daftar Item Beku (${cart.length} Produk)</h2>
                ${cart.map(i => {
                    const p = PRODUCTS.find(x => x.id === i.id);
                    if (!p) return '';
                    return `
                        <div class="cart-item">
                            <div class="cart-emoji">
                                ${p.image ? `<img src="${p.image}" alt="${p.name}">` : p.emoji}
                            </div>
                            <div>
                                <h4 class="cart-item-title">${p.name}</h4>
                                <span class="cart-item-unit">${rupiah(p.price)} / pack • ${p.temp || '-18°C'}</span>
                            </div>
                            <div class="qty-control">
                                <button class="qty-btn" type="button" onclick="changeQty(${p.id}, -1)">−</button>
                                <span class="qty-number">${i.qty}</span>
                                <button class="qty-btn" type="button" onclick="changeQty(${p.id}, 1)">+</button>
                            </div>
                            <div>
                                <div class="cart-item-total">${rupiah(p.price * i.qty)}</div>
                                <button class="btn-remove-item" type="button" onclick="removeItem(${p.id})">Hapus</button>
                            </div>
                        </div>
                    `;
                }).join('')}

                <!-- Cold Packaging Selection -->
                <div class="packaging-box">
                    <div class="packaging-info">
                        <h4>Kemasan Khusus Rantai Dingin</h4>
                        <p>Pilih perlindungan ekstra agar makanan tetap beku optimal selama pengantaran.</p>
                    </div>
                    <div style="display: flex; gap: 8px;">
                        <button type="button" class="tab-pill ${!isSubzero ? 'active' : ''}" onclick="togglePackaging('standard')">
                            Standard (Gratis)
                        </button>
                        <button type="button" class="tab-pill ${isSubzero ? 'active' : ''}" onclick="togglePackaging('subzero')">
                            Insulated + Dry Ice (+Rp5.000)
                        </button>
                    </div>
                </div>
            </section>

            <aside class="summary-card">
                <h2>Ringkasan Belanja</h2>
                <div class="summary-line">
                    <span>Subtotal Produk</span>
                    <b>${rupiah(t.subtotal)}</b>
                </div>
                <div class="summary-line">
                    <span>Proteksi Kemasan Beku</span>
                    <b>${t.packaging ? rupiah(t.packaging) : '<span style="color: #059669;">Gratis (Ice Gel)</span>'}</b>
                </div>
                <div class="summary-line">
                    <span>Jaminan Suhu -18°C</span>
                    <span style="color: #059669; font-weight: 700;">Termasuk</span>
                </div>
                <div class="summary-line total">
                    <span>Total Perkiraan</span>
                    <b>${rupiah(t.total)}</b>
                </div>

                <a class="btn-primary btn-full" href="checkout.html">
                    <span>Lanjut ke Checkout & Pengiriman →</span>
                </a>
                <p style="font-size: 11px; color: #94a3b8; text-align: center; margin-top: 12px;">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#059669" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: middle; margin-right: 4px;"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>Garansi Penggantian 100% jika produk mencair saat diterima.
                </p>
            </aside>
        </div>
    `;
}

document.addEventListener('DOMContentLoaded', () => {
    renderCart();
});
