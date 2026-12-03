/* ==========================================================================
   Carolin Frozen Food - Global Shared Utilities & State (global.js)
   Product Catalog Data, Cart Storage, Toast Notifications & Shared Helpers
   ========================================================================== */
const DEFAULT_PRODUCTS = [
    {
        id: 1,
        name: 'Nugget Ayam Crispy Premium',
        category: 'Ayam',
        price: 32000,
        stock: 35,
        image: 'images/products/nugget-ayam.jpg',
        rating: '4.9',
        sold: '1.2k+',
        temp: '-18°C',
        desc: 'Nugget ayam olahan daging dada segar dengan balutan tepung roti renyah keemasan.'
    },
    {
        id: 2,
        name: 'Chicken Wings Barbeque',
        category: 'Ayam',
        price: 38000,
        stock: 20,
        image: 'images/products/chicken-wings.jpg',
        rating: '4.8',
        sold: '850+',
        temp: '-18°C',
        desc: 'Sayap ayam pilihan dimarinasi bumbu barbeque gurih manis spesial, siap goreng/panggang.'
    },
    {
        id: 3,
        name: 'Sosis Sapi Bratwurst Grill',
        category: 'Sosis',
        price: 30000,
        stock: 18,
        image: 'images/products/sosis-bratwurst.jpg',
        rating: '4.8',
        sold: '1.1k+',
        temp: '-18°C',
        desc: 'Sosis sapi tebal khas Jerman dengan rempah harum alami, kaya protein tanpa pengawet.'
    },
    {
        id: 4,
        name: 'Dumpling Ayam & Udang',
        category: 'Snack',
        price: 28000,
        stock: 8,
        image: 'images/products/dumpling-ayam-udang.jpg',
        rating: '4.9',
        sold: '980+',
        temp: '-18°C',
        desc: 'Kulit dumpling lembut kenyal berisi cincangan daging ayam dan udang juicy gurih.'
    },
    {
        id: 5,
        name: 'Siomay Dimsum Ayam Jamur',
        category: 'Snack',
        price: 29000,
        stock: 25,
        image: 'images/products/siomay-dimsum.jpg',
        rating: '4.8',
        sold: '890+',
        temp: '-18°C',
        desc: 'Siomay kukus lembut isi cincangan ayam dan jamur kuping, lengkap dengan chili oil gratis.'
    },
    {
        id: 6,
        name: 'Otak-Otak Ikan Tenggiri Asli',
        category: 'Seafood',
        price: 26000,
        stock: 14,
        image: 'images/products/otak-otak.jpg',
        rating: '4.9',
        sold: '610+',
        temp: '-18°C',
        desc: 'Olahan ikan tenggiri segar dengan aroma daun pisang khas tradisional Indonesia.'
    },
    {
        id: 7,
        name: 'Kentang Goreng Shoestring',
        category: 'Snack',
        price: 25000,
        stock: 5,
        image: 'images/products/kentang-goreng.jpg',
        rating: '4.9',
        sold: '2.4k+',
        temp: '-18°C',
        desc: 'Kentang impor potongan shoestring renyah luar biasa, favorit camilan santai keluarga.'
    }
];

const PRODUCTS_KEY = 'carolin_products';

function getProducts() {
    try {
        const stored = localStorage.getItem(PRODUCTS_KEY);
        if (stored) {
            const parsed = JSON.parse(stored);
            if (Array.isArray(parsed) && parsed.length > 0) return parsed;
        }
    } catch (e) {}
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(DEFAULT_PRODUCTS));
    return DEFAULT_PRODUCTS;
}

function saveProducts(productsList) {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(productsList));
    PRODUCTS = productsList;
}

let PRODUCTS = getProducts();

const CART_KEY = 'carolin_cart';
const ORDER_KEY = 'carolin_orders';
const PACKAGING_KEY = 'carolin_packaging';
const REVIEW_KEY = 'carolin_reviews';

const rupiah = n => 'Rp' + Number(n).toLocaleString('id-ID');

const getCart = () => {
    try {
        const raw = JSON.parse(localStorage.getItem(CART_KEY) || '[]');
        return raw.filter(i => PRODUCTS.some(p => p.id === i.id));
    } catch (e) {
        return [];
    }
};

const saveCart = cart => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartCount();
};

function updateCartCount() {
    const el = document.getElementById('cartCount');
    if (el) {
        const totalQty = getCart().reduce((sum, item) => sum + item.qty, 0);
        el.textContent = totalQty;
        el.style.display = totalQty > 0 ? 'inline-flex' : 'none';
    }
}

function toggleMenu() {
    const nav = document.getElementById('mainNav');
    if (nav) nav.classList.toggle('show');
}

function showToast(message) {
    const old = document.querySelector('.toast');
    if (old) old.remove();

    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = message;
    document.body.appendChild(el);

    setTimeout(() => {
        el.style.opacity = '0';
        el.style.transition = 'opacity 0.25s ease';
        setTimeout(() => el.remove(), 250);
    }, 2400);
}

/* ==========================================================================
   Product Card Component Generator (Artisan Gourmet Style)
   ========================================================================== */
function productCard(p) {
    const isOut = typeof p.stock === 'number' && p.stock <= 0;
    const isLow = typeof p.stock === 'number' && p.stock > 0 && p.stock <= 10;
    return `
        <article class="product-card" onclick="window.location.href='detail.html?id=${p.id}'" style="cursor: pointer;">
            <div class="product-visual">
                <span class="cold-tag">
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/></svg>
                    <span>${p.temp || '-18°C'}</span>
                </span>
                <span class="product-cat-tag">${p.category}</span>
                ${isOut ? `<span style="position: absolute; bottom: 8px; left: 8px; background: #dc2626; color: #fff; font-size: 10px; font-weight: 800; padding: 3px 8px; border-radius: var(--radius-pill); z-index: 2;">Stok Habis</span>` : ''}
                ${p.image 
                    ? `<img src="${p.image}" alt="${p.name}" class="product-img" loading="lazy">` 
                    : `<span>${p.emoji}</span>`
                }
            </div>

            <div class="product-info">
                <div style="font-size: 11.5px; color: #d97706; margin-bottom: 5px; font-weight: 800; display: flex; align-items: center; justify-content: space-between;">
                    <div style="display: flex; align-items: center; gap: 5px;">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="#d97706" stroke="none"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        <span>${p.rating}</span>
                        <span style="color: var(--text-muted); font-weight: 600;">(${p.sold} terjual)</span>
                    </div>
                    ${isLow ? `<span style="color: #ea580c; font-size: 10.5px; font-weight: 700;">Sisa ${p.stock}</span>` : ''}
                </div>
                <h3>${p.name}</h3>
                <p>${p.desc}</p>
            </div>

            <div class="product-bottom" onclick="event.stopPropagation()">
                <span class="product-price">${rupiah(p.price)}</span>
                <button type="button" class="btn-add-cart" ${isOut ? 'disabled style="opacity: 0.55; cursor: not-allowed; background: #94a3b8;"' : `onclick="event.stopPropagation(); addToCart(${p.id})"`}>
                    ${isOut ? '' : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>'}
                    <span>${isOut ? 'Habis' : 'Keranjang'}</span>
                </button>
            </div>
        </article>
    `;
}


/* Shared Cart Add & Total Calculations */

function addToCart(id) {
    const product = PRODUCTS.find(x => x.id === id);
    if (product && typeof product.stock === 'number' && product.stock <= 0) {
        showToast(`⚠️ Maaf, stok <strong>${product.name}</strong> sedang habis.`);
        return;
    }

    const cart = getCart();
    const item = cart.find(x => x.id === id);

    if (item) {
        if (product && typeof product.stock === 'number' && item.qty >= product.stock) {
            showToast(`⚠️ Jumlah pesanan melebihi stok yang tersedia (${product.stock} pack).`);
            return;
        }
        item.qty++;
    } else {
        cart.push({ id: id, qty: 1 });
    }

    saveCart(cart);
    showToast(`✓ <strong>${product?.name}</strong> ditambahkan ke keranjang beku!`);
}

function cartTotals() {
    const cart = getCart();
    const subtotal = cart.reduce((s, i) => {
        const p = PRODUCTS.find(x => x.id === i.id);
        return s + (p ? p.price : 0) * i.qty;
    }, 0);

    const isSubzeroPack = localStorage.getItem(PACKAGING_KEY) === 'subzero';
    const packagingCost = isSubzeroPack ? 5000 : 0;

    return {
        subtotal: subtotal,
        packaging: packagingCost,
        total: subtotal + packagingCost
    };
}


/* ==========================================================================
   Customer Order Confirmation Handler
   ========================================================================== */
function confirmOrderByCustomer(orderId) {
    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) return;

    const nowStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' +
                   new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

    orders[idx].confirmedByCustomer = true;
    orders[idx].confirmedAt = nowStr;
    orders[idx].status = 'Selesai (Diterima & Dikonfirmasi Pelanggan)';

    localStorage.setItem(ORDER_KEY, JSON.stringify(orders));

    try {
        const last = JSON.parse(sessionStorage.getItem('carolin_last_order'));
        if (last && last.id === orderId) {
            last.confirmedByCustomer = true;
            last.confirmedAt = nowStr;
            last.status = orders[idx].status;
            sessionStorage.setItem('carolin_last_order', JSON.stringify(last));
        }
    } catch (e) {}

    showToast('✓ Terima kasih! Pesanan #' + orderId + ' telah Anda konfirmasi diterima.');
    if (typeof renderOrders === 'function') renderOrders();
    if (typeof renderConfirmationPage === 'function') renderConfirmationPage();
    if (typeof renderRatingPage === 'function') {
        renderRatingPage();
    }
}


/* Shared Demo Sample Orders Loader */

function loadSampleDemoOrders(silent = false) {
    const sampleOrders = [
        {
            id: 'CF-188410',
            date: '28 Nov 2026',
            time: '14:20 WIB',
            items: [
                { id: 1, name: 'Nugget Ayam Crispy Premium', price: 32000, qty: 2 },
                { id: 3, name: 'Sosis Sapi Bratwurst Grill', price: 30000, qty: 1 }
            ],
            subtotal: 94000,
            packaging: 4000,
            shipping: 12000,
            discount: 0,
            courier: 'Instan Beku 1–2 Jam (Grab/Gojek Cold)',
            total: 110000,
            customer: {
                name: 'Miftahul Fahmi',
                phone: '085179960911',
                address: 'Jl. Soekarno Hatta No. 45',
                district: 'Lowokwaru',
                city: 'Kota Malang',
                postal: '65141'
            },
            status: 'Diproses di Cold Hub (-18°C)',
            confirmedByCustomer: false,
            confirmedAt: null
        },
        {
            id: 'CF-592817',
            date: '28 Nov 2026',
            time: '11:15 WIB',
            items: [
                { id: 4, name: 'Dumpling Ayam & Udang', price: 28000, qty: 2 },
                { id: 5, name: 'Siomay Dimsum Ayam Jamur', price: 29000, qty: 2 }
            ],
            subtotal: 114000,
            packaging: 4000,
            shipping: 15000,
            discount: 25000,
            courier: 'Sameday Dingin (Paxel Cold 4–6 Jam)',
            total: 108000,
            customer: {
                name: 'Dewi Rahmawati',
                phone: '081234567890',
                address: 'Jl. Ijen Boulevard No. 12',
                district: 'Klojen',
                city: 'Kota Malang',
                postal: '65115'
            },
            status: 'Selesai (Diterima & Dikonfirmasi Pelanggan)',
            confirmedByCustomer: true,
            confirmedAt: '28 Nov 2026, 13:40 WIB'
        }
    ];

    let current = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
    sampleOrders.forEach(sample => {
        if (!current.some(o => o.id === sample.id)) {
            current.unshift(sample);
        }
    });

    localStorage.setItem(ORDER_KEY, JSON.stringify(current));
    if (!silent) {
        showToast('✓ Berhasil memuat 2 pesanan contoh untuk demonstrasi!');
    }
    if (typeof renderAdminStats === 'function') renderAdminStats();
    if (typeof renderAdminOrders === 'function') renderAdminOrders();
}

function ensureDemoOrdersLoaded() {
    try {
        const raw = localStorage.getItem(ORDER_KEY);
        if (!raw || JSON.parse(raw).length === 0) {
            loadSampleDemoOrders(true);
        }
    } catch (e) {}
}


/* Global DOM Initialization */
document.addEventListener('DOMContentLoaded', () => {
    ensureDemoOrdersLoaded();
    updateCartCount();
});
