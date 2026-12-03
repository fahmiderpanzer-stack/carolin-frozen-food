/* ==========================================================================
   Customer Rating & Review Page Script (rating.html)
   ========================================================================== */
/* ==========================================================================
   Customer Rating & Review System (rating.html)
   ========================================================================== */
let currentRatingState = {
    orderId: '',
    rating: 5,
    aspects: {
        cold: 5,
        courier: 5,
        package: 5
    },
    tags: [],
    comment: '',
    photo: ''
};

const RATING_MOODS = {
    1: '1 dari 5 Bintang — Sangat Kecewa (Kualitas produk bermasalah)',
    2: '2 dari 5 Bintang — Kurang Puas (Perlu peningkatan mutu atau layanan)',
    3: '3 dari 5 Bintang — Cukup Baik (Standar produk terpenuhi)',
    4: '4 dari 5 Bintang — Puas (Makanan beku segar, lezat, dan dingin terjaga)',
    5: '5 dari 5 Bintang — Sangat Puas (Rantai dingin -18°C prima dan rasa istimewa)'
};

const QUICK_RATING_TAGS = [
    'Beku Keras Sempurna',
    'Daging Segar & Berkualitas',
    'Pengiriman Cepat & Tepat Waktu',
    'Kemasan Tebal & Rapi',
    'Rasa Sangat Lezat',
    'Higienis & Terjamin Halal',
    'Ice Gel Dingin Maksimal',
    'Kurir Ramah & Sigap',
    'Pasti Pesan Ulang'
];

function getAllReviews() {
    try {
        return JSON.parse(localStorage.getItem(REVIEW_KEY) || '[]');
    } catch (e) {
        return [];
    }
}

function saveAllReviews(reviews) {
    localStorage.setItem(REVIEW_KEY, JSON.stringify(reviews));
}

function renderRatingPage() {
    const el = document.getElementById('ratingPageContent');
    if (!el) return;

    ensureDemoOrdersLoaded();

    const urlParams = new URLSearchParams(window.location.search);
    let orderId = urlParams.get('orderId');

    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');

    let targetOrder = null;
    if (orderId) {
        targetOrder = orders.find(o => o.id === orderId);
    }

    if (!targetOrder) {
        // Find latest completed order
        targetOrder = orders.find(o => o.confirmedByCustomer || (o.status && o.status.includes('Selesai')));
        if (!targetOrder && orders.length > 0) {
            targetOrder = orders[0];
        }
    }

    // If still no orders found
    if (!targetOrder) {
        el.innerHTML = `
            <div class="rating-container">
                <div class="empty-state-box">
                    <div class="empty-state-icon">
                        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                    </div>
                    <h3>Belum Ada Pesanan yang Selesai Dikirim</h3>
                    <p>Halaman ini diperuntukkan bagi pelanggan untuk memberikan rating dan ulasan atas pesanan makanan beku yang telah selesai diterima.</p>
                    <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin-top: 14px;">
                        <a class="btn-primary" href="menu.html">Jelajahi Menu Produk Beku →</a>
                        <a class="btn-secondary" href="riwayat.html">Cek Riwayat Pesanan</a>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    const isConfirmed = !!targetOrder.confirmedByCustomer || (targetOrder.status && targetOrder.status.includes('Selesai'));

    // If order exists but has NOT been completed / delivered yet
    if (!isConfirmed) {
        el.innerHTML = `
            <div class="rating-container">
                <div class="rating-order-header">
                    <div class="rating-order-info">
                        <div class="rating-order-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        </div>
                        <div class="rating-order-meta">
                            <h2>Pesanan #${targetOrder.id} Masih Diproses</h2>
                            <p>${targetOrder.date} • ${targetOrder.courier || 'Kurir Instan Cold'}</p>
                        </div>
                    </div>
                    <span class="order-badge-status">${(targetOrder.status || 'Sedang Dikirim').replace('❄️ ', '')}</span>
                </div>

                <div class="rating-card" style="text-align: center; padding: 40px 24px;">
                    <div style="margin-bottom: 16px; display: inline-flex; align-items: center; justify-content: center; width: 64px; height: 64px; border-radius: 16px; background: var(--bg-subtle); border: 1px solid var(--border-line); color: var(--brand-primary);">
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="16.5" y1="9.4" x2="7.5" y2="4.21"/><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                    </div>
                    <h3 style="font-size: 20px; font-weight: 800; color: #0f172a; margin-bottom: 8px;">Pesanan Sedang Dalam Perjalanan Rantai Dingin</h3>
                    <p style="font-size: 13.5px; color: #64748b; max-width: 500px; margin: 0 auto 24px auto; line-height: 1.6;">
                        Untuk menjaga objektivitas penilaian suhu beku dan rasa, ulasan baru dapat diberikan setelah makanan beku tiba di lokasi Anda dan Anda konfirmasi penerimaannya.
                    </p>
                    <div style="display: flex; justify-content: center; gap: 12px; flex-wrap: wrap;">
                        <button type="button" class="btn-primary" onclick="confirmOrderByCustomer('${targetOrder.id}')" style="font-size: 13.5px; padding: 12px 24px;">
                            Saya Sudah Menerima Pesanan Ini (Konfirmasi Selesai)
                        </button>
                        <a href="riwayat.html" class="btn-secondary" style="font-size: 13.5px; padding: 12px 20px; text-decoration: none;">
                            Kembali ke Riwayat Pesanan
                        </a>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // Check if user is currently editing or if already reviewed
    const isEditMode = window._editReviewOrderId === targetOrder.id;
    const hasReview = !!targetOrder.review && !isEditMode;

    if (hasReview) {
        // Render Reviewed Summary Card
        const rev = targetOrder.review;
        el.innerHTML = `
            <div class="rating-container">
                <!-- Order Recap Header -->
                <div class="rating-order-header">
                    <div class="rating-order-info">
                        <div class="rating-order-icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="#f59e0b" stroke="#d97706" stroke-width="1.5"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </div>
                        <div class="rating-order-meta">
                            <h2>Pesanan #${targetOrder.id}</h2>
                            <p>${targetOrder.date} • ${targetOrder.courier || 'Kurir Rantai Dingin'} • ${targetOrder.customer?.city || 'Malang'}</p>
                        </div>
                    </div>
                    <div style="display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                        <span class="rating-status-pill">Pesanan Selesai & Diterima</span>
                        <a href="konfirmasi.html?orderId=${targetOrder.id}" class="btn-secondary" style="font-size: 12px; padding: 6px 14px; text-decoration: none; border-radius: var(--radius-pill);">Lihat Struk</a>
                    </div>
                </div>

                <!-- Products Summary Pill list -->
                <div class="rating-items-preview">
                    <div class="rating-items-title">Produk yang Diulas:</div>
                    <div class="rating-items-list">
                        ${targetOrder.items.map(it => {
                            const p = PRODUCTS.find(x => x.id === it.id);
                            return `
                                <div class="rating-item-chip">
                                    ${p?.image ? `<img src="${p.image}" alt="" style="width: 24px; height: 24px; border-radius: 4px; object-fit: cover;">` : ''}
                                    <span>${p?.name || 'Produk Beku'} × ${it.qty}</span>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>

                <!-- Reviewed Summary Details -->
                <div class="reviewed-summary-card">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; flex-wrap: wrap;">
                        <div>
                            <span class="reviewed-badge-top">Ulasan Terverifikasi Pembeli</span>
                            <div class="reviewed-stars-hero">
                                <span class="reviewed-rating-val">${rev.rating}</span>
                                <span class="reviewed-rating-max">/ 5.0</span>
                                <span style="color: #f59e0b; font-size: 24px; letter-spacing: 2px;">
                                    ${'★'.repeat(rev.rating)}${'☆'.repeat(5 - rev.rating)}
                                </span>
                            </div>
                            <div style="font-size: 13.5px; font-weight: 700; color: #0f172a; margin-bottom: 8px;">
                                ${RATING_MOODS[rev.rating] || 'Puas dengan pesanan'}
                            </div>
                            <div style="font-size: 12px; color: #64748b; margin-bottom: 18px;">
                                Ditulis pada: <strong>${rev.createdAt || targetOrder.confirmedAt || 'Baru saja'}</strong> oleh <strong>${targetOrder.customer?.name || 'Pelanggan'}</strong>
                            </div>
                        </div>
                        <button type="button" class="btn-secondary" onclick="editOrderReview('${targetOrder.id}')" style="font-size: 12.5px; padding: 8px 16px; border-radius: var(--radius-pill); cursor: pointer;">
                            Ubah Ulasan
                        </button>
                    </div>

                    <!-- Aspect Breakdown -->
                    <div class="reviewed-aspects-list">
                        <div class="reviewed-aspect-item">
                            <span>Suhu Beku Rantai Dingin (-18°C)</span>
                            <strong>${'★'.repeat(rev.aspects?.cold || 5)} (${rev.aspects?.cold || 5}/5)</strong>
                        </div>
                        <div class="reviewed-aspect-item">
                            <span>Kecepatan Kurir Pengiriman</span>
                            <strong>${'★'.repeat(rev.aspects?.courier || 5)} (${rev.aspects?.courier || 5}/5)</strong>
                        </div>
                        <div class="reviewed-aspect-item">
                            <span>Kerapian & Kualitas Kemasan</span>
                            <strong>${'★'.repeat(rev.aspects?.package || 5)} (${rev.aspects?.package || 5}/5)</strong>
                        </div>
                    </div>

                    <!-- Tags list -->
                    ${rev.tags && rev.tags.length ? `
                        <div style="margin-bottom: 18px;">
                            <div style="font-size: 12px; font-weight: 700; color: #64748b; margin-bottom: 8px;">Sorotan yang Anda Pilih:</div>
                            <div class="reviewed-tags-list">
                                ${rev.tags.map(t => `<span class="reviewed-tag">${t}</span>`).join('')}
                            </div>
                        </div>
                    ` : ''}

                    <!-- Feedback Comment -->
                    ${rev.comment ? `
                        <div class="reviewed-comment-quote">
                            "${rev.comment}"
                        </div>
                    ` : ''}

                    <!-- Photo preview if uploaded -->
                    ${rev.photo ? `
                        <div style="margin-bottom: 24px;">
                            <div style="font-size: 12px; font-weight: 700; color: #64748b; margin-bottom: 8px;">Foto Bukti Produk:</div>
                            <img src="${rev.photo}" alt="Foto ulasan" style="width: 140px; height: 140px; object-fit: cover; border-radius: 12px; border: 1px solid var(--border-line); box-shadow: var(--shadow-sm);">
                        </div>
                    ` : ''}

                    <div style="border-top: 1px solid var(--border-line); padding-top: 20px; display: flex; gap: 12px; flex-wrap: wrap;">
                        <a href="riwayat.html" class="btn-secondary" style="font-size: 13px; text-decoration: none; padding: 10px 20px;">
                            ← Kembali ke Riwayat Pesanan
                        </a>
                        <a href="menu.html" class="btn-primary" style="font-size: 13px; text-decoration: none; padding: 10px 22px;">
                            Pesan Makanan Beku Lagi →
                        </a>
                    </div>
                </div>
            </div>
        `;
        return;
    }

    // Initialize state if switching orders or first loading
    if (currentRatingState.orderId !== targetOrder.id || isEditMode) {
        if (isEditMode && targetOrder.review) {
            currentRatingState = {
                orderId: targetOrder.id,
                rating: targetOrder.review.rating || 5,
                aspects: {
                    cold: targetOrder.review.aspects?.cold || 5,
                    courier: targetOrder.review.aspects?.courier || 5,
                    package: targetOrder.review.aspects?.package || 5
                },
                tags: [...(targetOrder.review.tags || [])],
                comment: targetOrder.review.comment || '',
                photo: targetOrder.review.photo || ''
            };
        } else {
            currentRatingState = {
                orderId: targetOrder.id,
                rating: 5,
                aspects: { cold: 5, courier: 5, package: 5 },
                tags: ['Beku Keras Sempurna', 'Daging Segar & Berkualitas'],
                comment: '',
                photo: ''
            };
        }
    }

    // Render Rating Form
    el.innerHTML = `
        <div class="rating-container">
            
            <!-- Order Header -->
            <div class="rating-order-header">
                <div class="rating-order-info">
                    <div class="rating-order-icon">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93 4.93 19.07"/></svg>
                    </div>
                    <div class="rating-order-meta">
                        <h2>Beri Rating & Ulasan Pesanan #${targetOrder.id}</h2>
                        <p>${targetOrder.date} ${targetOrder.time ? '• ' + targetOrder.time : ''} • ${targetOrder.courier || 'Kurir Rantai Dingin'}</p>
                    </div>
                </div>
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span class="rating-status-pill">Diterima Pelanggan</span>
                </div>
            </div>

            <!-- Products in this Order -->
            <div class="rating-items-preview">
                <div class="rating-items-title">Menu Produk dalam Pesanan Ini:</div>
                <div class="rating-items-list">
                    ${targetOrder.items.map(it => {
                        const p = PRODUCTS.find(x => x.id === it.id);
                        return `
                            <div class="rating-item-chip">
                                ${p?.image ? `<img src="${p.image}" alt="" style="width: 26px; height: 26px; border-radius: 6px; object-fit: cover;">` : ''}
                                <span>${p?.name || 'Produk Beku'} × ${it.qty}</span>
                            </div>
                        `;
                    }).join('')}
                </div>
            </div>

            <form id="ratingForm" onsubmit="submitOrderReview(event, '${targetOrder.id}')">
                
                <!-- Step 1: Overall Satisfaction -->
                <div class="rating-card">
                    <div class="rating-card-header">
                        <span class="rating-card-step">Langkah 1 dari 4</span>
                        <h3 class="rating-card-title">Bagaimana Tingkat Kepuasan Anda Secara Keseluruhan?</h3>
                        <p class="rating-card-desc">Pilihlah jumlah bintang yang merefleksikan kepuasan Anda terhadap makanan beku yang diterima.</p>
                    </div>

                    <div class="star-rating-box">
                        <div class="star-rating-stars" id="mainStarGroup">
                            ${[1, 2, 3, 4, 5].map(star => `
                                <button type="button" 
                                        class="star-rating-btn ${star <= currentRatingState.rating ? 'active' : ''}" 
                                        onclick="setMainRating(${star})" 
                                        onmouseenter="previewMainRating(${star})" 
                                        onmouseleave="resetMainRating()"
                                        aria-label="Nilai ${star} bintang">
                                    <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                                </button>
                            `).join('')}
                        </div>
                        <div class="star-rating-mood" id="mainRatingMood">
                            ${RATING_MOODS[currentRatingState.rating]}
                        </div>
                    </div>
                </div>

                <!-- Step 2: Quality Aspects -->
                <div class="rating-card">
                    <div class="rating-card-header">
                        <span class="rating-card-step">Langkah 2 dari 4</span>
                        <h3 class="rating-card-title">Penilaian Kualitas Rantai Dingin & Layanan</h3>
                        <p class="rating-card-desc">Bantu tim kami memantau integritas logistik cold chain dan pelayanan pengantaran.</p>
                    </div>

                    <div class="aspect-ratings-grid">
                        <!-- Aspect 1: Cold Chain Temperature -->
                        <div class="aspect-rating-row">
                            <div class="aspect-info">
                                <strong>Kondisi Suhu Beku Rantai Dingin (-18°C)</strong>
                                <span>Apakah produk tiba dalam kondisi beku padat dan tidak lembek/mencair?</span>
                            </div>
                            <div class="aspect-stars" id="aspectGroup_cold">
                                ${[1, 2, 3, 4, 5].map(s => `
                                    <button type="button" class="aspect-star-btn ${s <= currentRatingState.aspects.cold ? 'active' : ''}" onclick="setAspectRating('cold', ${s})" aria-label="${s} bintang">
                                        <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Aspect 2: Courier Speed -->
                        <div class="aspect-rating-row">
                            <div class="aspect-info">
                                <strong>Kecepatan & Pelayanan Kurir</strong>
                                <span>Ketepatan waktu pengantaran ke alamat dan kesigapan kurir</span>
                            </div>
                            <div class="aspect-stars" id="aspectGroup_courier">
                                ${[1, 2, 3, 4, 5].map(s => `
                                    <button type="button" class="aspect-star-btn ${s <= currentRatingState.aspects.courier ? 'active' : ''}" onclick="setAspectRating('courier', ${s})" aria-label="${s} bintang">
                                        <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                                    </button>
                                `).join('')}
                            </div>
                        </div>

                        <!-- Aspect 3: Packaging Quality -->
                        <div class="aspect-rating-row">
                            <div class="aspect-info">
                                <strong>Kerapian & Kualitas Kemasan</strong>
                                <span>Insulasi thermal pembungkus, ice gel pack, dan segel higienis</span>
                            </div>
                            <div class="aspect-stars" id="aspectGroup_package">
                                ${[1, 2, 3, 4, 5].map(s => `
                                    <button type="button" class="aspect-star-btn ${s <= currentRatingState.aspects.package ? 'active' : ''}" onclick="setAspectRating('package', ${s})" aria-label="${s} bintang">
                                        <svg viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Step 3: Quick Tags -->
                <div class="rating-card">
                    <div class="rating-card-header">
                        <span class="rating-card-step">Langkah 3 dari 4</span>
                        <h3 class="rating-card-title">Sorotan Pengalaman Anda (Pilih yang Sesuai)</h3>
                        <p class="rating-card-desc">Klik label yang paling menggambarkan kualitas makanan beku dan layanan yang Anda rasakan.</p>
                    </div>

                    <div class="rating-tags-wrap">
                        ${QUICK_RATING_TAGS.map(tag => {
                            const isSelected = currentRatingState.tags.includes(tag);
                            return `
                                <button type="button" class="rating-tag-pill ${isSelected ? 'active' : ''}" onclick="toggleRatingTag(this, '${tag}')">
                                    <span>${tag}</span>
                                </button>
                            `;
                        }).join('')}
                    </div>
                </div>

                <!-- Step 4: Written Feedback & Photo -->
                <div class="rating-card">
                    <div class="rating-card-header">
                        <span class="rating-card-step">Langkah 4 dari 4</span>
                        <h3 class="rating-card-title">Ceritakan Ulasan & Unggah Foto (Opsional)</h3>
                        <p class="rating-card-desc">Tuliskan tanggapan mengenai cita rasa, tekstur olahan beku, atau masukan untuk pengembangan kami.</p>
                    </div>

                    <div class="rating-textarea-wrap" style="margin-bottom: 20px;">
                        <textarea class="rating-textarea" 
                                  id="ratingCommentInput" 
                                  maxlength="500" 
                                  placeholder="Ceritakan pengalaman Anda membuka paket, kondisi beku saat tiba, kerenyahan nugget/dumpling, atau aroma rempah olahan kami..." 
                                  oninput="updateReviewCharCount(this)">${currentRatingState.comment}</textarea>
                        <div class="rating-char-counter" id="ratingCharCounter">
                            ${currentRatingState.comment.length} / 500 karakter
                        </div>
                    </div>

                    <!-- Photo Upload Zone -->
                    <div class="rating-photo-zone" onclick="document.getElementById('reviewPhotoInput').click()">
                        <input type="file" id="reviewPhotoInput" accept="image/*" onchange="handleReviewPhotoUpload(event)">
                        <div style="display: inline-flex; align-items: center; justify-content: center; width: 44px; height: 44px; border-radius: 50%; background: var(--bg-surface); margin-bottom: 8px; color: var(--text-secondary); border: 1px solid var(--border-line);">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>
                        </div>
                        <strong style="display: block; font-size: 13.5px; color: var(--text-primary); margin-bottom: 2px;">
                            ${currentRatingState.photo ? 'Ganti Foto Bukti Makanan Beku' : 'Tambah Foto Produk / Bukti Makanan Beku'}
                        </strong>
                        <span style="font-size: 12px; color: var(--text-muted);">
                            Format JPG, PNG, atau WebP (Maksimal 5MB)
                        </span>
                    </div>
                    </div>

                    <div id="reviewPhotoPreviewWrap" style="text-align: center; margin-top: 10px;">
                        ${currentRatingState.photo ? `
                            <div class="photo-preview-box">
                                <img src="${currentRatingState.photo}" alt="Preview Foto Ulasan">
                                <button type="button" class="btn-remove-photo" onclick="removeReviewPhoto(event)" title="Hapus foto">✕</button>
                            </div>
                        ` : ''}
                    </div>
                </div>

                <!-- Action Controls -->
                <div style="margin-top: 24px; display: flex; flex-direction: column; gap: 12px;">
                    <button type="submit" class="btn-submit-rating">
                        <span>★ Kirim Rating & Ulasan Sekarang</span>
                    </button>
                    <div style="text-align: center;">
                        <a href="riwayat.html" style="font-size: 13px; color: var(--text-muted); text-decoration: underline;">
                            Kembali ke Riwayat Pesanan
                        </a>
                    </div>
                </div>

            </form>

        </div>
    `;
}

function setMainRating(score) {
    currentRatingState.rating = score;
    const btns = document.querySelectorAll('#mainStarGroup .star-rating-btn');
    btns.forEach((btn, idx) => {
        if (idx < score) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    const moodEl = document.getElementById('mainRatingMood');
    if (moodEl) moodEl.textContent = RATING_MOODS[score] || '';
}

function previewMainRating(score) {
    const btns = document.querySelectorAll('#mainStarGroup .star-rating-btn');
    btns.forEach((btn, idx) => {
        if (idx < score) {
            btn.classList.add('hovered');
        } else {
            btn.classList.remove('hovered');
        }
    });
    const moodEl = document.getElementById('mainRatingMood');
    if (moodEl) moodEl.textContent = RATING_MOODS[score] || '';
}

function resetMainRating() {
    const btns = document.querySelectorAll('#mainStarGroup .star-rating-btn');
    btns.forEach(btn => btn.classList.remove('hovered'));
    const moodEl = document.getElementById('mainRatingMood');
    if (moodEl) moodEl.textContent = RATING_MOODS[currentRatingState.rating] || '';
}

function setAspectRating(aspect, score) {
    if (!currentRatingState.aspects) currentRatingState.aspects = {};
    currentRatingState.aspects[aspect] = score;

    const group = document.getElementById('aspectGroup_' + aspect);
    if (group) {
        const btns = group.querySelectorAll('.aspect-star-btn');
        btns.forEach((btn, idx) => {
            if (idx < score) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
    }
}

function toggleRatingTag(btn, tagText) {
    const idx = currentRatingState.tags.indexOf(tagText);
    if (idx === -1) {
        currentRatingState.tags.push(tagText);
        btn.classList.add('active');
    } else {
        currentRatingState.tags.splice(idx, 1);
        btn.classList.remove('active');
    }
}

function updateReviewCharCount(textarea) {
    currentRatingState.comment = textarea.value;
    const counter = document.getElementById('ratingCharCounter');
    if (counter) {
        counter.textContent = textarea.value.length + ' / 500 karakter';
    }
}

function handleReviewPhotoUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
        showToast('⚠️ Ukuran foto melebihi 5MB. Silakan pilih foto yang lebih kecil.');
        return;
    }

    const reader = new FileReader();
    reader.onload = function(e) {
        currentRatingState.photo = e.target.result;
        const previewWrap = document.getElementById('reviewPhotoPreviewWrap');
        if (previewWrap) {
            previewWrap.innerHTML = `
                <div class="photo-preview-box">
                    <img src="${e.target.result}" alt="Preview Foto Ulasan">
                    <button type="button" class="btn-remove-photo" onclick="removeReviewPhoto(event)" title="Hapus foto">✕</button>
                </div>
            `;
        }
    };
    reader.readAsDataURL(file);
}

function removeReviewPhoto(event) {
    if (event) {
        event.stopPropagation();
        event.preventDefault();
    }
    currentRatingState.photo = '';
    const input = document.getElementById('reviewPhotoInput');
    if (input) input.value = '';
    const previewWrap = document.getElementById('reviewPhotoPreviewWrap');
    if (previewWrap) previewWrap.innerHTML = '';
}

function editOrderReview(orderId) {
    window._editReviewOrderId = orderId;
    renderRatingPage();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function submitOrderReview(event, orderId) {
    if (event) event.preventDefault();

    const orders = JSON.parse(localStorage.getItem(ORDER_KEY) || '[]');
    const idx = orders.findIndex(o => o.id === orderId);
    if (idx === -1) {
        showToast('⚠️ Pesanan tidak ditemukan.');
        return;
    }

    const commentInput = document.getElementById('ratingCommentInput');
    const comment = commentInput && typeof commentInput.value === 'string' 
        ? commentInput.value.trim() 
        : (currentRatingState.comment || '');

    const nowStr = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' +
                   new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WIB';

    const reviewData = {
        orderId: orderId,
        rating: currentRatingState.rating,
        aspects: { ...currentRatingState.aspects },
        tags: [...currentRatingState.tags],
        comment: comment,
        photo: currentRatingState.photo,
        reviewer: orders[idx].customer?.name || 'Pelanggan Setia',
        createdAt: nowStr
    };

    // Save review to the order
    orders[idx].review = reviewData;
    localStorage.setItem(ORDER_KEY, JSON.stringify(orders));

    // Also append to global carolin_reviews
    const allReviews = getAllReviews();
    const existingRevIdx = allReviews.findIndex(r => r.orderId === orderId);
    if (existingRevIdx !== -1) {
        allReviews[existingRevIdx] = reviewData;
    } else {
        allReviews.unshift(reviewData);
    }
    saveAllReviews(allReviews);

    // Reset edit state
    delete window._editReviewOrderId;

    // Show celebration view
    const el = document.getElementById('ratingPageContent');
    if (el) {
        el.innerHTML = `
            <div class="rating-container">
                <div class="rating-success-card">
                    <div class="celebration-icon">
                        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#b45309" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                    </div>
                    <h2 class="celebration-title">Terima Kasih Atas Ulasan Anda</h2>
                    <p class="celebration-subtitle">
                        Ulasan Anda untuk <strong>Pesanan #${orderId}</strong> telah berhasil disimpan. Masukan Anda sangat berharga dalam menjaga komitmen kami terhadap kesegaran rantai dingin -18°C dan cita rasa autentik.
                    </p>

                    <!-- Reward Gift Voucher -->
                    <div class="reward-voucher-card">
                        <span style="font-size: 11px; font-weight: 800; letter-spacing: 1px; color: #ea580c; text-transform: uppercase;">Apresiasi Pelanggan Setia</span>
                        <h4 style="font-size: 16px; font-weight: 800; color: #7c2d12; margin: 4px 0;">Kupon Diskon 10% Belanja Berikutnya</h4>
                        <div class="voucher-code-pill">CAROLINPUAS</div>
                        <p style="font-size: 11.5px; color: #9a3412; margin: 0;">Gunakan kode kupon ini saat checkout untuk mendapatkan potongan harga spesial!</p>
                    </div>

                    <div style="display: flex; gap: 14px; justify-content: center; flex-wrap: wrap;">
                        <a href="rating.html?orderId=${orderId}" class="btn-secondary" style="font-size: 13.5px; padding: 12px 24px; text-decoration: none;">
                            Lihat Ulasan yang Diberikan
                        </a>
                        <a href="riwayat.html" class="btn-secondary" style="font-size: 13.5px; padding: 12px 24px; text-decoration: none;">
                            Lihat Riwayat Pesanan
                        </a>
                        <a href="menu.html" class="btn-primary" style="font-size: 13.5px; padding: 12px 28px; text-decoration: none;">
                            Belanja Lagi Sekarang →
                        </a>
                    </div>
                </div>
            </div>
        `;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    showToast('✓ Terima kasih! Rating dan ulasan berhasil disimpan.');
}

document.addEventListener('DOMContentLoaded', () => {
    renderRatingPage();
});
