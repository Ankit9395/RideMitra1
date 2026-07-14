// Ride Mitra Centralized API Handler with Seamless LocalStorage Fallback

let API_BASE = 'php';
if (window.location.port === '5500' || window.location.port === '5501') {
    API_BASE = 'http://localhost/ride-mitra/php';
}

window.useLocalDbFallback = false;

// Check connection protocol to show active database mode
if (window.location.protocol === 'file:') {
    window.useLocalDbFallback = true;
    console.log("%c🔌 RIDE MITRA: Fallback Mode (LocalStorage Active - local file)", "color: #ef4444; font-weight: bold; font-size: 13px;");
} else if (window.location.port === '5500' || window.location.port === '5501') {
    console.log("%c🛢️ RIDE MITRA: Live Server Mode (Proxy to Python Backend on port 3000)", "color: #10b981; font-weight: bold; font-size: 13px;");
} else {
    console.log("%c🛢️ RIDE MITRA: Database Mode (SQLite3 Active)", "color: #10b981; font-weight: bold; font-size: 13px;");
}

function isConnectionError(err) {
    const msg = (err && err.message) ? err.message : '';
    return msg.includes('Failed to fetch') || 
           msg.includes('connection failure') || 
           msg.includes('HTTP error') || 
           msg.includes('Unexpected token') || 
           msg.includes('JSON.parse') || 
           msg.includes('is not valid JSON') || 
           msg.includes('Unexpected end') || 
           msg.includes('Failed to execute') || 
           window.location.protocol === 'file:' ||
           window.useLocalDbFallback === true;
}

async function apiRequest(endpoint, method = 'GET', data = null) {
    const url = `${API_BASE}/${endpoint}`;
    const options = {
        method: method,
        headers: {
            'Content-Type': 'application/json'
        }
    };

    // If simulating PATCH or DELETE via POST (highly compatible with simple web servers)
    if (method === 'PATCH' || method === 'DELETE') {
        options.method = 'POST';
        const separator = url.includes('?') ? '&' : '?';
        options.url = `${url}${separator}_method=${method}`;
    } else {
        options.url = url;
    }

    if (data && (options.method === 'POST' || method === 'POST')) {
        options.body = JSON.stringify(data);
    }

    try {
        const response = await fetch(options.url, options);
        const result = await response.json();
        
        if (!response.ok) {
            throw new Error(result.error || `HTTP error! status: ${response.status}`);
        }
        return result;
    } catch (error) {
        console.error(`API Error on ${endpoint}:`, error);
        throw error;
    }
}

// --- LOCAL STORAGE DATABASE SIMULATION ---

const SEED_USERS = [
    { id: 'u1', email: 'renter@example.com', password: 'password', name: 'Rohan Sharma', role: 'renter', phone: '+977-9851012345', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Rohan', earnings: 0.00, created_at: '2026-05-01' },
    { id: 'u2', email: 'owner@example.com', password: 'password', name: 'Anil Thapa', role: 'owner', phone: '+977-9803054321', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Anil', earnings: 28500.00, created_at: '2026-05-01' },
    { id: 'u3', email: 'admin@example.com', password: 'password', name: 'Mitra Admin', role: 'admin', phone: '+977-9800000000', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=Admin', earnings: 0.00, created_at: '2026-05-01' },
    { id: 'u4', email: 'sthaankit222@gmail.com', password: 'Ankit123', name: 'Ankit Shrestha', role: 'admin', phone: '+977-9800000222', avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=AnkitAdmin', earnings: 0.00, created_at: '2026-05-01' }
];

const SEED_VEHICLES = [
    {
        id: 'v1', ownerId: 'u2', name: 'Bajaj Pulsar NS 200', type: 'bike', brand: 'Bajaj', model: '2022',
        pricePerDay: 1500.00, location: 'Kathmandu', image: 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80&w=600',
        description: 'High performance street sports bike, perfect for Kathmandu traffic and weekend getaways. Well maintained and regularly serviced.',
        specifications: { engine: '199.5 cc', fuel: 'Petrol', mileage: '35 km/l', transmission: 'Manual' },
        rating: 4.8, available: true, createdAt: '2026-05-15'
    },
    {
        id: 'v2', ownerId: 'u2', name: 'Hyundai Grand i10', type: 'car', brand: 'Hyundai', model: '2021',
        pricePerDay: 5000.00, location: 'Pokhara', image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600',
        description: 'Compact hatchback, excellent fuel efficiency, easy handling, and spacious enough for 5 adults. Ideal for sightseeing in Pokhara.',
        specifications: { engine: '1197 cc', fuel: 'Petrol', mileage: '18 km/l', transmission: 'Manual' },
        rating: 4.5, available: true, createdAt: '2026-05-15'
    },
    {
        id: 'v3', ownerId: 'u2', name: 'Royal Enfield Classic 350', type: 'bike', brand: 'Royal Enfield', model: '2023',
        pricePerDay: 2500.00, location: 'Pokhara', image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=600',
        description: 'The classic cruiser. Ideal for long rides around Pokhara lakeside or highways. Heavy build, comfortable seat, and the iconic thump.',
        specifications: { engine: '349 cc', fuel: 'Petrol', mileage: '32 km/l', transmission: 'Manual' },
        rating: 4.9, available: true, createdAt: '2026-05-15'
    },
    {
        id: 'v4', ownerId: 'u2', name: 'Vespa SXL 150', type: 'scooter', brand: 'Vespa', model: '2022',
        pricePerDay: 1200.00, location: 'Lalitpur', image: 'https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&q=80&w=600',
        description: 'Premium retro Italian scooter. Comfortable ride, excellent suspension, and eye-catching red body. Great for running errands in Patan.',
        specifications: { engine: '149.5 cc', fuel: 'Petrol', mileage: '40 km/l', transmission: 'Automatic' },
        rating: 4.6, available: true, createdAt: '2026-05-15'
    },
    {
        id: 'v5', ownerId: 'u2', name: 'Toyota Hilux Pickup', type: 'car', brand: 'Toyota', model: '2020',
        pricePerDay: 12000.00, location: 'Kathmandu', image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600',
        description: 'Rugged double cabin 4x4 pickup truck. Excellent for off-road travel, trekking crew transport, or high-clearance mountain highway travel.',
        specifications: { engine: '2755 cc', fuel: 'Diesel', mileage: '11 km/l', transmission: 'Automatic' },
        rating: 4.7, available: true, createdAt: '2026-05-15'
    },
    {
        id: 'v6', ownerId: 'u2', name: 'BYD Atto 3 SUV', type: 'car', brand: 'BYD', model: '2023',
        pricePerDay: 7500.00, location: 'Kathmandu', image: 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=600',
        description: 'State-of-the-art electric SUV. Zero emissions, super quiet cabin, loaded with premium features, and 420 km range. The future of Nepalese roads.',
        specifications: { engine: '150 kW', fuel: 'Electric', mileage: '420 km range', transmission: 'Automatic' },
        rating: 5.0, available: true, createdAt: '2026-06-01'
    }
];

const SEED_BOOKINGS = [
    { id: 'b1', renterId: 'u1', vehicleId: 'v1', startDate: '2026-06-01', endDate: '2026-06-03', totalPrice: 3000.00, status: 'completed', paymentStatus: 'paid', createdAt: '2026-05-30' },
    { id: 'b2', renterId: 'u1', vehicleId: 'v3', startDate: '2026-06-08', endDate: '2026-06-10', totalPrice: 5000.00, status: 'approved', paymentStatus: 'paid', createdAt: '2026-06-04' }
];

const SEED_REVIEWS = [
    { id: 'r1', vehicleId: 'v1', userId: 'u1', rating: 5, comment: 'Superb bike! Felt like new, tires had great grip, and the owner was very cooperative. Highly recommended for Kathmandu roads.', createdAt: '2026-06-03' },
    { id: 'r2', vehicleId: 'v3', userId: 'u1', rating: 5, comment: 'Bullet runs smoothly. Rented it for a day trip to Sarangkot. Amazing experience!', createdAt: '2026-06-05' }
];

const SEED_WISHLIST = [];

const SEED_CONTACT_MESSAGES = [
    { id: 'm1', name: 'Rohan Sharma', email: 'renter@example.com', role: 'renter', message: 'I love the Pulsar NS 200 rental options. Can you expand services to Pokhara lakeside?', createdAt: '2026-06-16' },
    { id: 'm2', name: 'Anil Thapa', email: 'owner@example.com', role: 'owner', message: 'Is there any commercial insurance plan provided by Ride Mitra for listed SUVs?', createdAt: '2026-06-17' }
];

const localDb = {
    initialized: false,
    init() {
        if (this.initialized) return;
        if (!localStorage.getItem('rm_users')) {
            localStorage.setItem('rm_users', JSON.stringify(SEED_USERS));
        } else {
            const users = JSON.parse(localStorage.getItem('rm_users'));
            if (!users.some(u => u.email.toLowerCase() === 'sthaankit222@gmail.com')) {
                users.push({
                    id: 'u4',
                    email: 'sthaankit222@gmail.com',
                    password: 'Ankit123',
                    name: 'Ankit Shrestha',
                    role: 'admin',
                    phone: '+977-9800000222',
                    avatar: 'https://api.dicebear.com/7.x/adventurer/svg?seed=AnkitAdmin',
                    earnings: 0.00,
                    created_at: '2026-05-01'
                });
                localStorage.setItem('rm_users', JSON.stringify(users));
            }
        }
        if (!localStorage.getItem('rm_vehicles')) {
            localStorage.setItem('rm_vehicles', JSON.stringify(SEED_VEHICLES));
        }
        if (!localStorage.getItem('rm_bookings')) {
            localStorage.setItem('rm_bookings', JSON.stringify(SEED_BOOKINGS));
        }
        if (!localStorage.getItem('rm_reviews')) {
            localStorage.setItem('rm_reviews', JSON.stringify(SEED_REVIEWS));
        }
        if (!localStorage.getItem('rm_wishlist')) {
            localStorage.setItem('rm_wishlist', JSON.stringify(SEED_WISHLIST));
        }
        if (!localStorage.getItem('rm_contact_messages')) {
            localStorage.setItem('rm_contact_messages', JSON.stringify(SEED_CONTACT_MESSAGES));
        }
        this.initialized = true;
    },
    getUsers() { this.init(); return JSON.parse(localStorage.getItem('rm_users')); },
    saveUsers(users) { localStorage.setItem('rm_users', JSON.stringify(users)); },
    getVehicles() { this.init(); return JSON.parse(localStorage.getItem('rm_vehicles')); },
    saveVehicles(veh) { localStorage.setItem('rm_vehicles', JSON.stringify(veh)); },
    getBookings() { this.init(); return JSON.parse(localStorage.getItem('rm_bookings')); },
    saveBookings(b) { localStorage.setItem('rm_bookings', JSON.stringify(b)); },
    getReviews() { this.init(); return JSON.parse(localStorage.getItem('rm_reviews')); },
    saveReviews(r) { localStorage.setItem('rm_reviews', JSON.stringify(r)); },
    getWishlist() { this.init(); return JSON.parse(localStorage.getItem('rm_wishlist')); },
    saveWishlist(w) { localStorage.setItem('rm_wishlist', JSON.stringify(w)); },
    getContactMessages() { this.init(); return JSON.parse(localStorage.getItem('rm_contact_messages')); },
    saveContactMessages(m) { localStorage.setItem('rm_contact_messages', JSON.stringify(m)); }
};

const localAPI = {
    async login(email, password) {
        const users = localDb.getUsers();
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (!user || user.password !== password) {
            throw new Error("Invalid email or password");
        }
        const cleanUser = { ...user };
        delete cleanUser.password;
        return { message: "Login successful (offline)", user: cleanUser };
    },

    async register(name, email, password, role, phone) {
        if (role !== 'renter' && role !== 'owner') {
            throw new Error("Invalid role. Must be 'renter' or 'owner'");
        }
        const users = localDb.getUsers();
        if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
            throw new Error("Email is already registered");
        }
        const newUser = {
            id: 'u_' + Math.random().toString(36).substr(2, 9),
            name,
            email: email.toLowerCase(),
            password,
            role,
            phone,
            avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(name)}`,
            earnings: 0.00,
            created_at: new Date().toISOString().split('T')[0]
        };
        users.push(newUser);
        localDb.saveUsers(users);
        const cleanUser = { ...newUser };
        delete cleanUser.password;
        return { message: "Registration successful (offline)", user: cleanUser };
    },

    async getVehicles(filters = {}) {
        let vehicles = localDb.getVehicles();
        if (filters.ownerId) {
            vehicles = vehicles.filter(v => v.ownerId === filters.ownerId);
        }
        if (filters.location) {
            vehicles = vehicles.filter(v => v.location.toLowerCase().includes(filters.location.toLowerCase()));
        }
        if (filters.type && filters.type !== 'all') {
            vehicles = vehicles.filter(v => v.type === filters.type);
        }
        if (filters.fuel && filters.fuel !== 'all') {
            vehicles = vehicles.filter(v => v.specifications.fuel.toLowerCase() === filters.fuel.toLowerCase());
        }
        if (filters.minPrice) {
            vehicles = vehicles.filter(v => v.pricePerDay >= parseFloat(filters.minPrice));
        }
        if (filters.maxPrice) {
            vehicles = vehicles.filter(v => v.pricePerDay <= parseFloat(filters.maxPrice));
        }
        if (filters.search) {
            const query = filters.search.toLowerCase();
            vehicles = vehicles.filter(v => 
                v.name.toLowerCase().includes(query) || 
                v.brand.toLowerCase().includes(query) || 
                v.description.toLowerCase().includes(query)
            );
        }
        return vehicles;
    },

    async getVehicleById(id) {
        const vehicles = localDb.getVehicles();
        const vehicle = vehicles.find(v => v.id === id);
        if (!vehicle) throw new Error("Vehicle not found");
        
        const users = localDb.getUsers();
        const owner = users.find(u => u.id === vehicle.ownerId);
        const cleanOwner = owner ? { ...owner } : null;
        if (cleanOwner) delete cleanOwner.password;

        const reviews = localDb.getReviews().filter(r => r.vehicleId === id);
        const enrichedReviews = reviews.map(r => {
            const u = users.find(usr => usr.id === r.userId);
            return { ...r, userName: u ? u.name : "Unknown User" };
        });

        return {
            ...vehicle,
            owner: cleanOwner,
            reviews: enrichedReviews
        };
    },

    async addVehicle(data) {
        const vehicles = localDb.getVehicles();
        const newVehicle = {
            id: 'v_' + Math.random().toString(36).substr(2, 9),
            ownerId: data.ownerId,
            name: data.name,
            type: data.type,
            brand: data.brand,
            model: data.model || new Date().getFullYear().toString(),
            pricePerDay: parseFloat(data.pricePerDay),
            location: data.location,
            image: data.image || (data.type === 'car' 
                ? 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=600'
                : 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=600'),
            description: data.description || 'No description provided.',
            specifications: {
                engine: data.specifications?.engine || 'N/A',
                fuel: data.specifications?.fuel || 'Petrol',
                mileage: data.specifications?.mileage || 'N/A',
                transmission: data.specifications?.transmission || 'Manual'
            },
            rating: 5.0,
            available: true,
            createdAt: new Date().toISOString().split('T')[0]
        };
        vehicles.push(newVehicle);
        localDb.saveVehicles(vehicles);
        return { message: "Vehicle listed successfully (offline)", vehicle: newVehicle };
    },

    async updateVehicle(id, data) {
        const vehicles = localDb.getVehicles();
        const idx = vehicles.findIndex(v => v.id === id);
        if (idx === -1) throw new Error("Vehicle not found");
        
        const v = vehicles[idx];
        if (data.available !== undefined) v.available = data.available;
        if (data.pricePerDay !== undefined) v.pricePerDay = parseFloat(data.pricePerDay);
        if (data.name !== undefined) v.name = data.name;
        if (data.brand !== undefined) v.brand = data.brand;
        if (data.location !== undefined) v.location = data.location;
        if (data.description !== undefined) v.description = data.description;
        
        if (data.specifications) {
            v.specifications = { ...v.specifications, ...data.specifications };
        }
        vehicles[idx] = v;
        localDb.saveVehicles(vehicles);
        return { message: "Vehicle updated successfully (offline)", vehicle: v };
    },

    async getBookings({ renterId = '', ownerId = '' } = {}) {
        const bookings = localDb.getBookings();
        const vehicles = localDb.getVehicles();
        const users = localDb.getUsers();
        
        let filtered = bookings;
        if (renterId) {
            filtered = filtered.filter(b => b.renterId === renterId);
        } else if (ownerId) {
            filtered = filtered.filter(b => {
                const v = vehicles.find(veh => veh.id === b.vehicleId);
                return v && v.ownerId === ownerId;
            });
        }

        return filtered.map(b => {
            const v = vehicles.find(veh => veh.id === b.vehicleId);
            const r = users.find(usr => usr.id === b.renterId);
            return {
                ...b,
                vehicleName: v ? v.name : 'Unknown Vehicle',
                vehicleBrand: v ? v.brand : 'Unknown Brand',
                vehicleImage: v ? v.image : '',
                pricePerDay: v ? v.pricePerDay : 0,
                renterName: r ? r.name : 'Unknown Renter',
                renterEmail: r ? r.email : '',
                renterPhone: r ? r.phone : ''
            };
        });
    },

    async createBooking(data) {
        const bookings = localDb.getBookings();
        const vehicles = localDb.getVehicles();
        const v = vehicles.find(veh => veh.id === data.vehicleId);
        if (!v) throw new Error("Vehicle does not exist");
        if (!v.available) throw new Error("Vehicle is currently unavailable");

        const overlap = bookings.some(b => 
            b.vehicleId === data.vehicleId && 
            b.status === 'approved' && 
            ((b.startDate <= data.endDate && b.endDate >= data.startDate) || 
             (b.startDate <= data.startDate && b.endDate >= data.endDate))
        );
        if (overlap) throw new Error("Vehicle is already booked and approved for these dates");

        const newBooking = {
            id: 'b_' + Math.random().toString(36).substr(2, 9),
            renterId: data.renterId,
            vehicleId: data.vehicleId,
            startDate: data.startDate,
            endDate: data.endDate,
            totalPrice: parseFloat(data.totalPrice),
            licensePhoto: data.licensePhoto || '',
            citizenshipPhoto: data.citizenshipPhoto || '',
            status: 'pending',
            paymentStatus: 'pending',
            createdAt: new Date().toISOString().split('T')[0]
        };
        bookings.push(newBooking);
        localDb.saveBookings(bookings);
        return { message: "Booking created successfully (offline)", booking: newBooking };
    },

    async updateBooking(id, statusData) {
        const bookings = localDb.getBookings();
        const idx = bookings.findIndex(b => b.id === id);
        if (idx === -1) throw new Error("Booking not found");

        const b = bookings[idx];
        const oldStatus = b.status;

        if (statusData.status) b.status = statusData.status;
        if (statusData.paymentStatus) b.paymentStatus = statusData.paymentStatus;

        bookings[idx] = b;
        localDb.saveBookings(bookings);

        if (statusData.status === 'completed' && oldStatus !== 'completed') {
            const vehicles = localDb.getVehicles();
            const v = vehicles.find(veh => veh.id === b.vehicleId);
            if (v) {
                const users = localDb.getUsers();
                const ownerIdx = users.findIndex(u => u.id === v.ownerId);
                if (ownerIdx !== -1) {
                    users[ownerIdx].earnings = parseFloat(users[ownerIdx].earnings) + parseFloat(b.totalPrice);
                    localDb.saveUsers(users);
                }
            }
        }
        return { message: "Booking updated successfully (offline)", booking: b };
    },

    async deleteBooking(bookingId) {
        let bookings = localDb.getBookings();
        bookings = bookings.filter(b => b.id !== bookingId);
        localDb.saveBookings(bookings);
        return { message: "Booking deleted successfully (offline)" };
    },

    async getWishlist(userId) {
        const wishlist = localDb.getWishlist();
        const vehicles = localDb.getVehicles();
        const vehicleIds = wishlist.filter(w => w.userId === userId).map(w => w.vehicleId);
        return vehicles.filter(v => vehicleIds.includes(v.id));
    },

    async toggleWishlist(userId, vehicleId) {
        const wishlist = localDb.getWishlist();
        const idx = wishlist.findIndex(w => w.userId === userId && w.vehicleId === vehicleId);
        if (idx !== -1) {
            wishlist.splice(idx, 1);
            localDb.saveWishlist(wishlist);
            return { message: "Removed from wishlist (offline)", inWishlist: false };
        } else {
            wishlist.push({ userId, vehicleId, createdAt: new Date().toISOString() });
            localDb.saveWishlist(wishlist);
            return { message: "Added to wishlist (offline)", inWishlist: true };
        }
    },

    async submitReview(data) {
        const reviews = localDb.getReviews();
        const newReview = {
            id: 'r_' + Math.random().toString(36).substr(2, 9),
            vehicleId: data.vehicleId,
            userId: data.userId,
            rating: parseInt(data.rating),
            comment: data.comment,
            createdAt: new Date().toISOString().split('T')[0]
        };
        reviews.push(newReview);
        localDb.saveReviews(reviews);

        const vehicleReviews = reviews.filter(r => r.vehicleId === data.vehicleId);
        const avg = vehicleReviews.reduce((sum, r) => sum + r.rating, 0) / vehicleReviews.length;

        const vehicles = localDb.getVehicles();
        const vIdx = vehicles.findIndex(veh => veh.id === data.vehicleId);
        if (vIdx !== -1) {
            vehicles[vIdx].rating = Math.round(avg * 10) / 10;
            localDb.saveVehicles(vehicles);
        }

        const users = localDb.getUsers();
        const u = users.find(usr => usr.id === data.userId);

        return {
            message: "Review submitted successfully (offline)",
            review: { ...newReview, userName: u ? u.name : "Unknown User" },
            newVehicleRating: Math.round(avg * 10) / 10
        };
    },

    async processPayment(data) {
        const bookings = localDb.getBookings();
        const idx = bookings.findIndex(b => b.id === data.bookingId);
        if (idx === -1) throw new Error("Booking not found");

        const b = bookings[idx];
        if (b.paymentStatus === 'paid') throw new Error("Booking is already paid");

        // Validate phone format (starts with 9, 10 digits) and PIN (exactly 4 digits)
        const phoneRegex = /^9\d{9}$/;
        const pinRegex = /^\d{4}$/;
        if (!phoneRegex.test(data.phoneNumber) || !pinRegex.test(data.pin)) {
            throw new Error("Payment Authorization Failed: Invalid gateway phone number or PIN. Booking remains PENDING.");
        }

        // Simulate eSewa Wallet Balance check
        let balance = localStorage.getItem('esewa_balance');
        if (balance === null) {
            balance = 100000; // default Rs. 100,000
            localStorage.setItem('esewa_balance', balance);
        } else {
            balance = parseFloat(balance);
        }

        const requiredAmt = parseFloat(data.amount);
        if (balance < requiredAmt) {
            throw new Error(`Payment Failed: Insufficient eSewa wallet balance. Required: Rs. ${requiredAmt.toLocaleString()}, Available: Rs. ${balance.toLocaleString()}. Booking remains PENDING.`);
        }

        // Deduct balance on successful transaction
        balance -= requiredAmt;
        localStorage.setItem('esewa_balance', balance);

        b.paymentStatus = 'paid';
        b.status = 'approved';
        bookings[idx] = b;
        localDb.saveBookings(bookings);

        const txnId = data.paymentMethod.toUpperCase().substr(0,1) + "TXN" + Math.floor(10000000 + Math.random() * 90000000);
        return {
            message: "Payment successful (offline)",
            transactionId: txnId,
            paymentMethod: data.paymentMethod,
            amount: data.amount,
            bookingId: data.bookingId,
            status: "approved",
            paymentStatus: "paid"
        };
    },

    async getAdminData() {
        const users = localDb.getUsers().map(u => {
            const uClean = { ...u };
            delete uClean.password;
            return uClean;
        });
        const vehicles = localDb.getVehicles().map(v => {
            const usersList = localDb.getUsers();
            const owner = usersList.find(usr => usr.id === v.ownerId);
            return { ...v, ownerName: owner ? owner.name : 'Unknown Owner' };
        });
        const bookings = await this.getBookings();

        const totalRevenue = bookings.filter(b => b.paymentStatus === 'paid').reduce((sum, b) => sum + b.totalPrice, 0);
        const totalOwners = users.filter(u => u.role === 'owner').length;
        const totalRenters = users.filter(u => u.role === 'renter').length;

        const reviews = localDb.getReviews().map(r => {
            const reviewer = users.find(usr => usr.id === r.userId);
            const vehicle = vehicles.find(v => v.id === r.vehicleId);
            return {
                ...r,
                userName: reviewer ? reviewer.name : 'Unknown User',
                userRole: reviewer ? reviewer.role : 'renter',
                vehicleName: vehicle ? vehicle.name : 'Unknown Vehicle'
            };
        });

        const contactMessages = localDb.getContactMessages();

        return {
            stats: {
                totalUsers: users.length,
                totalOwners,
                totalRenters,
                totalVehicles: vehicles.length,
                totalBookings: bookings.length,
                totalRevenue
            },
            users,
            vehicles,
            bookings,
            reviews,
            contactMessages
        };
    },

    async deleteUser(userId) {
        let users = localDb.getUsers();
        users = users.filter(u => u.id !== userId);
        localDb.saveUsers(users);

        let vehicles = localDb.getVehicles();
        const deletedVehicles = vehicles.filter(v => v.ownerId === userId).map(v => v.id);
        vehicles = vehicles.filter(v => v.ownerId !== userId);
        localDb.saveVehicles(vehicles);

        let bookings = localDb.getBookings();
        bookings = bookings.filter(b => b.renterId !== userId && !deletedVehicles.includes(b.vehicleId));
        localDb.saveBookings(bookings);

        let reviews = localDb.getReviews();
        reviews = reviews.filter(r => r.userId !== userId && !deletedVehicles.includes(r.vehicleId));
        localDb.saveReviews(reviews);

        return { message: "User deleted successfully (offline)" };
    },

    async deleteVehicle(vehicleId) {
        let vehicles = localDb.getVehicles();
        vehicles = vehicles.filter(v => v.id !== vehicleId);
        localDb.saveVehicles(vehicles);

        let bookings = localDb.getBookings();
        bookings = bookings.filter(b => b.vehicleId !== vehicleId);
        localDb.saveBookings(bookings);

        let reviews = localDb.getReviews();
        reviews = reviews.filter(r => r.vehicleId !== vehicleId);
        localDb.saveReviews(reviews);

        return { message: "Vehicle listing deleted successfully (offline)" };
    },

    async updateUserRole(userId, role) {
        const users = localDb.getUsers();
        const idx = users.findIndex(u => u.id === userId);
        if (idx === -1) throw new Error("User not found");

        users[idx].role = role;
        localDb.saveUsers(users);
        return { message: "User role updated successfully (offline)" };
    },
    
    async deleteReview(reviewId) {
        let reviews = localDb.getReviews();
        reviews = reviews.filter(r => r.id !== reviewId);
        localDb.saveReviews(reviews);
        return { message: "Review deleted successfully (offline)" };
    },

    async submitContactMessage(data) {
        const messages = localDb.getContactMessages();
        const newMessage = {
            id: 'm_' + Math.random().toString(36).substr(2, 9),
            name: data.name,
            email: data.email,
            role: data.role || 'visitor',
            message: data.message,
            createdAt: new Date().toISOString().split('T')[0]
        };
        messages.push(newMessage);
        localDb.saveContactMessages(messages);
        return { message: "Message sent successfully (offline)", messageId: newMessage.id };
    },

    async deleteContactMessage(messageId) {
        let messages = localDb.getContactMessages();
        messages = messages.filter(m => m.id !== messageId);
        localDb.saveContactMessages(messages);
        return { message: "Message deleted successfully (offline)" };
    }
};

const API = {
    // Authentication
    async login(email, password) {
        if (window.useLocalDbFallback) return localAPI.login(email, password);
        try {
            return await apiRequest('login.php', 'POST', { email, password });
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.login(email, password);
            }
            throw err;
        }
    },
    
    async register(name, email, password, role, phone) {
        if (window.useLocalDbFallback) return localAPI.register(name, email, password, role, phone);
        try {
            return await apiRequest('register.php', 'POST', { name, email, password, role, phone });
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.register(name, email, password, role, phone);
            }
            throw err;
        }
    },
    
    // Vehicles
    async getVehicles(filters = {}) {
        if (window.useLocalDbFallback) return localAPI.getVehicles(filters);
        try {
            const queryParams = new URLSearchParams();
            for (const [key, value] of Object.entries(filters)) {
                if (value !== undefined && value !== null && value !== '') {
                    queryParams.append(key, value);
                }
            }
            const queryString = queryParams.toString();
            const endpoint = `vehicles.php${queryString ? '?' + queryString : ''}`;
            return await apiRequest(endpoint, 'GET');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.getVehicles(filters);
            }
            throw err;
        }
    },
    
    async getVehicleById(id) {
        if (window.useLocalDbFallback) return localAPI.getVehicleById(id);
        try {
            return await apiRequest(`vehicles.php?id=${id}`, 'GET');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.getVehicleById(id);
            }
            throw err;
        }
    },
    
    async addVehicle(vehicleData) {
        if (window.useLocalDbFallback) return localAPI.addVehicle(vehicleData);
        try {
            return await apiRequest('vehicles.php', 'POST', vehicleData);
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.addVehicle(vehicleData);
            }
            throw err;
        }
    },
    
    async updateVehicle(id, vehicleData) {
        if (window.useLocalDbFallback) return localAPI.updateVehicle(id, vehicleData);
        try {
            return await apiRequest(`vehicles.php?id=${id}`, 'PATCH', vehicleData);
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.updateVehicle(id, vehicleData);
            }
            throw err;
        }
    },
    
    // Bookings
    async getBookings(params = {}) {
        if (window.useLocalDbFallback) return localAPI.getBookings(params);
        try {
            const queryParams = new URLSearchParams();
            if (params.renterId) queryParams.append('renterId', params.renterId);
            if (params.ownerId) queryParams.append('ownerId', params.ownerId);
            
            const queryString = queryParams.toString();
            const endpoint = `bookings.php${queryString ? '?' + queryString : ''}`;
            return await apiRequest(endpoint, 'GET');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.getBookings(params);
            }
            throw err;
        }
    },
    
    async createBooking(bookingData) {
        if (window.useLocalDbFallback) return localAPI.createBooking(bookingData);
        try {
            return await apiRequest('bookings.php', 'POST', bookingData);
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.createBooking(bookingData);
            }
            throw err;
        }
    },
    
    async updateBooking(id, statusData) {
        if (window.useLocalDbFallback) return localAPI.updateBooking(id, statusData);
        try {
            return await apiRequest(`bookings.php?id=${id}`, 'PATCH', statusData);
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.updateBooking(id, statusData);
            }
            throw err;
        }
    },
    
    async deleteBooking(id) {
        if (window.useLocalDbFallback) return localAPI.deleteBooking(id);
        try {
            return await apiRequest(`bookings.php?id=${id}`, 'DELETE');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.deleteBooking(id);
            }
            throw err;
        }
    },
    
    // Wishlist
    async getWishlist(userId) {
        if (window.useLocalDbFallback) return localAPI.getWishlist(userId);
        try {
            return await apiRequest(`wishlist.php?userId=${userId}`, 'GET');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.getWishlist(userId);
            }
            throw err;
        }
    },
    
    async toggleWishlist(userId, vehicleId) {
        if (window.useLocalDbFallback) return localAPI.toggleWishlist(userId, vehicleId);
        try {
            return await apiRequest('wishlist.php', 'POST', { userId, vehicleId });
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.toggleWishlist(userId, vehicleId);
            }
            throw err;
        }
    },
    
    // Reviews
    async submitReview(reviewData) {
        if (window.useLocalDbFallback) return localAPI.submitReview(reviewData);
        try {
            return await apiRequest('reviews.php', 'POST', reviewData);
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.submitReview(reviewData);
            }
            throw err;
        }
    },
    
    // Payments
    async processPayment(paymentData) {
        if (window.useLocalDbFallback) return localAPI.processPayment(paymentData);
        try {
            return await apiRequest('payment.php', 'POST', paymentData);
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.processPayment(paymentData);
            }
            throw err;
        }
    },
    
    // Admin Management
    async getAdminData() {
        if (window.useLocalDbFallback) return localAPI.getAdminData();
        try {
            return await apiRequest('admin.php', 'GET');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.getAdminData();
            }
            throw err;
        }
    },
    
    async deleteUser(userId) {
        if (window.useLocalDbFallback) return localAPI.deleteUser(userId);
        try {
            return await apiRequest(`admin.php?action=deleteUser&id=${userId}`, 'DELETE');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.deleteUser(userId);
            }
            throw err;
        }
    },
    
    async deleteVehicle(vehicleId) {
        if (window.useLocalDbFallback) return localAPI.deleteVehicle(vehicleId);
        try {
            return await apiRequest(`admin.php?action=deleteVehicle&id=${vehicleId}`, 'DELETE');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.deleteVehicle(vehicleId);
            }
            throw err;
        }
    },
    
    async updateUserRole(userId, role) {
        if (window.useLocalDbFallback) return localAPI.updateUserRole(userId, role);
        try {
            return await apiRequest(`admin.php?action=updateUserRole&id=${userId}`, 'PATCH', { role });
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.updateUserRole(userId, role);
            }
            throw err;
        }
    },
    
    async deleteReview(reviewId) {
        if (window.useLocalDbFallback) return localAPI.deleteReview(reviewId);
        try {
            return await apiRequest(`admin.php?action=deleteReview&id=${reviewId}`, 'DELETE');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.deleteReview(reviewId);
            }
            throw err;
        }
    },
    
    async submitContactMessage(data) {
        if (window.useLocalDbFallback) return localAPI.submitContactMessage(data);
        try {
            return await apiRequest('contact.php', 'POST', data);
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.submitContactMessage(data);
            }
            throw err;
        }
    },
    
    async deleteContactMessage(messageId) {
        if (window.useLocalDbFallback) return localAPI.deleteContactMessage(messageId);
        try {
            return await apiRequest(`admin.php?action=deleteContactMessage&id=${messageId}`, 'DELETE');
        } catch (err) {
            if (isConnectionError(err)) {
                window.useLocalDbFallback = true;
                console.warn("API Server unreachable. Falling back to Local Storage DB.");
                return localAPI.deleteContactMessage(messageId);
            }
            throw err;
        }
    }
};

export default API;
window.API = API; // Bind globally as well
