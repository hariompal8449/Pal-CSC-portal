// 🌐 Global Functions (HTML ke onclick attributes ke liye)
function toggleSidebar() {
    const sideMenu = document.getElementById('sideMenu');
    const menuOverlay = document.getElementById('menuOverlay');

    if (sideMenu) {
        sideMenu.classList.toggle('open');
    }
    if (menuOverlay) {
        menuOverlay.classList.toggle('active');
    }
}

function toggleSubMenu() {
    const subMenu = document.getElementById('subMenuList');
    const icon = document.getElementById('dropdownIcon');

    if (subMenu) {
        subMenu.classList.toggle('open');
        subMenu.classList.toggle('show'); // Dono classes support karega

        if (icon) {
            const isOpen = subMenu.classList.contains('open') || subMenu.classList.contains('show');
            icon.classList.toggle('fa-chevron-up', isOpen);
            icon.classList.toggle('fa-chevron-down', !isOpen);
        }
    }
}

// 🔝 Smooth Scroll to Top Function
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// ⚡ DOM Content Loaded - Saare Event Listeners ke liye
document.addEventListener('DOMContentLoaded', function () {

    // 1. Sidebar & Overlay Click Events (Double-toggle safe)
    const menuToggleBtn = document.getElementById('menuToggle');
    const menuOverlay = document.getElementById('menuOverlay');

    if (menuToggleBtn && !menuToggleBtn.hasAttribute('onclick')) {
        menuToggleBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            toggleSidebar();
        });
    }

    if (menuOverlay && !menuOverlay.hasAttribute('onclick')) {
        menuOverlay.addEventListener('click', toggleSidebar);
    }

    // 2. Show / Hide Back to Top Button on Scroll (Smooth & Passive)
    const topBtn = document.getElementById('backToTopBtn');
    if (topBtn) {
        window.addEventListener('scroll', function () {
            const scrollY = window.scrollY || document.documentElement.scrollTop || document.body.scrollTop;
            topBtn.style.display = scrollY > 200 ? 'block' : 'none';
        }, { passive: true });
    }

    // 3. Dark Mode & State Persistence Logic (try...catch safe)
    const themeToggleMenu = document.getElementById('themeToggleMenu');
    const themeMenuText = document.getElementById('themeMenuText');

    let savedTheme = null;
    try {
        savedTheme = localStorage.getItem('theme');
    } catch (e) {}

    if (savedTheme === 'dark') {
        document.documentElement.classList.add('dark-theme');
        document.body.classList.add('dark-theme');
        if (themeMenuText) {
            themeMenuText.innerHTML = '<i class="fa-solid fa-sun"></i> Light Mode';
        }
    }

    if (themeToggleMenu) {
        themeToggleMenu.addEventListener('click', function () {
            document.documentElement.classList.toggle('dark-theme');
            document.body.classList.toggle('dark-theme');

            const isDark = document.body.classList.contains('dark-theme');
            try {
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
            } catch (e) {}

            if (themeMenuText) {
                themeMenuText.innerHTML = isDark
                    ? '<i class="fa-solid fa-sun"></i> Light Mode'
                    : '<i class="fa-solid fa-moon"></i> Dark Mode';
            }
        });
    }

    // 4. Live Search Filter Logic (Typing, Paste, Voice & Clear button sabke liye)
    const mainSearchInput = document.getElementById('searchInput') || document.getElementById('service-search');
    if (mainSearchInput) {
        mainSearchInput.addEventListener('input', function () {
            const value = this.value.toLowerCase().trim();
            const cards = document.querySelectorAll('.card');

            cards.forEach(function (card) {
                const h3 = card.querySelector('h3');
                const cardTitle = h3 ? h3.textContent.toLowerCase() : '';
                const dataTitle = (card.getAttribute('data-title') || '').toLowerCase();
                card.style.display = (cardTitle.includes(value) || dataTitle.includes(value)) ? '' : 'none';
            });
        });
    }

    // 5. Footer Copyright Year Only (main content layout bilkul safe)
    const copyEl = document.querySelector('.footer-copy');
    if (copyEl) {
        const year = new Date().getFullYear();
        copyEl.innerHTML = `&copy; ${year} CSC Digital Seva Portal | All Rights Reserved`;
    }

});




/* ===== Auto Floating WhatsApp Share Button ===== */
document.addEventListener('DOMContentLoaded', () => {
    // Agar button pehle se maujood ho toh dobara na banaye
    if (document.getElementById('waShareFloatBtn')) return;

    const shareBtn = document.createElement('button');
    shareBtn.id = 'waShareFloatBtn';
    shareBtn.className = 'wa-share-float';
    shareBtn.type = 'button';
    shareBtn.setAttribute('aria-label', 'Share on WhatsApp');
    shareBtn.innerHTML = '<svg viewBox="0 0 32 32" width="19" height="19" fill="currentColor" aria-hidden="true"><path d="M19.11 17.205c-.372 0-1.088 1.39-1.518 1.39a.63.63 0 0 1-.315-.1c-.802-.402-1.504-.817-2.163-1.447-.545-.516-1.146-1.29-1.46-1.963a.426.426 0 0 1-.073-.215c0-.33.99-.945.99-1.49 0-.143-.73-2.09-.832-2.335-.143-.372-.214-.487-.6-.487-.187 0-.36-.043-.53-.043-.302 0-.53.115-.746.315-.688.645-1.032 1.318-1.06 2.264v.114c-.015.99.472 1.977 1.017 2.78 1.23 1.82 2.506 3.41 4.554 4.34.616.287 2.035.888 2.722.888.817 0 2.15-.515 2.478-1.318.13-.33.244-.73.244-1.088 0-.058 0-.144-.03-.215-.1-.172-2.434-1.39-2.678-1.39zm-2.908 7.593c-1.747 0-3.48-.53-4.942-1.49L7.793 24.41l1.132-3.337a8.955 8.955 0 0 1-1.72-5.272c0-4.955 4.04-8.995 8.997-8.995S25.2 10.845 25.2 15.8c0 4.958-4.04 8.998-8.998 8.998zm0-19.798c-5.96 0-10.8 4.842-10.8 10.8 0 1.964.53 3.898 1.546 5.574L5 27.176l5.974-1.92a10.807 10.807 0 0 0 16.03-9.455c0-5.958-4.842-10.8-10.802-10.8z"/></svg> <span>Share</span>';


    shareBtn.addEventListener('click', () => {
        const pageTitle = document.title || 'CSC Digital Seva Portal';
        const pageUrl = window.location.href;
        const message = `Check out ${pageTitle} — Free Government Services & Online Tools:\n${pageUrl}`;
        const waUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(waUrl, '_blank', 'noopener,noreferrer');
    });

    document.body.appendChild(shareBtn);
});
