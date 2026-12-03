/* ==========================================================================
   Product Detail Page Script (detail.html)
   ========================================================================== */
/* ==========================================================================
   Product Detail Page Functions (detail.html)
   ========================================================================== */
function getProductSpecs(p) {
    const specsMap = {
        1: { weight: '500 Gram', isi: '15–18 pcs', shelf: '6 Bulan (-18°C)', cook: 'Goreng api sedang 3–5 menit hingga keemasan', comp: 'Dada ayam segar pilihan, tepung panir emas, telur, rempah alami' },
        2: { weight: '500 Gram', isi: '8–10 pcs sayap utuh', shelf: '6 Bulan (-18°C)', cook: 'Panggang oven/air fryer 180°C 10–12 menit atau goreng', comp: 'Sayap ayam segar, saus barbeque spesial, bawang putih, madu, rempah' },
        3: { weight: '500 Gram', isi: '5–6 batang jumbo', shelf: '6 Bulan (-18°C)', cook: 'Grill/panggang teflon dengan sedikit mentega 4–6 menit', comp: 'Daging sapi giling pilihan, bumbu bratwurst khas Jerman, selongsong alami' },
        4: { weight: '350 Gram', isi: '12 pcs', shelf: '6 Bulan (-18°C)', cook: 'Kukus 6–8 menit atau rebus untuk sup hangat', comp: 'Daging ayam cincang, udang segar kupas, daun bawang, kulit pangsit lembut' },
        5: { weight: '350 Gram', isi: '12 pcs + Chili Oil', shelf: '6 Bulan (-18°C)', cook: 'Kukus dalam klakat 8–10 menit sampai merekah empuk', comp: 'Daging ayam fillet, jamur kuping hitam kenyal, minyak wijen, rempah rahasia' },
        6: { weight: '400 Gram', isi: '10 pcs kemasan daun', shelf: '6 Bulan (-18°C)', cook: 'Panggang teflon api kecil atau kukus 5–7 menit', comp: 'Daging ikan tenggiri asli segar, santan kelapa, tepung tapioka, daun pisang' },
        7: { weight: '1000 Gram (1 Kg)', isi: 'Shoestring Cut', shelf: '12 Bulan (-18°C)', cook: 'Goreng dalam minyak banyak panas (deep fry) 3–4 menit', comp: 'Kentang Belgia pilihan, minyak nabati, taburan garam halus' }
    };
    return specsMap[p.id] || {
        weight: '500 Gram',
        isi: '1 Pack Kemasan Insulated',
        shelf: '6 Bulan (-18°C)',
        cook: 'Goreng, panggang, atau kukus sesuai selera',
        comp: 'Bahan baku higienis 100% Halal tanpa pengawet berbahaya'
    };
}

let detailSelectedQty = 1;

function changeDetailQty(delta, unitPrice) {
    detailSelectedQty = Math.max(1, detailSelectedQty + delta);
    const qtyEl = document.getElementById('detailQtyDisplay');
    const totalEl = document.getElementById('detailSubtotalDisplay');
    if (qtyEl) qtyEl.textContent = detailSelectedQty;
    if (totalEl) totalEl.textContent = rupiah(unitPrice * detailSelectedQty);
}

function addDetailToCart(productId) {
    const p = PRODUCTS.find(x => x.id === productId);
    if (!p) return;
    const cart = getCart();
    const exist = cart.find(x => x.id === productId);
    if (exist) {
        exist.qty += detailSelectedQty;
    } else {
        cart.push({ id: p.id, qty: detailSelectedQty });
    }
    saveCart(cart);
    showToast(`✓ ${detailSelectedQty}x ${p.name} berhasil ditambahkan ke keranjang!`);
}

function buyNow(productId) {
    addDetailToCart(productId);
    setTimeout(() => {
        window.location.href = 'checkout.html';
    }, 400);
}

function renderProductDetail() {
    const container = document.getElementById('productDetailContainer');
    if (!container) return;

    const params = new URLSearchParams(window.location.search);
    const id = parseInt(params.get('id'), 10) || 1;
    const p = PRODUCTS.find(item => item.id === id) || PRODUCTS[0];
    const specs = getProductSpecs(p);

    detailSelectedQty = 1;

    // Update document & breadcrumb title
    const pageTitle = document.getElementById('pageTitle');
    if (pageTitle) pageTitle.textContent = `${p.name} | Carolin Frozen Food`;
    const breadcrumbName = document.getElementById('detailBreadcrumbName');
    if (breadcrumbName) breadcrumbName.textContent = p.name;

    container.innerHTML = `
        <div class="detail-layout">
            <!-- Left: Visual Bento Box -->
            <div class="detail-visual-box">
                <div class="detail-visual-img-wrap">
                    <span class="cold-tag" style="position: absolute; top: 14px; left: 14px; font-size: 11.5px; padding: 5px 12px; z-index: 2;">
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/></svg>
                        <span>Suhu Beku ${p.temp || '-18°C'}</span>
                    </span>
                    <span class="product-cat-tag" style="position: absolute; top: 14px; right: 14px; font-size: 11.5px; padding: 5px 12px; z-index: 2;">
                        ${p.category}
                    </span>
                    <img src="${p.image}" alt="${p.name}" class="detail-main-img">
                </div>

                <div class="card-cold-banner" style="display: flex; justify-content: center; width: 100%; margin-bottom: 16px; padding: 8px 14px; font-size: 12px;">
                    <span class="header-cold-dot" style="margin-right: 6px;"></span>
                    <span>Dikirim dengan Ice Gel & Kemasan Insulated Thermal</span>
                </div>

                <div class="detail-badges-row">
                    <div class="detail-trust-pill">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></svg>
                        <span>100% Halal</span>
                    </div>
                    <div class="detail-trust-pill">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z"/></svg>
                        <span>Garansi Beku</span>
                    </div>
                    <div class="detail-trust-pill">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>
                        <span>Instan Malang</span>
                    </div>
                </div>
            </div>

            <!-- Right: Info & Purchase Bento Box -->
            <div class="detail-info-box">
                <span class="detail-cat-badge">Kategori: Olahan ${p.category}</span>
                <h1 class="detail-title">${p.name}</h1>

                <div class="detail-rating-row">
                    <div class="detail-stars">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="#d97706" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        <span>${p.rating} / 5.0</span>
                    </div>
                    <span>•</span>
                    <span style="font-weight: 700; color: var(--text-primary);">${p.sold} Terjual</span>
                    <span>•</span>
                    <span style="color: var(--cold-mint); font-weight: 700;">Stok Tersedia</span>
                </div>

                <div class="detail-price-box">
                    <div>
                        <span class="detail-price">${rupiah(p.price)}</span>
                        <div class="detail-price-note">Harga per kemasan pack</div>
                    </div>
                    <div style="font-size: 11.5px; font-weight: 700; color: #047857; background: #ecfdf5; border: 1px solid #a7f3d0; padding: 4px 10px; border-radius: var(--radius-sm);">
                        Siap Masak
                    </div>
                </div>

                <p class="detail-desc">${p.desc}</p>

                <!-- Product Specifications Bento -->
                <div class="detail-spec-box">
                    <div class="detail-spec-title">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                        <span>Spesifikasi & Rincian Makanan Beku</span>
                    </div>
                    <div class="detail-spec-grid">
                        <div>
                            <span class="spec-item-label">Berat Bersih:</span>
                            <div class="spec-item-val">${specs.weight}</div>
                        </div>
                        <div>
                            <span class="spec-item-label">Isi Kemasan:</span>
                            <div class="spec-item-val">${specs.isi}</div>
                        </div>
                        <div>
                            <span class="spec-item-label">Masa Simpan:</span>
                            <div class="spec-item-val">${specs.shelf}</div>
                        </div>
                        <div>
                            <span class="spec-item-label">Suhu Penyimpanan:</span>
                            <div class="spec-item-val" style="color: var(--cold-mint);">${p.temp || '-18°C'} (Freezer)</div>
                        </div>
                        <div style="grid-column: 1 / -1;">
                            <span class="spec-item-label">Komposisi Bahan:</span>
                            <div class="spec-item-val">${specs.comp}</div>
                        </div>
                        <div style="grid-column: 1 / -1; padding-top: 6px; border-top: 1px dashed var(--border-line);">
                            <span class="spec-item-label">Saran Penyajian:</span>
                            <div class="spec-item-val" style="color: var(--text-secondary); font-weight: 600;">${specs.cook}</div>
                        </div>
                    </div>
                </div>

                <!-- Quantity Stepper & Subtotal -->
                <div class="detail-qty-row">
                    <span class="detail-qty-label">Atur Jumlah Pesanan</span>
                    <div style="display: flex; align-items: center; gap: 14px;">
                        <div class="qty-control">
                            <button type="button" class="qty-btn" onclick="changeDetailQty(-1, ${p.price})" aria-label="Kurangi Jumlah">−</button>
                            <span id="detailQtyDisplay" class="qty-number">1</span>
                            <button type="button" class="qty-btn" onclick="changeDetailQty(1, ${p.price})" aria-label="Tambah Jumlah">+</button>
                        </div>
                        <div style="text-align: right;">
                            <span style="font-size: 11px; color: var(--text-muted); display: block;">Total Pembelian:</span>
                            <strong id="detailSubtotalDisplay" style="font-size: 15px; color: var(--brand-primary);">${rupiah(p.price)}</strong>
                        </div>
                    </div>
                </div>

                <!-- Purchase Action Buttons -->
                <div class="detail-action-buttons">
                    <button type="button" class="btn-detail-cart" onclick="addDetailToCart(${p.id})">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"></circle><circle cx="19" cy="21" r="1"></circle><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"></path></svg>
                        <span>+ Keranjang</span>
                    </button>
                    <button type="button" class="btn-detail-buy" onclick="buyNow(${p.id})">
                        <span>Beli Sekarang →</span>
                    </button>
                </div>
            </div>
        </div>
    `;

    // Render Related Products (excluding current product)
    const relatedEl = document.getElementById('relatedProductsGrid');
    if (relatedEl) {
        const others = PRODUCTS.filter(item => item.id !== p.id).slice(0, 4);
        relatedEl.innerHTML = others.map(productCard).join('');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderProductDetail();
});
