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
