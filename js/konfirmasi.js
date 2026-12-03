/* ==========================================================================
   Order Confirmation & Official Receipt Page Script (konfirmasi.html)
   ========================================================================== */
/* ==========================================================================
   Order Confirmation & Official Receipt Page (konfirmasi.html)
   ========================================================================== */
function renderConfirmationPage() {
    const el = document.getElementById('confirmationContent');
    if (!el) return;

    const urlParams = new URLSearchParams(window.location.search);
    const orderId = urlParams.get('orderId');

    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
    let order = orders.find(o => o.id === orderId);

    if (!order) {
        try {
            order = JSON.parse(sessionStorage.getItem('carolin_last_order'));
        } catch (e) {}
    }

    if (!order && orders.length > 0) {
        order = orders[0];
    }

    if (!order) {
        el.innerHTML = `
            <div class="empty-state-box">
                <div class="empty-state-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
                </div>
                <h3>Tidak Ada Data Konfirmasi Pesanan</h3>
                <p>Belum ada transaksi aktif untuk ditampilkan struknya saat ini.</p>
                <a class="btn-primary" href="menu.html">Lihat Menu Produk Beku →</a>
            </div>
        `;
        return;
    }

    const customer = order.customer || {};
    const items = order.items || [];
    const isConfirmed = !!order.confirmedByCustomer;

    el.innerHTML = `
        <div class="confirmation-container">
            <!-- Success Status Header (Hidden in Print) -->
            <div class="confirmation-success-hero no-print">
                <div class="success-check-badge">✓</div>
                <h2 class="success-title">${isConfirmed ? 'Pesanan Selesai & Diterima!' : 'Pesanan Berhasil Dikonfirmasi!'}</h2>
                <p class="success-subtitle">
                    Terima kasih telah berbelanja di <strong>Carolin Frozen Food Malang</strong>.<br>
                    Nomor Pesanan: <span class="order-id-badge">#${order.id}</span>
                </p>
                
                <!-- Cold Chain Delivery Process Tracker -->
                <div class="cold-tracker-card">
                    <div class="cold-tracker-header">
                        <span class="cold-tracker-dot" style="background: ${isConfirmed ? '#059669' : 'var(--brand-blue)'};"></span>
                        <strong style="color: var(--brand-blue); font-size: 13px;">Status Rantai Dingin Sub-Zero Malang</strong>
                        <span class="cold-tag" style="position: static; margin-left: auto;">${isConfirmed ? 'Selesai Terverifikasi' : 'Suhu -18°C Termonitor'}</span>
                    </div>
                    <div class="tracker-steps">
                        <div class="tracker-step done">
                            <div class="tracker-icon">1</div>
                            <span class="tracker-label">Pesanan Masuk</span>
                        </div>
                        <div class="tracker-line ${isConfirmed ? 'done' : 'done'}"></div>
                        <div class="tracker-step ${isConfirmed ? 'done' : 'current'}">
                            <div class="tracker-icon">2</div>
                            <span class="tracker-label">Packing Beku</span>
                        </div>
                        <div class="tracker-line ${isConfirmed ? 'done' : ''}"></div>
                        <div class="tracker-step ${isConfirmed ? 'done' : ''}">
                            <div class="tracker-icon">3</div>
                            <span class="tracker-label">Kurir Antar</span>
                        </div>
                        <div class="tracker-line ${isConfirmed ? 'done' : ''}"></div>
                        <div class="tracker-step ${isConfirmed ? 'done' : ''}">
                            <div class="tracker-icon">4</div>
                            <span class="tracker-label">Tiba di Rumah</span>
                        </div>
                    </div>
                    <p style="font-size: 11.5px; color: #64748b; margin-top: 10px; margin-bottom: 0;">
                        ${isConfirmed 
                            ? 'Pesanan telah diterima oleh pelanggan dengan kondisi suhu beku aman. Terima kasih atas kepercayaan Anda.' 
                            : 'Paket Anda dikirim dari Central Cold Hub Malang (Lowokwaru) menggunakan kemasan berinsulasi dan pendingin khusus untuk menjaga kualitas nutrisi.'}
                    </p>
                </div>

                <!-- Customer Confirmation Card Feature -->
                ${isConfirmed ? `
                    <div class="customer-confirm-card verified">
                        <div style="display: flex; align-items: center; gap: 12px;">
                            <div style="width: 36px; height: 36px; border-radius: 50%; background: #e8f8f0; color: #059669; display: flex; align-items: center; justify-content: center; font-weight: 800; font-size: 18px; flex-shrink: 0;">✓</div>
                            <div>
                                <strong style="display: block; font-size: 13.5px; color: #047857; margin-bottom: 2px;">Pesanan Telah Dikonfirmasi Diterima oleh Anda</strong>
                                <div style="font-size: 12px; color: #64748b;">Dikonfirmasi pada: <strong>${order.confirmedAt}</strong> • Garansi Kualitas -18°C Terpenuhi</div>
                            </div>
                        </div>
                    </div>

                    <!-- Customer Rating Invitation Banner -->
                    <div class="rating-invite-banner ${order.review ? 'reviewed' : ''}">
                        <div class="rating-invite-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="#f59e0b" stroke="#d97706" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </div>
                        <div class="rating-invite-info">
                            <strong>${order.review ? 'Terima Kasih! Ulasan Anda Telah Terbit' : 'Bagaimana Kondisi Makanan Beku Anda?'}</strong>
                            <p>${order.review 
                                ? `Anda telah memberikan nilai ${order.review.rating}/5 untuk pesanan ini.` 
                                : 'Beri penilaian dan ulasan untuk mutu suhu dingin, kemasan, dan rasa produk yang Anda terima.'}
                            </p>
                        </div>
                        <a href="rating.html?orderId=${order.id}" class="${order.review ? 'btn-review-status reviewed' : 'btn-give-rating'}" style="text-decoration:none; padding:10px 18px; font-size:13px; white-space:nowrap;">
                            ${order.review ? 'Lihat / Ubah Ulasan →' : 'Beri Rating & Ulasan'}
                        </a>
                    </div>
                ` : `
                    <div class="customer-confirm-card" id="customerConfirmBox">
                        <span class="confirm-badge">Konfirmasi Penerimaan Pelanggan</span>
                        <h3>Sudah Menerima Makanan Beku Ini?</h3>
                        <p>Jika pesanan makanan beku telah Anda terima dari kurir dalam kondisi beku baik dan kemasan tersegel rapi, silakan tekan tombol di bawah ini untuk mengonfirmasi penerimaan:</p>
                        <button type="button" class="btn-confirm-order" style="padding: 10px 22px; font-size: 13px;" onclick="confirmOrderByCustomer('${order.id}')">
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                            <span>Saya Sudah Menerima Pesanan Ini (Konfirmasi Selesai)</span>
                        </button>
                    </div>
                `}
            </div>

            <!-- Official Printable Receipt Card -->
            <div class="receipt-card" id="printableReceipt">
                <div class="receipt-header">
                    <div>
                        <img src="images/carolin-logo.png" alt="Carolin Frozen Food" style="height: 34px; margin-bottom: 4px;">
                        <div style="font-size: 11px; color: #64748b;">Pusat Makanan Beku Higienis Rantai Dingin • Malang Raya</div>
                    </div>
                    <div style="text-align: right;">
                        <span class="receipt-title">STRUK PEMBAYARAN RESMI</span>
                        <div style="font-size: 13px; font-weight: 800; color: var(--brand-blue);">#${order.id}</div>
                        <div style="font-size: 11px; color: #64748b;">${order.date || ''} • ${order.time || ''}</div>
                    </div>
                </div>

                <div class="receipt-grid">
                    <div class="receipt-col">
                        <span class="receipt-label">Diterbitkan Untuk:</span>
                        <strong style="display: block; font-size: 13px; color: #0f172a;">${customer.name || 'Pelanggan'}</strong>
                        <div style="font-size: 12px; color: #475569;">${customer.phone || '-'}</div>
                        <div style="font-size: 12px; color: #64748b; margin-top: 2px;">${customer.address || '-'}</div>
                    </div>
                    <div class="receipt-col">
                        <span class="receipt-label">Pengiriman & Pembayaran:</span>
                        <div style="font-size: 12px; color: #475569; line-height: 1.6;">
                            Kurir: <strong>${order.courier || 'Instan Cold'}</strong><br>
                            Metode: <strong>${customer.paymentMethod || 'QRIS Instan'}</strong><br>
                            Status: <span style="color: ${isConfirmed ? '#047857' : '#059669'}; font-weight: 700;">${isConfirmed ? 'Selesai (Dikonfirmasi Pelanggan)' : 'Lunas (Terkonfirmasi)'}</span>
                        </div>
                    </div>
                </div>

                <!-- Products Table -->
                <div class="receipt-table-wrap">
                    <table class="receipt-table">
                        <thead>
                            <tr>
                                <th>Produk Beku</th>
                                <th style="text-align: center;">Qty</th>
                                <th style="text-align: right;">Harga</th>
                                <th style="text-align: right;">Subtotal</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${items.map(i => {
                                const p = PRODUCTS.find(x => x.id === i.id);
                                return `
                                    <tr>
                                        <td>
                                            <div style="display: flex; align-items: center; gap: 10px;">
                                                ${p?.image ? `<img src="${p.image}" alt="" style="width: 36px; height: 36px; border-radius: 8px; object-fit: cover;">` : `<span style="font-size: 12px; font-weight:700;">•</span>`}
                                                <div>
                                                    <strong style="display: block; font-size: 13px; color: #0f172a;">${p?.name || 'Produk Beku'}</strong>
                                                    <small style="color: var(--brand-blue); font-size: 10.5px;">${p?.temp || '-18°C'} • ${p?.category || 'Frozen'}</small>
                                                </div>
                                            </div>
                                        </td>
                                        <td style="text-align: center; font-weight: 600;">${i.qty}</td>
                                        <td style="text-align: right; color: #64748b;">${rupiah(p?.price || 0)}</td>
                                        <td style="text-align: right; font-weight: 700; color: #0f172a;">${rupiah((p?.price || 0) * i.qty)}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>
                </div>

                <!-- Calculation Summary -->
                <div class="receipt-summary-block">
                    <div class="receipt-sum-line">
                        <span>Subtotal Produk</span>
                        <b>${rupiah(order.subtotal || 0)}</b>
                    </div>
                    <div class="receipt-sum-line">
                        <span>Kemasan Rantai Dingin</span>
                        <b>${order.packaging ? rupiah(order.packaging) : '<span style="color: #059669;">Gratis (Ice Gel Pack)</span>'}</b>
                    </div>
                    <div class="receipt-sum-line">
                        <span>Ongkos Kirim (${(order.courier || '').split(' ')[0]})</span>
                        <b>${rupiah(order.shipping || 0)}</b>
                    </div>
                    ${order.discount ? `
                    <div class="receipt-sum-line" style="color: #059669;">
                        <span>Diskon Kupon</span>
                        <b>-${rupiah(order.discount)}</b>
                    </div>` : ''}
                    <div class="receipt-sum-line total">
                        <span>Total Pembayaran (LUNAS)</span>
                        <b>${rupiah(order.total || 0)}</b>
                    </div>
                </div>

                <div class="receipt-footer-note">
                    <p>Struk sah diterbitkan secara otomatis oleh sistem Carolin Frozen Food. Simpan struk ini untuk keperluan jaminan rantai dingin.</p>
                </div>
            </div>

            <!-- Action Controls (Hidden on Print) -->
            <div class="confirmation-actions no-print">
                <button type="button" class="btn-primary" onclick="window.print()" style="padding: 14px 28px; font-size: 13.5px;">
                    <span>Cetak / Unduh Struk (PDF)</span>
                </button>
                ${isConfirmed ? `
                    <a href="rating.html?orderId=${order.id}" class="btn-give-rating" style="padding: 14px 24px; font-size: 13.5px; text-decoration: none;">
                        <span>${order.review ? 'Lihat / Ubah Ulasan' : 'Beri Rating & Ulasan'}</span>
                    </a>
                ` : ''}
                <a href="riwayat.html" class="btn-secondary" style="padding: 14px 24px; font-size: 13.5px; text-decoration: none;">
                    <span>Lihat di Riwayat Pesanan →</span>
                </a>
                <a href="menu.html" class="btn-browse-more">
                    <span>Belanja Produk Lain</span>
                </a>
            </div>
        </div>
    `;
}

document.addEventListener('DOMContentLoaded', () => {
    renderConfirmationPage();
});
