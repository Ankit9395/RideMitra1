<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

// Handle PATCH or DELETE simulation if sent via POST
if ($method === 'POST' && isset($_GET['_method'])) {
    $simMethod = strtoupper($_GET['_method']);
    if ($simMethod === 'PATCH' || $simMethod === 'DELETE') {
        $method = $simMethod;
    }
}

$pdo = getDBConnection();

if ($method === 'GET') {
    // 1. GET bookings
    try {
        $renterId = isset($_GET['renterId']) ? $_GET['renterId'] : '';
        $ownerId = isset($_GET['ownerId']) ? $_GET['ownerId'] : '';
        
        $sql = "SELECT b.id, b.renter_id AS renterId, b.vehicle_id AS vehicleId, 
                       b.start_date AS startDate, b.end_date AS endDate, 
                       b.total_price AS totalPrice, b.status, b.payment_status AS paymentStatus, 
                       b.created_at AS createdAt, b.license_photo AS licensePhoto, b.citizenship_photo AS citizenshipPhoto,
                       v.name AS vehicleName, v.brand AS vehicleBrand, v.image AS vehicleImage, v.price_per_day AS pricePerDay,
                       u.name AS renterName, u.email AS renterEmail, u.phone AS renterPhone
                FROM bookings b
                JOIN vehicles v ON b.vehicle_id = v.id
                JOIN users u ON b.renter_id = u.id";
        
        $params = [];
        
        if (!empty($renterId)) {
            $sql .= " WHERE b.renter_id = ?";
            $params[] = $renterId;
        } elseif (!empty($ownerId)) {
            $sql .= " WHERE v.owner_id = ?";
            $params[] = $ownerId;
        }
        
        $sql .= " ORDER BY b.created_at DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $bookings = $stmt->fetchAll();
        
        // Format numeric properties
        foreach ($bookings as &$b) {
            $b['totalPrice'] = floatval($b['totalPrice']);
            $b['pricePerDay'] = floatval($b['pricePerDay']);
        }
        
        sendResponse($bookings);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
elseif ($method === 'POST') {
    // 2. POST create booking
    $input = getJsonInput();
    
    $renterId = isset($input['renterId']) ? $input['renterId'] : '';
    $vehicleId = isset($input['vehicleId']) ? $input['vehicleId'] : '';
    $startDate = isset($input['startDate']) ? $input['startDate'] : '';
    $endDate = isset($input['endDate']) ? $input['endDate'] : '';
    $totalPrice = isset($input['totalPrice']) ? floatval($input['totalPrice']) : 0.0;
    $licensePhoto = isset($input['licensePhoto']) ? $input['licensePhoto'] : '';
    $citizenshipPhoto = isset($input['citizenshipPhoto']) ? $input['citizenshipPhoto'] : '';
    
    if (empty($renterId) || empty($vehicleId) || empty($startDate) || empty($endDate) || $totalPrice <= 0 || empty($licensePhoto) || empty($citizenshipPhoto)) {
        sendResponse(["error" => "Missing required booking parameters (including driver license and citizenship photos)"], 400);
    }
    
    try {
        // Check if vehicle exists and is available
        $vehStmt = $pdo->prepare("SELECT price_per_day, available, owner_id FROM vehicles WHERE id = ?");
        $vehStmt->execute([$vehicleId]);
        $vehicle = $vehStmt->fetch();
        
        if (!$vehicle) {
            sendResponse(["error" => "Vehicle does not exist"], 404);
        }
        
        if (!$vehicle['available']) {
            sendResponse(["error" => "Vehicle is currently marked as unavailable by the owner"], 400);
        }
        
        // Double-check renter is not booking their own vehicle
        if ($vehicle['owner_id'] === $renterId) {
            sendResponse(["error" => "Owners cannot book their own vehicles"], 400);
        }
        
        // Check for booking date overlap with APPROVED bookings
        $overlapStmt = $pdo->prepare("
            SELECT COUNT(*) FROM bookings 
            WHERE vehicle_id = ? 
              AND status = 'approved' 
              AND ((start_date <= ? AND end_date >= ?) OR (start_date <= ? AND end_date >= ?))
        ");
        $overlapStmt->execute([$vehicleId, $endDate, $startDate, $startDate, $endDate]);
        if ($overlapStmt->fetchColumn() > 0) {
            sendResponse(["error" => "Vehicle is already booked and approved for these dates"], 400);
        }
        
        $bookingId = generateId('b');
        $createdAt = date('Y-m-d');
        
        $insertStmt = $pdo->prepare("
            INSERT INTO bookings (id, renter_id, vehicle_id, start_date, end_date, total_price, status, payment_status, created_at, license_photo, citizenship_photo)
            VALUES (?, ?, ?, ?, ?, ?, 'pending', 'pending', ?, ?, ?)
        ");
        
        $insertStmt->execute([
            $bookingId,
            $renterId,
            $vehicleId,
            $startDate,
            $endDate,
            $totalPrice,
            $createdAt,
            $licensePhoto,
            $citizenshipPhoto
        ]);
        
        $newBooking = [
            "id" => $bookingId,
            "renterId" => $renterId,
            "vehicleId" => $vehicleId,
            "startDate" => $startDate,
            "endDate" => $endDate,
            "totalPrice" => $totalPrice,
            "licensePhoto" => $licensePhoto,
            "citizenshipPhoto" => $citizenshipPhoto,
            "status" => "pending",
            "paymentStatus" => "pending",
            "createdAt" => $createdAt
        ];
        
        sendResponse([
            "message" => "Booking created successfully",
            "booking" => $newBooking
        ], 201);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
elseif ($method === 'PATCH') {
    // 3. PATCH update booking status
    if (!isset($_GET['id'])) {
        sendResponse(["error" => "Booking ID is required"], 400);
    }
    
    $bookingId = $_GET['id'];
    $input = getJsonInput();
    
    try {
        // Fetch original booking
        $origStmt = $pdo->prepare("
            SELECT b.*, v.owner_id 
            FROM bookings b 
            JOIN vehicles v ON b.vehicle_id = v.id 
            WHERE b.id = ?
        ");
        $origStmt->execute([$bookingId]);
        $origBooking = $origStmt->fetch();
        
        if (!$origBooking) {
            sendResponse(["error" => "Booking not found"], 404);
        }
        
        $updates = [];
        $params = [];
        
        $statusChangedToCompleted = false;
        
        if (isset($input['status'])) {
            $newStatus = $input['status'];
            if (!in_array($newStatus, ['pending', 'approved', 'completed', 'cancelled'])) {
                sendResponse(["error" => "Invalid booking status"], 400);
            }
            $updates[] = "status = ?";
            $params[] = $newStatus;
            
            // Check if status is transitioning to completed for the first time
            if ($newStatus === 'completed' && $origBooking['status'] !== 'completed') {
                $statusChangedToCompleted = true;
            }
        }
        
        if (isset($input['paymentStatus'])) {
            $newPaymentStatus = $input['paymentStatus'];
            if (!in_array($newPaymentStatus, ['pending', 'paid'])) {
                sendResponse(["error" => "Invalid payment status"], 400);
            }
            $updates[] = "payment_status = ?";
            $params[] = $newPaymentStatus;
        }
        
        if (count($updates) === 0) {
            sendResponse(["error" => "No valid fields provided for update"], 400);
        }
        
        // Execute update
        $params[] = $bookingId;
        $updateSql = "UPDATE bookings SET " . implode(", ", $updates) . " WHERE id = ?";
        $updateStmt = $pdo->prepare($updateSql);
        $updateStmt->execute($params);
        
        // If status changed to completed, update owner's earnings
        if ($statusChangedToCompleted) {
            $ownerId = $origBooking['owner_id'];
            $earningsToAdd = floatval($origBooking['total_price']);
            
            $earnStmt = $pdo->prepare("UPDATE users SET earnings = earnings + ? WHERE id = ?");
            $earnStmt->execute([$earningsToAdd, $ownerId]);
        }
        
        // Return updated booking details
        $getStmt = $pdo->prepare("
            SELECT id, renter_id AS renterId, vehicle_id AS vehicleId, 
                   start_date AS startDate, end_date AS endDate, 
                   total_price AS totalPrice, status, payment_status AS paymentStatus, 
                   created_at AS createdAt, license_photo AS licensePhoto, citizenship_photo AS citizenshipPhoto
            FROM bookings 
            WHERE id = ?
        ");
        $getStmt->execute([$bookingId]);
        $updated = $getStmt->fetch();
        $updated['totalPrice'] = floatval($updated['totalPrice']);
        
        sendResponse([
            "message" => "Booking updated successfully",
            "booking" => $updated
        ]);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
elseif ($method === 'DELETE') {
    // 4. DELETE booking
    if (!isset($_GET['id'])) {
        sendResponse(["error" => "Booking ID is required"], 400);
    }
    
    $bookingId = $_GET['id'];
    
    try {
        $stmt = $pdo->prepare("DELETE FROM bookings WHERE id = ?");
        $stmt->execute([$bookingId]);
        
        sendResponse(["message" => "Booking deleted successfully"]);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
else {
    sendResponse(["error" => "Method not supported"], 405);
}
?>
