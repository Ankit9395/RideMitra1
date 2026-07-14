<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDBConnection();

if ($method === 'GET') {
    // 1. GET User's Wishlisted Vehicles
    if (!isset($_GET['userId']) || empty($_GET['userId'])) {
        sendResponse(["error" => "User ID is required"], 400);
    }
    
    $userId = $_GET['userId'];
    
    try {
        $stmt = $pdo->prepare("
            SELECT v.id, v.owner_id AS ownerId, v.name, v.type, v.brand, v.model, 
                   v.price_per_day AS pricePerDay, v.location, v.image, v.description, 
                   v.engine, v.fuel, v.mileage, v.transmission, v.rating, v.available, 
                   w.created_at AS wishlistedAt
            FROM wishlist w
            JOIN vehicles v ON w.vehicle_id = v.id
            WHERE w.user_id = ?
            ORDER BY w.created_at DESC
        ");
        $stmt->execute([$userId]);
        $wishlist = $stmt->fetchAll();
        
        foreach ($wishlist as &$v) {
            $v['specifications'] = [
                "engine" => $v['engine'],
                "fuel" => $v['fuel'],
                "mileage" => $v['mileage'],
                "transmission" => $v['transmission']
            ];
            unset($v['engine'], $v['fuel'], $v['mileage'], $v['transmission']);
            
            $v['pricePerDay'] = floatval($v['pricePerDay']);
            $v['rating'] = floatval($v['rating']);
            $v['available'] = (bool)$v['available'];
        }
        
        sendResponse($wishlist);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
elseif ($method === 'POST') {
    // 2. POST Toggle Wishlist
    $input = getJsonInput();
    
    $userId = isset($input['userId']) ? $input['userId'] : '';
    $vehicleId = isset($input['vehicleId']) ? $input['vehicleId'] : '';
    
    if (empty($userId) || empty($vehicleId)) {
        sendResponse(["error" => "Missing required parameters (userId, vehicleId)"], 400);
    }
    
    try {
        // Check if already wishlisted
        $checkStmt = $pdo->prepare("SELECT id FROM wishlist WHERE user_id = ? AND vehicle_id = ?");
        $checkStmt->execute([$userId, $vehicleId]);
        $existing = $checkStmt->fetch();
        
        if ($existing) {
            // Remove from wishlist
            $deleteStmt = $pdo->prepare("DELETE FROM wishlist WHERE user_id = ? AND vehicle_id = ?");
            $deleteStmt->execute([$userId, $vehicleId]);
            
            sendResponse([
                "message" => "Removed from wishlist",
                "inWishlist" => false
            ]);
        } else {
            // Add to wishlist
            $createdAt = date('Y-m-d H:i:s');
            $insertStmt = $pdo->prepare("INSERT INTO wishlist (user_id, vehicle_id, created_at) VALUES (?, ?, ?)");
            $insertStmt->execute([$userId, $vehicleId, $createdAt]);
            
            sendResponse([
                "message" => "Added to wishlist",
                "inWishlist" => true
            ]);
        }
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
else {
    sendResponse(["error" => "Method not supported"], 405);
}
?>
