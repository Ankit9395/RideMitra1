// Ride Mitra Authentication Utilities

const Auth = {
    getCurrentUser() {
        const userStr = localStorage.getItem('ride_mitra_user');
        return userStr ? JSON.parse(userStr) : null;
    },
    
    setCurrentUser(user) {
        localStorage.setItem('ride_mitra_user', JSON.stringify(user));
    },
    
    logout() {
        localStorage.removeItem('ride_mitra_user');
        window.location.href = 'index.html';
    },
    
    isLoggedIn() {
        return this.getCurrentUser() !== null;
    },
    
    getUserRole() {
        const user = this.getCurrentUser();
        return user ? user.role : null;
    },
    
    isAdmin() {
        return this.getUserRole() === 'admin';
    },
    
    isOwner() {
        return this.getUserRole() === 'owner';
    },
    
    isRenter() {
        return this.getUserRole() === 'renter';
    },
    
    // Shield route for specific page types
    protectRoute(allowedRoles = []) {
        const user = this.getCurrentUser();
        if (!user) {
            // Not logged in
            window.location.href = 'login.html?redirect=' + encodeURIComponent(window.location.pathname + window.location.search);
            return false;
        }
        
        if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
            // Role not allowed
            if (user.role === 'admin') {
                window.location.href = 'dashboard-admin.html';
            } else if (user.role === 'owner') {
                window.location.href = 'dashboard-owner.html';
            } else {
                window.location.href = 'dashboard-user.html';
            }
            return false;
        }
        return true;
    },
    
    redirectIfLoggedIn() {
        const user = this.getCurrentUser();
        if (user) {
            if (user.role === 'admin') {
                window.location.href = 'dashboard-admin.html';
            } else if (user.role === 'owner') {
                window.location.href = 'dashboard-owner.html';
            } else {
                window.location.href = 'dashboard-user.html';
            }
        }
    }
};

export default Auth;
window.Auth = Auth; // Bind globally
