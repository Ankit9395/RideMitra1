-- Ride Mitra Database Schema and Seed Data (MySQL Version)

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(50) PRIMARY KEY,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  name VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL, -- 'renter', 'owner', 'admin'
  phone VARCHAR(20) NULL,
  avatar VARCHAR(255) NULL,
  earnings DECIMAL(10,2) DEFAULT 0.00,
  created_at DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS vehicles (
  id VARCHAR(50) PRIMARY KEY,
  owner_id VARCHAR(50) NOT NULL,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) NOT NULL, -- 'car', 'bike', 'scooter'
  brand VARCHAR(50) NOT NULL,
  model VARCHAR(50) NOT NULL,
  price_per_day DECIMAL(10,2) NOT NULL,
  location VARCHAR(100) NOT NULL,
  image TEXT NULL,
  description TEXT NULL,
  engine VARCHAR(50) NULL,
  fuel VARCHAR(20) NOT NULL, -- 'Petrol', 'Diesel', 'Electric'
  mileage VARCHAR(50) NULL,
  transmission VARCHAR(20) NULL, -- 'Manual', 'Automatic'
  rating DECIMAL(3,2) DEFAULT 5.00,
  available BOOLEAN DEFAULT TRUE,
  created_at DATE NOT NULL,
  FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS bookings (
  id VARCHAR(50) PRIMARY KEY,
  renter_id VARCHAR(50) NOT NULL,
  vehicle_id VARCHAR(50) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'completed', 'cancelled'
  payment_status VARCHAR(20) NOT NULL DEFAULT 'pending', -- 'pending', 'paid'
  created_at DATE NOT NULL,
  license_photo LONGTEXT NULL,
  citizenship_photo LONGTEXT NULL,
  FOREIGN KEY (renter_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS reviews (
  id VARCHAR(50) PRIMARY KEY,
  vehicle_id VARCHAR(50) NOT NULL,
  user_id VARCHAR(50) NOT NULL,
  rating INT NOT NULL,
  comment TEXT NULL,
  created_at DATE NOT NULL,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS wishlist (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id VARCHAR(50) NOT NULL,
  vehicle_id VARCHAR(50) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS contact_messages (
  id VARCHAR(50) PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL,
  role VARCHAR(20) NOT NULL,
  message TEXT NOT NULL,
  created_at DATE NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Data (using INSERT IGNORE to prevent duplicate errors on re-run)
INSERT IGNORE INTO users (id, email, password, name, role, phone, avatar, earnings, created_at) VALUES
('u1', 'renter@example.com', 'password', 'Rohan Sharma', 'renter', '+977-9851012345', 'https://api.dicebear.com/7.x/adventurer/svg?seed=Rohan', 0.00, '2026-05-01'),
('u2', 'owner@example.com', 'password', 'Anil Thapa', 'owner', '+977-9803054321', 'https://api.dicebear.com/7.x/adventurer/svg?seed=Anil', 28500.00, '2026-05-01'),
('u3', 'admin@example.com', 'password', 'Mitra Admin', 'admin', '+977-9800000000', 'https://api.dicebear.com/7.x/adventurer/svg?seed=Admin', 0.00, '2026-05-01'),
('u4', 'sthaankit222@gmail.com', 'Ankit123', 'Ankit Shrestha', 'admin', '+977-9800000222', 'https://api.dicebear.com/7.x/adventurer/svg?seed=AnkitAdmin', 0.00, '2026-05-01');

INSERT IGNORE INTO vehicles (id, owner_id, name, type, brand, model, price_per_day, location, image, description, engine, fuel, mileage, transmission, rating, available, created_at) VALUES
('v1', 'u2', 'Bajaj Pulsar NS 200', 'bike', 'Bajaj', '2022', 1500.00, 'Kathmandu', 'https://images.unsplash.com/photo-1568772585407-9361f9bf3a87?auto=format&fit=crop&q=80&w=600', 'High performance street sports bike, perfect for Kathmandu traffic and weekend getaways. Well maintained and regularly serviced.', '199.5 cc', 'Petrol', '35 km/l', 'Manual', 4.80, 1, '2026-05-15'),
('v2', 'u2', 'Hyundai Grand i10', 'car', 'Hyundai', '2021', 5000.00, 'Pokhara', 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&q=80&w=600', 'Compact hatchback, excellent fuel efficiency, easy handling, and spacious enough for 5 adults. Ideal for sightseeing in Pokhara.', '1197 cc', 'Petrol', '18 km/l', 'Manual', 4.50, 1, '2026-05-15'),
('v3', 'u2', 'Royal Enfield Classic 350', 'bike', 'Royal Enfield', '2023', 2500.00, 'Pokhara', 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&q=80&w=600', 'The classic cruiser. Ideal for long rides around Pokhara lakeside or highways. Heavy build, comfortable seat, and the iconic thump.', '349 cc', 'Petrol', '32 km/l', 'Manual', 4.90, 1, '2026-05-15'),
('v4', 'u2', 'Vespa SXL 100', 'scooter', 'Vespa', '2022', 1200.00, 'Lalitpur', 'https://images.unsplash.com/photo-1560969184-10fe8719e047?auto=format&fit=crop&q=80&w=600', 'Premium retro Italian scooter. Comfortable ride, excellent suspension, and eye-catching red body. Great for running errands in Patan.', '149.5 cc', 'Petrol', '40 km/l', 'Automatic', 4.60, 1, '2026-05-15'),
('v5', 'u2', 'Toyota Hilux Pickup', 'car', 'Toyota', '2020', 12000.00, 'Kathmandu', 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&q=80&w=600', 'Rugged double cabin 4x4 pickup truck. Excellent for off-road travel, trekking crew transport, or high-clearance mountain highway travel.', '2755 cc', 'Diesel', '11 km/l', 'Automatic', 4.70, 1, '2026-05-15'),
('v6', 'u2', 'BYD Atto 3 SUV', 'car', 'BYD', '2023', 7500.00, 'Kathmandu', 'https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&q=80&w=600', 'State-of-the-art electric SUV. Zero emissions, super quiet cabin, loaded with premium features, and 420 km range. The future of Nepalese roads.', '150 kW', 'Electric', '420 km range', 'Automatic', 5.00, 1, '2026-06-01');

INSERT IGNORE INTO bookings (id, renter_id, vehicle_id, start_date, end_date, total_price, status, payment_status, created_at) VALUES
('b1', 'u1', 'v1', '2026-06-01', '2026-06-03', 3000.00, 'completed', 'paid', '2026-05-30'),
('b2', 'u1', 'v3', '2026-06-08', '2026-06-10', 5000.00, 'approved', 'paid', '2026-06-04');

INSERT IGNORE INTO reviews (id, vehicle_id, user_id, rating, comment, created_at) VALUES
('r1', 'v1', 'u1', 5, 'Superb bike! Felt like new, tires had great grip, and the owner was very cooperative. Highly recommended for Kathmandu roads.', '2026-06-03'),
('r2', 'v3', 'u1', 5, 'Bullet runs smoothly. Rented it for a day trip to Sarangkot. Amazing experience!', '2026-06-05');

INSERT IGNORE INTO contact_messages (id, name, email, role, message, created_at) VALUES
('m1', 'Rohan Sharma', 'renter@example.com', 'renter', 'I love the Pulsar NS 200 rental options. Can you expand services to Pokhara lakeside?', '2026-06-16'),
('m2', 'Anil Thapa', 'owner@example.com', 'owner', 'Is there any commercial insurance plan provided by Ride Mitra for listed SUVs?', '2026-06-17');
