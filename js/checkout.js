/* ==========================================================================
   Checkout Page Script (checkout.html)
   Courier Selection, Payment Methods, Voucher Code, QRIS Timer & Order Submit
   ========================================================================== */
/* ==========================================================================
   Checkout Page Handling & Courier Calculations
   ========================================================================== */
let selectedShippingCost = 20000;
let selectedCourierName = 'Instan Beku 1-2 Jam (Grab/Gojek Cold)';
let activeVoucherCode = '';
let voucherDiscount = 0;

function selectCourier(price, name, el) {
    selectedShippingCost = price;
    selectedCourierName = name;
    document.querySelectorAll('.courier-option').forEach(c => c.classList.remove('selected'));
    if (el) el.classList.add('selected');
    renderCheckoutSummary();
}

function selectPayment(panelKey, name, el) {
    document.querySelectorAll('.payment-card-opt').forEach(p => p.classList.remove('selected'));
    if (el) el.classList.add('selected');

    const input = document.getElementById('selectedPaymentMethod');
    if (input) input.value = name;

    // Toggle panels
    document.querySelectorAll('.payment-detail-panel').forEach(panel => panel.classList.remove('active'));
    if (panelKey === 'qris') {
        document.getElementById('panelQris')?.classList.add('active');
    } else if (panelKey === 'va') {
        document.getElementById('panelVa')?.classList.add('active');
    } else if (panelKey === 'cod') {
        document.getElementById('panelCod')?.classList.add('active');
    }
}

function applyVoucherCode() {
    const input = document.getElementById('voucherCodeInput');
    const msg = document.getElementById('voucherMessage');
    if (!input || !msg) return;

    const code = input.value.trim().toUpperCase();
    if (code === 'CAROLINBEKU') {
        activeVoucherCode = 'CAROLINBEKU';
        voucherDiscount = 15000;
        msg.innerHTML = '<span style="color: #059669; font-weight: 700;">✓ Kupon CAROLINBEKU aktif! Hemat Rp15.000</span>';
        showToast('✓ Kupon CAROLINBEKU berhasil digunakan!');
    } else if (code === 'MEMBERBARU') {
        activeVoucherCode = 'MEMBERBARU';
        voucherDiscount = 25000;
        msg.innerHTML = '<span style="color: #059669; font-weight: 700;">✓ Kupon MEMBERBARU aktif! Hemat Rp25.000</span>';
        showToast('✓ Kupon MEMBERBARU berhasil digunakan!');
    } else if (!code) {
        activeVoucherCode = '';
        voucherDiscount = 0;
        msg.innerHTML = '<span style="color: #ef4444;">Masukkan kode voucher.</span>';
    } else {
        activeVoucherCode = '';
        voucherDiscount = 0;
        msg.innerHTML = '<span style="color: #ef4444;">Kode kupon tidak valid. Coba: CAROLINBEKU atau MEMBERBARU</span>';
    }
    renderCheckoutSummary();
}

function renderCheckoutSummary() {
    const el = document.getElementById('checkoutSummary');
    if (!el) return;

    const cart = getCart();
    if (!cart.length) {
        el.innerHTML = `
            <div class="empty-state-box" style="padding: 24px;">
                <div style="margin-bottom: 8px; color: #94a3b8;">
                    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
                </div>
                <p style="font-size: 13px; color: #64748b; margin-bottom: 12px;">Keranjang Anda masih kosong.</p>
                <a class="btn-primary" href="menu.html" style="font-size: 12px; padding: 8px 16px;">Pilih Produk Dahulu</a>
            </div>
        `;
        const submitBtn = document.getElementById('btnSubmitOrder');
        if (submitBtn) submitBtn.disabled = true;
        return;
    }

    const t = cartTotals();
    const finalTotal = Math.max(0, t.total + selectedShippingCost - voucherDiscount);

    // Update submit button text with dynamic total
    const btnText = document.getElementById('btnSubmitText');
    if (btnText) {
        btnText.textContent = `Bayar & Konfirmasi Sekarang (${rupiah(finalTotal)}) →`;
    }

    el.innerHTML = `
        <div style="font-size: 13px; margin-bottom: 14px; max-height: 220px; overflow-y: auto; padding-right: 4px;">
            ${cart.map(i => {
                const p = PRODUCTS.find(x => x.id === i.id);
                return `
                    <div class="summary-line" style="margin-bottom: 8px;">
                        <span style="display: inline-flex; align-items: center; gap: 8px;">
                            ${p?.image ? `<img src="${p.image}" alt="" style="width: 26px; height: 26px; border-radius: 6px; object-fit: cover;">` : ''}
                            <span>${p?.name || 'Produk'} × ${i.qty}</span>
                        </span>
                        <b>${rupiah((p?.price || 0) * i.qty)}</b>
                    </div>
                `;
            }).join('')}
        </div>

        <div style="border-top: 1px solid var(--border-line); padding-top: 12px; margin-top: 12px;">
            <div class="summary-line">
                <span>Subtotal Produk</span>
                <b>${rupiah(t.subtotal)}</b>
            </div>
            <div class="summary-line">
                <span>Kemasan Dingin</span>
                <b>${t.packaging ? rupiah(t.packaging) : '<span style="color: #059669;">Gratis (Ice Gel)</span>'}</b>
            </div>
            <div class="summary-line">
                <span>Ongkir (${selectedCourierName.split(' ')[0]})</span>
                <b>${rupiah(selectedShippingCost)}</b>
            </div>
            ${voucherDiscount > 0 ? `
            <div class="summary-line" style="color: #059669;">
                <span>Diskon Kupon (${activeVoucherCode})</span>
                <b>-${rupiah(voucherDiscount)}</b>
            </div>` : ''}
            <div class="summary-line total">
                <span>Total Pembayaran</span>
                <b>${rupiah(finalTotal)}</b>
            </div>
        </div>
    `;
}

function setupCheckout() {
    const form = document.getElementById('checkoutForm');
    if (!form) return;

    form.addEventListener('submit', e => {
        e.preventDefault();
        const cart = getCart();

        if (!cart.length) {
            showToast('Keranjang belanja kosong! Silakan pilih produk terlebih dahulu.');
            return;
        }

        const data = Object.fromEntries(new FormData(form).entries());
        const t = cartTotals();
        const finalTotal = Math.max(0, t.total + selectedShippingCost - voucherDiscount);
        const orderId = 'CF-' + Math.floor(100000 + Math.random() * 900000);

        const newOrder = {
            id: orderId,
            date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }),
            time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB',
            items: cart,
            subtotal: t.subtotal,
            packaging: t.packaging,
            shipping: selectedShippingCost,
            discount: voucherDiscount,
            courier: selectedCourierName,
            total: finalTotal,
            customer: data,
            status: 'Diproses (Sedang Dikemas Beku -18°C)',
            confirmedByCustomer: false,
            confirmedAt: null
        };

        const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
        orders.unshift(newOrder);

        // Deduct stock for ordered items
        const currentProducts = getProducts();
        cart.forEach(item => {
            const targetP = currentProducts.find(p => p.id === item.id);
            if (targetP && typeof targetP.stock === 'number') {
                targetP.stock = Math.max(0, targetP.stock - (item.qty || 1));
            }
        });
        saveProducts(currentProducts);

        localStorage.setItem(ORDER_KEY, JSON.stringify(orders));
        sessionStorage.setItem('carolin_last_order', JSON.stringify(newOrder));
        saveCart([]);

        // Redirect directly to dedicated confirmation & official receipt page
        window.location.href = `konfirmasi.html?orderId=${orderId}`;
    });
}

/* Additional Checkout Interactive Helpers */
function autofillDemoCustomer() {
    document.getElementById('custName').value = 'Nadia Safitri';
    document.getElementById('custPhone').value = '081298765432';
    document.getElementById('custPostal').value = '65119';
    document.getElementById('custAddress').value = 'Jl. Besar Ijen No. 45, Oro-oro Dowo, Kec. Klojen, Kota Malang, Jawa Timur';
    document.getElementById('custNote').value = 'Segera masukkan freezer atau titip satpam jika belum di rumah';
    showToast('✓ Data penerima contoh Malang berhasil diisi otomatis!');
}

function switchVaBank(bank, vaNumber, btn) {
    document.getElementById('vaBankName').textContent = bank;
    document.getElementById('vaNumberDisplay').textContent = vaNumber;
    document.querySelectorAll('#panelVa .tab-pill').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
}

function copyVaNumber() {
    const num = document.getElementById('vaNumberDisplay').textContent;
    navigator.clipboard.writeText(num.replace(/\s/g, ''));
    showToast('✓ Nomor Virtual Account berhasil disalin ke clipboard!');
}

// Live Countdown Timer for QRIS
let qrisMinutes = 14;
let qrisSeconds = 59;
setInterval(() => {
    const timerEl = document.getElementById('qrisTimer');
    if (!timerEl) return;
    if (qrisSeconds > 0) {
        qrisSeconds--;
    } else if (qrisMinutes > 0) {
        qrisMinutes--;
        qrisSeconds = 59;
    }
    timerEl.textContent = `${qrisMinutes}:${qrisSeconds < 10 ? '0' : ''}${qrisSeconds}`;
}, 1000);

document.addEventListener('DOMContentLoaded', () => {
    renderCheckoutSummary();
    setupCheckout();
});
