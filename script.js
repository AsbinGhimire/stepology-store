// ===================================================
//  Modern Shoes Palace — script.js
// ===================================================

// ── Init Lucide Icons ──
lucide.createIcons();

// ── Countdown Timer ──
(function () {
    let t = 6 * 3600 + 24 * 60;
    const h = document.getElementById('deal-hours');
    const m = document.getElementById('deal-mins');
    const s = document.getElementById('deal-secs');
    setInterval(() => {
        if (t <= 0) return;
        t--;
        if (h) h.textContent = String(Math.floor(t / 3600)).padStart(2, '0');
        if (m) m.textContent = String(Math.floor((t % 3600) / 60)).padStart(2, '0');
        if (s) s.textContent = String(t % 60).padStart(2, '0');
    }, 1000);
})();

// ── Special Carousel ──
const specialCarousel = document.getElementById('special-carousel');
const specialPrev = document.getElementById('special-prev');
const specialNext = document.getElementById('special-next');

if (specialCarousel) {
    const scrollAmt = () => {
        const c = specialCarousel.querySelector('.special-card');
        return c ? c.offsetWidth + 24 : 300;
    };
    specialNext && specialNext.addEventListener('click', () =>
        specialCarousel.scrollBy({ left: scrollAmt(), behavior: 'smooth' })
    );
    specialPrev && specialPrev.addEventListener('click', () =>
        specialCarousel.scrollBy({ left: -scrollAmt(), behavior: 'smooth' })
    );
}

// ── Toast Notification ──
function showToast(msg = '✓ Changes saved!') {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2800);
}

// ── Product Data Registry ──
// Maps category -> array of { imgId, nameId, label }
const CATEGORIES = {
    flash: [
        { imgId: 'flash-img-0', nameId: null, label: 'Sale Shoe 1' },
        { imgId: 'flash-img-1', nameId: null, label: 'Sale Shoe 2' },
    ],
    men: [
        { imgId: 'men-img-0', nameId: 'men-name-0', label: 'Product 1' },
        { imgId: 'men-img-1', nameId: 'men-name-1', label: 'Product 2' },
        { imgId: 'men-img-2', nameId: 'men-name-2', label: 'Product 3' },
        { imgId: 'men-img-3', nameId: 'men-name-3', label: 'Product 4' },
    ],
    women: [
        { imgId: 'women-img-0', nameId: 'women-name-0', label: 'Product 1' },
        { imgId: 'women-img-1', nameId: 'women-name-1', label: 'Product 2' },
        { imgId: 'women-img-2', nameId: 'women-name-2', label: 'Product 3' },
        { imgId: 'women-img-3', nameId: 'women-name-3', label: 'Product 4' },
    ],
    special: [
        { imgId: 'special-img-0', nameId: 'special-name-0', label: 'Drop 1' },
        { imgId: 'special-img-1', nameId: 'special-name-1', label: 'Drop 2' },
        { imgId: 'special-img-2', nameId: 'special-name-2', label: 'Drop 3' },
        { imgId: 'special-img-3', nameId: 'special-name-3', label: 'Drop 4' },
        { imgId: 'special-img-4', nameId: 'special-name-4', label: 'Drop 5' },
    ]
};

// ── Build Admin Cards ──
function buildGrid(category) {
    const grid = document.getElementById(category + '-grid');
    if (!grid || grid.childElementCount > 0) return; // already built
    const items = CATEGORIES[category];

    items.forEach((item, idx) => {
        const imgEl = document.getElementById(item.imgId);
        const nameEl = item.nameId ? document.getElementById(item.nameId) : null;
        const currentName = nameEl ? nameEl.textContent.trim() : item.label;

        const card = document.createElement('div');
        card.className = 'admin-item-card';

        card.innerHTML = `
            <div class="admin-card-thumb">
                <img src="${imgEl ? imgEl.src : ''}" alt="${currentName}" id="admin-thumb-${category}-${idx}">
                <div class="admin-card-thumb-overlay">
                    <span class="admin-card-label">${item.label}</span>
                </div>
            </div>
            <div class="admin-card-body">
                ${nameEl ? `
                <div>
                    <label class="admin-field-label">Shoe Name</label>
                    <div class="edit-input-row">
                        <input type="text" class="edit-input" value="${currentName}" id="name-input-${category}-${idx}" placeholder="Enter shoe name">
                        <button class="save-btn" onclick="saveName('${category}',${idx})">Save</button>
                    </div>
                </div>
                ` : `<p class="admin-field-no-name">Name not editable for this section</p>`}
                <div>
                    <label class="admin-field-label">Product Photo</label>
                    <div class="upload-row">
                        <button class="upload-btn" onclick="triggerUpload('${category}',${idx})">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"/>
                            </svg>
                            Upload Photo
                        </button>
                        <button class="oos-btn" onclick="markOutOfStock('${category}',${idx})">
                            Out of Stock
                        </button>
                    </div>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

// ── Save Name ──
function saveName(category, idx) {
    const item = CATEGORIES[category][idx];
    if (!item.nameId) return;
    const nameEl = document.getElementById(item.nameId);
    const input = document.getElementById(`name-input-${category}-${idx}`);
    if (nameEl && input) {
        nameEl.textContent = input.value.trim() || nameEl.textContent;
        showToast(`✓ Name updated: "${input.value.trim()}"`);
    }
}

// ── Upload Photo ──
let pendingUpload = null;
const globalFileInput = document.getElementById('global-file-input');

function triggerUpload(category, idx) {
    pendingUpload = { category, idx };
    globalFileInput.value = '';
    globalFileInput.click();
}

globalFileInput.addEventListener('change', function (e) {
    const file = e.target.files[0];
    if (!file || !pendingUpload) return;
    const { category, idx } = pendingUpload;
    const item = CATEGORIES[category][idx];
    const reader = new FileReader();
    reader.onload = function (ev) {
        const src = ev.target.result;
        const imgEl = document.getElementById(item.imgId);
        if (imgEl) imgEl.src = src;
        const thumb = document.getElementById(`admin-thumb-${category}-${idx}`);
        if (thumb) thumb.src = src;
        showToast('✓ Photo updated successfully!');
    };
    reader.readAsDataURL(file);
    pendingUpload = null;
});

// ── Out of Stock ──
function markOutOfStock(category, idx) {
    if (!confirm('Mark this product as Out of Stock? The image will be replaced with a placeholder.')) return;
    const item = CATEGORIES[category][idx];
    const fallback = 'https://placehold.co/600x600/1e293b/ffffff?text=Out+Of+Stock';
    const imgEl = document.getElementById(item.imgId);
    if (imgEl) imgEl.src = fallback;
    const thumb = document.getElementById(`admin-thumb-${category}-${idx}`);
    if (thumb) thumb.src = fallback;
    showToast('⚠ Marked as Out of Stock');
}

// ── Admin Tab Switching ──
const tabBtns = document.querySelectorAll('.category-pill[data-tab]');
const tabContents = document.querySelectorAll('.tab-content');

tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const target = btn.dataset.tab;
        tabBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        tabContents.forEach(tc => tc.style.display = 'none');
        const activeTab = document.getElementById('tab-' + target);
        if (activeTab) activeTab.style.display = 'block';
        buildGrid(target);
    });
});

// ── Admin Modal Open / Close ──
const adminOpenBtn = document.getElementById('admin-open-btn');
const adminCloseBtn = document.getElementById('admin-close-btn');
const adminModal = document.getElementById('admin-modal');

adminOpenBtn.addEventListener('click', () => {
    const pwd = prompt('🔐 Enter Admin Password:');
    if (pwd !== 'admin') {
        alert('Access Denied. Invalid password.');
        return;
    }
    adminModal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    buildGrid('flash');
    lucide.createIcons();
});

adminCloseBtn.addEventListener('click', closeAdmin);
adminModal.addEventListener('click', function (e) {
    if (e.target === adminModal) closeAdmin();
});

function closeAdmin() {
    adminModal.style.display = 'none';
    document.body.style.overflow = '';
}