/* ==========================================================================
   Catalog Menu Page Script (menu.html)
   ========================================================================== */
/* ==========================================================================
   Catalog Page Rendering & Filtering
   ========================================================================== */
let currentCategory = 'Semua';

function filterByCategory(cat, btn) {
    currentCategory = cat;
    document.querySelectorAll('.tab-pill').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    renderMenu();
}

function renderMenu() {
    const el = document.getElementById('allProducts');
    if (!el) return;

    const term = (document.getElementById('searchProduct')?.value || '').toLowerCase();
    const sortVal = document.getElementById('sortFilter')?.value || 'default';

    let list = PRODUCTS.filter(p => {
        const matchCategory = currentCategory === 'Semua' || p.category === currentCategory;
        const matchSearch = p.name.toLowerCase().includes(term) || p.desc.toLowerCase().includes(term);
        return matchCategory && matchSearch;
    });

    if (sortVal === 'price-low') {
        list.sort((a, b) => a.price - b.price);
    } else if (sortVal === 'price-high') {
        list.sort((a, b) => b.price - a.price);
    }

    if (!list.length) {
        el.innerHTML = `
            <div class="empty-state-box" style="grid-column: 1 / -1;">
                <div class="empty-state-icon">
                    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                </div>
                <h3>Produk tidak ditemukan</h3>
                <p>Coba gunakan kata kunci lain atau pilih kategori Semua.</p>
                <button class="btn-primary" onclick="filterByCategory('Semua', document.querySelector('.tab-pill'))">Lihat Semua Produk</button>
            </div>
        `;
    } else {
        el.innerHTML = list.map(productCard).join('');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const badge = document.getElementById('menuCountBadge');
    if (badge) badge.textContent = PRODUCTS.length;
    renderMenu();
});
