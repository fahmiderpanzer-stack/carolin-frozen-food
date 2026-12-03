/* ==========================================================================
   Homepage Script (index.html)
   ========================================================================== */
/* ==========================================================================
   Featured Products on Homepage
   ========================================================================== */
function renderFeatured() {
    const el = document.getElementById('featuredProducts');
    if (el) {
        el.innerHTML = PRODUCTS.slice(0, 4).map(productCard).join('');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    renderFeatured();
});
