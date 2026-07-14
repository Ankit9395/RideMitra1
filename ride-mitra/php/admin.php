<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

// Handle DELETE or PATCH simulation if sent via POST
if ($method === 'POST' && isset($_GET['_method'])) {
    $simMethod = strtoupper($_GET['_method']);
    if ($simMethod === 'PATCH' || $simMethod === 'DELETE') {
        $method = $simMethod;
    }
}

$pdo = getDBConnection();

if ($method === 'GET') {
    // 1. GET Admin Stats and Data Lists
    try {
        // Stats counts
        $totalUsers = $pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
        $totalOwners = $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'owner'")->fetchColumn();
        $totalRenters = $pdo->query("SELECT COUNT(*) FROM users WHERE role = 'renter'")->fetchColumn();
        
        $totalVehicles = $pdo->query("SELECT COUNT(*) FROM vehicles")->fetchColumn();
        $totalBookings = $pdo->query("SELECT COUNT(*) FROM bookings")->fetchColumn();
        
        // Sum of all paid bookings
        $totalRevenue = floatval($pdo->query("SELECT SUM(total_price) FROM bookings WHERE payment_status = 'paid'")->fetchColumn() ?: 0.0);
        
        // Lists of users, vehicles, bookings
        $usersStmt = $pdo->query("SELECT id, email, name, role, phone, avatar, earnings, created_at AS createdAt FROM users ORDER BY created_at DESC");
        $users = $usersStmt->fetchAll();
        foreach ($users as &$u) {
            $u['earnings'] = floatval($u['earnings']);
        }
        
        $vehiclesStmt = $pdo->query("
            SELECT v.id, v.owner_id AS ownerId, v.name, v.type, v.brand, v.model, 
                   v.price_per_day AS pricePerDay, v.location, v.rating, v.available, 
                   u.name AS ownerName
            FROM vehicles v
            JOIN users u ON v.owner_id = u.id
            ORDER BY v.created_at DESC
        ");
        $vehicles = $vehiclesStmt->fetchAll();
        foreach ($vehicles as &$v) {
            $v['pricePerDay'] = floatval($v['pricePerDay']);
            $v['rating'] = floatval($v['rating']);
            $v['available'] = (bool)$v['available'];
        }
        
        $bookingsStmt = $pdo->query("
            SELECT b.id, b.renter_id AS renterId, b.vehicle_id AS vehicleId, 
                   b.start_date AS startDate, b.end_date AS endDate, 
                   b.total_price AS totalPrice, b.status, b.payment_status AS paymentStatus, 
                   b.created_at AS createdAt, b.license_photo AS licensePhoto, b.citizenship_photo AS citizenshipPhoto,
                   v.name AS vehicleName, v.brand AS vehicleBrand, v.image AS vehicleImage, v.price_per_day AS pricePerDay,
                   u.name AS renterName, u.email AS renterEmail, u.phone AS renterPhone
            FROM bookings b
            JOIN vehicles v ON b.vehicle_id = v.id
            JOIN users u ON b.renter_id = u.id
            ORDER BY b.created_at DESC
        ");
        $bookings = $bookingsStmt->fetchAll();
        foreach ($bookings as &$b) {
            $b['totalPrice'] = floatval($b['totalPrice']);
            $b['pricePerDay'] = floatval($b['pricePerDay']);
        }
        
        $reviewsStmt = $pdo->query("
            SELECT r.id, r.vehicle_id AS vehicleId, r.user_id AS userId, 
                   r.rating, r.comment, r.created_at AS createdAt,
                   v.name AS vehicleName, u.name AS userName, u.role AS userRole
            FROM reviews r
            JOIN vehicles v ON r.vehicle_id = v.id
            JOIN users u ON r.user_id = u.id
            ORDER BY r.created_at DESC
        ");
        $reviews = $reviewsStmt->fetchAll();
        foreach ($reviews as &$r) {
            $r['rating'] = intval($r['rating']);
        }
        
        $messagesStmt = $pdo->query("SELECT id, name, email, role, message, created_at AS createdAt FROM contact_messages ORDER BY created_at DESC");
        $contactMessages = $messagesStmt->fetchAll();
        
        sendResponse([
            "stats" => [
                "totalUsers" => intval($totalUsers),
                "totalOwners" => intval($totalOwners),
                "totalRenters" => intval($totalRenters),
                "totalVehicles" => intval($totalVehicles),
                "totalBookings" => intval($totalBookings),
                "totalRevenue" => $totalRevenue
            ],
            "users" => $users,
            "vehicles" => $vehicles,
            "bookings" => $bookings,
            "reviews" => $reviews,
            "contactMessages" => $contactMessages
        ]);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
elseif ($method === 'DELETE') {
    // 2. DELETE User or Vehicle
    $action = isset($_GET['action']) ? $_GET['action'] : '';
    $id = isset($_GET['id']) ? $_GET['id'] : '';
    
    if (empty($action) || empty($id)) {
        sendResponse(["error" => "Missing required action or ID parameter"], 400);
    }
    
    try {
        if ($action === 'deleteUser') {
            // Cannot delete admin user
            $adminCheck = $pdo->prepare("SELECT role FROM users WHERE id = ?");
            $adminCheck->execute([$id]);
            if ($adminCheck->fetchColumn() === 'admin') {
                sendResponse(["error" => "Cannot delete admin account"], 400);
            }
            
            $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
            $stmt->execute([$id]);
            
            sendResponse(["message" => "User deleted successfully"]);
            
        } elseif ($action === 'deleteVehicle') {
            $stmt = $pdo->prepare("DELETE FROM vehicles WHERE id = ?");
            $stmt->execute([$id]);
            
            sendResponse(["message" => "Vehicle listing deleted successfully"]);
            
        } elseif ($action === 'deleteReview') {
            $stmt = $pdo->prepare("DELETE FROM reviews WHERE id = ?");
            $stmt->execute([$id]);
            
            sendResponse(["message" => "Review deleted successfully"]);
            
        } elseif ($action === 'deleteContactMessage') {
            $stmt = $pdo->prepare("DELETE FROM contact_messages WHERE id = ?");
            $stmt->execute([$id]);
            
            sendResponse(["message" => "Contact message deleted successfully"]);
            
        } else {
            sendResponse(["error" => "Invalid delete action"], 400);
        }
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
elseif ($method === 'PATCH') {
    // 3. PATCH Modify User Role
    $action = isset($_GET['action']) ? $_GET['action'] : '';
    $id = isset($_GET['id']) ? $_GET['id'] : '';
    $input = getJsonInput();
    
    if ($action === 'updateUserRole' && !empty($id)) {
        $role = isset($input['role']) ? $input['role'] : '';
        if ($role !== 'renter' && $role !== 'owner' && $role !== 'admin') {
            sendResponse(["error" => "Invalid role provided"], 400);
        }
        
        try {
            $stmt = $pdo->prepare("UPDATE users SET role = ? WHERE id = ?");
            $stmt->execute([$role, $id]);
            sendResponse(["message" => "User role updated successfully"]);
        } catch (PDOException $e) {
            sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
        }
    } else {
        sendResponse(["error" => "Action not supported or missing ID"], 400);
    }
}
else {
    sendResponse(["error" => "Method not supported"], 405);
}
?>
