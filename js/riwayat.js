/* ==========================================================================
   Order History Page Script (riwayat.html)
   ========================================================================== */
/* ==========================================================================
   Order History Rendering (riwayat.html)
   ========================================================================== */
function renderOrders() {
    const el = document.getElementById('orderHistory');
    if (!el) return;

    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');

    if (!orders.length) {
        el.innerHTML = `
            <div class="empty-state-box">
                <div class="empty-state-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                </div>
                <h3>Belum Ada Riwayat Pesanan</h3>
                <p>Pesanan makanan beku yang Anda buat akan tercatat rapi di halaman ini.</p>
                <a class="btn-primary" href="menu.html">Mulai Pesan Sekarang →</a>
            </div>
        `;
        return;
    }

    el.innerHTML = orders.map(o => {
        const isConfirmed = !!o.confirmedByCustomer;
        return `
        <article class="order-card">
            <div class="order-card-header">
                <div>
                    <span class="order-id">Pesanan #${o.id}</span>
                    <span style="font-size: 12px; color: #64748b; margin-left: 8px;">${o.date} ${o.time ? '• ' + o.time : ''}</span>
                </div>
                ${isConfirmed ? `
                    <span class="order-badge-status" style="background:#e8f8f0; color:#047857; border: 1px solid #a7f3d0;">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block; vertical-align:middle; margin-right:3px;"><polyline points="20 6 9 17 4 12"/></svg>
                        Selesai (Diterima)
                    </span>
                ` : `
                    <span class="order-badge-status">
                        <span class="header-cold-dot" style="display:inline-block; margin-right:4px;"></span>
                        ${(o.status || 'Diproses').replace('❄️ ', '')}
                    </span>
                `}
            </div>

            <div style="margin-bottom: 12px;">
                ${o.items.map(i => {
                    const p = PRODUCTS.find(x => x.id === i.id);
                    return `
                        <div class="summary-line" style="margin-bottom: 4px;">
                            <span style="display: inline-flex; align-items: center; gap: 8px;">
                                ${p?.image ? `<img src="${p.image}" alt="" style="width: 22px; height: 22px; border-radius: 4px; object-fit: cover;">` : ''}
                                <span>${p?.name || 'Produk Beku'} × ${i.qty}</span>
                            </span>
                            <b>${rupiah((p?.price || 0) * i.qty)}</b>
                        </div>
                    `;
                }).join('')}
            </div>

            <div class="summary-line" style="border-top: 1px dashed var(--border-line); padding-top: 8px;">
                <span>Kurir: ${o.courier || 'Instan Cold'}</span>
                <span>Ongkir: ${rupiah(o.shipping || 0)}</span>
            </div>

            <div class="summary-line total" style="margin-top: 6px; padding-top: 8px; border-top: 1px solid var(--border-line);">
                <span>Total Akhir</span>
                <b>${rupiah(o.total)}</b>
            </div>

            <div style="font-size: 12px; color: #64748b; margin-top: 12px; display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap;">
                <span>Tujuan: ${o.customer?.address || 'Alamat tertera'}</span>
                <div style="display: flex; align-items: center; gap: 8px; flex-wrap: wrap;">
                    ${isConfirmed ? `
                        <span style="font-size: 11.5px; color: #047857; font-weight: 700; display: inline-flex; align-items: center; gap: 4px; padding: 5px 12px; background: #e8f8f0; border-radius: 999px; border: 1px solid #a7f3d0;">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#047857" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                            <span>Diterima (${o.confirmedAt || 'Terkonfirmasi'})</span>
                        </span>
                        ${o.review ? `
                            <a href="rating.html?orderId=${o.id}" class="btn-review-status reviewed" title="Lihat rating yang telah Anda berikan">
                                <span style="color: #f59e0b; font-weight: 800;">★ ${o.review.rating}/5</span>
                                <span>Ulasan Saya</span>
                            </a>
                        ` : `
                            <a href="rating.html?orderId=${o.id}" class="btn-give-rating" title="Beri rating dan ulasan untuk pesanan ini">
                                <span style="color: #fbbf24; font-size: 13px;">★</span>
                                <span>Beri Rating</span>
                            </a>
                        `}
                    ` : `
                        <button type="button" class="btn-confirm-order" onclick="confirmOrderByCustomer('${o.id}')" title="Klik jika pesanan beku telah sampai dan diterima dengan baik">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                            <span>Konfirmasi Diterima</span>
                        </button>
                    `}
                    <a href="konfirmasi.html?orderId=${o.id}" class="btn-secondary" style="font-size: 12px; padding: 6px 14px; text-decoration: none; border-radius: var(--radius-pill); display: inline-flex; align-items: center; gap: 4px;">
                        <span>Lihat Struk</span>
                    </a>
                    <button type="button" class="btn-add-cart" onclick="reorderItems(${JSON.stringify(o.items).replace(/"/g, '&quot;')})">
                        Pesan Lagi ↻
                    </button>
                </div>
            </div>
        </article>
    `}).join('');
}

function reorderItems(items) {
    const cart = getCart();
    items.forEach(i => {
        const exist = cart.find(x => x.id === i.id);
        if (exist) exist.qty += i.qty;
        else cart.push({ id: i.id, qty: i.qty });
    });
    saveCart(cart);
    showToast('✓ Produk dari pesanan sebelumnya telah dimasukkan ke keranjang!');
    setTimeout(() => { window.location.href = 'keranjang.html'; }, 800);
}

document.addEventListener('DOMContentLoaded', () => {
    renderOrders();
});
