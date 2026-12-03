/* ==========================================================================
   Customer Login & Registration Page Script (login.html)
   ========================================================================== */
// Toggle password show/hide with animated eye icon
function togglePasswordVisibility() {
    const input = document.getElementById('passwordInput');
    const eyeIcon = document.getElementById('eyeIcon');
    if (input.type === 'password') {
        input.type = 'text';
        eyeIcon.innerHTML = `
            <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"></path>
            <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"></path>
            <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"></path>
            <line x1="2" x2="22" y1="2" y2="22"></line>
        `;
    } else {
        input.type = 'password';
        eyeIcon.innerHTML = `
            <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
            <circle cx="12" cy="12" r="3"></circle>
        `;
    }
}

// Live input validation indicator
function validateIdentifier(input) {
    const check = document.getElementById('identifierCheck');
    const val = input.value.trim();
    const isEmail = val.includes('@') && val.includes('.');
    const isPhone = /^(08|\+?62)\d{8,12}$/.test(val.replace(/\s|-/g, ''));
    if (isEmail || isPhone) {
        check.classList.add('visible');
    } else {
        check.classList.remove('visible');
    }
}

// Toast notifications
function showLoginToast(message) {
    const toast = document.getElementById('loginToast');
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3200);
}

// Social Login Handlers with realistic tactile loading
function handleSocialLogin(provider) {
    const btn = provider === 'Google' ? document.getElementById('btnGoogle') : document.getElementById('btnWhatsapp');
    btn.style.opacity = '0.7';
    btn.style.pointerEvents = 'none';
    showLoginToast('Menghubungkan ke layanan ' + provider + '...');
    setTimeout(() => {
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
        showLoginToast('Otorisasi ' + provider + ' berhasil! Mengalihkan...');
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }, 1200);
}

// Form Submit with micro-loading state
function handleExactLogin(e) {
    e.preventDefault();
    const btn = document.getElementById('btnSubmit');
    const identifier = document.getElementById('identifierInput').value;
    
    btn.classList.add('loading');
    btn.disabled = true;

    setTimeout(() => {
        btn.classList.remove('loading');
        btn.disabled = false;
        showLoginToast('Berhasil masuk! Selamat datang, ' + identifier);
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }, 1000);
}

// Modal Management
function openModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.add('active');
}

function closeModal(modalId) {
    const m = document.getElementById(modalId);
    if (m) m.classList.remove('active');
}

function closeModalOnBackdrop(e, modalId) {
    if (e.target.id === modalId) {
        closeModal(modalId);
    }
}

function openForgotModal() { openModal('forgotModal'); }
function openSupportModal() { openModal('supportModal'); }
function openRegisterModal() { openModal('registerModal'); }

function sendOtp(method) {
    closeModal('forgotModal');
    showLoginToast('Kode OTP telah dikirimkan via ' + method + '. Silakan periksa pesan Anda!');
}

function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('regName').value;
    closeModal('registerModal');
    showLoginToast('Pendaftaran berhasil! Selamat datang, ' + name + '. Voucher Rp25.000 telah masuk ke akun Anda.');
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// Keyboard accessibility: Escape to close modals
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        closeModal('forgotModal');
        closeModal('supportModal');
        closeModal('registerModal');
    }
});
