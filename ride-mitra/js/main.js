import Auth from './auth.js';

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    injectHeader();
    injectFooter();
    setupMobileMenu();
    setupLogoutHandler();
});

// Toast notification helper
export function showToast(message, type = 'success') {
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.style.position = 'fixed';
        toastContainer.style.bottom = '20px';
        toastContainer.style.right = '20px';
        toastContainer.style.zIndex = '9999';
        toastContainer.style.display = 'flex';
        toastContainer.style.flexDirection = 'column';
        toastContainer.style.gap = '10px';
        document.body.appendChild(toastContainer);
    }
    
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    // Icon selection
    let icon = '✨';
    if (type === 'success') icon = '✅';
    if (type === 'error') icon = '❌';
    if (type === 'warning') icon = '⚠️';
    
    toast.innerHTML = `
        <span>${icon}</span>
        <div>${message}</div>
    `;
    
    toastContainer.appendChild(toast);
    
    // Trigger animation
    setTimeout(() => {
        toast.classList.add('active');
    }, 10);
    
    // Auto remove
    setTimeout(() => {
        toast.classList.remove('active');
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}
window.showToast = showToast;

// Theme configuration
function initTheme() {
    const savedTheme = localStorage.getItem('ride_mitra_theme') || 'light';
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
    } else {
        document.body.classList.remove('dark-theme');
    }
}

function toggleTheme() {
    const isDark = document.body.classList.toggle('dark-theme');
    localStorage.setItem('ride_mitra_theme', isDark ? 'dark' : 'light');
    
    // Update toggle icons if they exist on the page
    const icons = document.querySelectorAll('.theme-toggle-icon');
    icons.forEach(icon => {
        icon.textContent = isDark ? '☀️' : '🌙';
    });
}
window.toggleTheme = toggleTheme;

// Header injection
function injectHeader() {
    const headerEl = document.getElementById('header-container');
    if (!headerEl) return;
    
    const isLoggedIn = Auth.isLoggedIn();
    const user = Auth.getCurrentUser();
    let dashboardUrl = 'login.html';
    
    if (isLoggedIn) {
        if (user.role === 'admin') dashboardUrl = 'dashboard-admin.html';
        else if (user.role === 'owner') dashboardUrl = 'dashboard-owner.html';
        else dashboardUrl = 'dashboard-user.html';
    }
    
    const isDark = document.body.classList.contains('dark-theme');
    const themeIcon = isDark ? '☀️' : '🌙';
    
    // Determine active menu item
    const path = window.location.pathname;
    const isHome = path.endsWith('index.html') || path.endsWith('/') ? 'active' : '';
    const isListing = path.endsWith('listing.html') ? 'active' : '';
    const isAbout = path.endsWith('about.html') ? 'active' : '';
    const isContact = path.endsWith('contact.html') ? 'active' : '';
    
    headerEl.innerHTML = `
        <div class="container navbar">
            <a href="index.html" class="logo">
                🚗 Ride Mitra
            </a>
            
            <nav>
                <ul class="nav-links" id="nav-links">
                    <li><a href="index.html" class="nav-link ${isHome}">Home</a></li>
                    <li><a href="listing.html" class="nav-link ${isListing}">Rent a Vehicle</a></li>
                    <li><a href="about.html" class="nav-link ${isAbout}">About Us</a></li>
                    <li><a href="contact.html" class="nav-link ${isContact}">Contact</a></li>
                </ul>
            </nav>
            
            <div class="nav-actions">
                <button class="icon-btn theme-toggle-btn" onclick="toggleTheme()" title="Toggle Theme">
                    <span class="theme-toggle-icon">${themeIcon}</span>
                </button>
                
                ${isLoggedIn ? `
                    <a href="${dashboardUrl}" class="btn btn-secondary btn-sm" style="display: inline-flex; align-items: center; gap: 6px;">
                        <img src="${user.avatar || 'https://api.dicebear.com/7.x/adventurer/svg?seed=user'}" style="width: 20px; height: 20px; border-radius: 50%;">
                        <span>Dashboard</span>
                    </a>
                    <button class="btn btn-primary btn-sm logout-btn">Logout</button>
                ` : `
                    <a href="login.html" class="btn btn-primary btn-sm">Login / Register</a>
                `}
                
                <button class="hamburger" id="hamburger-menu" aria-label="Toggle Menu">
                    <span></span>
                    <span></span>
                    <span></span>
                </button>
            </div>
        </div>
    `;
}

// Footer injection
function injectFooter() {
    const footerEl = document.getElementById('footer-container');
    if (!footerEl) return;
    
    footerEl.innerHTML = `
        <div class="container">
            <div class="footer-grid">
                <div class="footer-brand">
                    <a href="index.html" class="logo" style="margin-bottom: 15px; display: inline-block;">
                        🚗 Ride Mitra
                    </a>
                    <p>Nepal's premium peer-to-peer vehicle sharing marketplace. Book cars, bikes, and scooters directly from local owners in Kathmandu, Pokhara, and Lalitpur.</p>
                    <div class="footer-socials">
                        <a href="#" class="icon-btn">🌐</a>
                        <a href="#" class="icon-btn">📘</a>
                        <a href="#" class="icon-btn">📸</a>
                    </div>
                </div>
                <div>
                    <h4 class="footer-heading">Services</h4>
                    <ul class="footer-links">
                        <li><a href="listing.html?type=car">Car Rental</a></li>
                        <li><a href="listing.html?type=bike">Bike Rental</a></li>
                        <li><a href="listing.html?type=scooter">Scooter Rental</a></li>
                        <li><a href="login.html?tab=register&role=owner">List Your Vehicle</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="footer-heading">About Ride Mitra</h4>
                    <ul class="footer-links">
                        <li><a href="about.html">Our Story</a></li>
                        <li><a href="about.html#team">Meet the Team</a></li>
                        <li><a href="contact.html">Careers</a></li>
                        <li><a href="contact.html">Contact Us</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="footer-heading">Contact Details</h4>
                    <ul class="footer-links" style="color: var(--text-muted);">
                        <li>📍 Koteshwor, Kathmandu, Nepal</li>
                        <li>📞 +977-1-4600000</li>
                        <li>✉️ support@ridemitra.com</li>
                    </ul>
                </div>
            </div>
            <div class="footer-bottom">
                <div>&copy; 2026 Ride Mitra Private Limited. All Rights Reserved.</div>
                <div style="display: flex; gap: 20px;">
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms & Conditions</a>
                    <a href="#">Safety Guidelines</a>
                </div>
            </div>
        </div>
    `;
}

// Setup Mobile Menu toggle
function setupMobileMenu() {
    const hamburger = document.getElementById('hamburger-menu');
    const navLinks = document.getElementById('nav-links');
    
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            hamburger.classList.toggle('active');
        });
    }
}

// Setup Logout logic
function setupLogoutHandler() {
    document.body.addEventListener('click', (e) => {
        if (e.target.classList.contains('logout-btn') || e.target.closest('.logout-btn')) {
            Auth.logout();
            showToast('Logged out successfully', 'success');
        }
    });
}
