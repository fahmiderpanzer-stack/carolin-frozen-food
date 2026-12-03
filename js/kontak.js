/* ==========================================================================
   Contact & Customer Service Page Script (kontak.html)
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('contactForm');
    if (form) {
        form.addEventListener('submit', (event) => {
            event.preventDefault();
            showToast('✓ Pesan Anda telah terkirim ke Customer Care Carolin!');
            form.reset();
        });
    }
});
