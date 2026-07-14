<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];

// Handle PATCH simulation if sent via POST
if ($method === 'POST' && isset($_GET['_method']) && $_GET['_method'] === 'PATCH') {
    $method = 'PATCH';
}

$pdo = getDBConnection();

if ($method === 'GET') {
    // 1. GET Single Vehicle details
    if (isset($_GET['id'])) {
        $id = $_GET['id'];
        
        try {
            $stmt = $pdo->prepare("SELECT id, owner_id AS ownerId, name, type, brand, model, price_per_day AS pricePerDay, location, image, description, engine, fuel, mileage, transmission, rating, available, created_at AS createdAt FROM vehicles WHERE id = ?");
            $stmt->execute([$id]);
            $vehicle = $stmt->fetch();
            
            if (!$vehicle) {
                sendResponse(["error" => "Vehicle not found"], 404);
            }
            
            // Format specifications
            $vehicle['specifications'] = [
                "engine" => $vehicle['engine'],
                "fuel" => $vehicle['fuel'],
                "mileage" => $vehicle['mileage'],
                "transmission" => $vehicle['transmission']
            ];
            unset($vehicle['engine'], $vehicle['fuel'], $vehicle['mileage'], $vehicle['transmission']);
            
            // Cast types
            $vehicle['pricePerDay'] = floatval($vehicle['pricePerDay']);
            $vehicle['rating'] = floatval($vehicle['rating']);
            $vehicle['available'] = (bool)$vehicle['available'];
            
            // Fetch reviews
            $revStmt = $pdo->prepare("SELECT id, vehicle_id AS vehicleId, user_id AS userId, rating, comment, created_at AS createdAt FROM reviews WHERE vehicle_id = ? ORDER BY created_at DESC");
            $revStmt->execute([$id]);
            $reviews = $revStmt->fetchAll();
            
            // Enrich reviews with user name
            foreach ($reviews as &$r) {
                $userStmt = $pdo->prepare("SELECT name FROM users WHERE id = ?");
                $userStmt->execute([$r['userId']]);
                $r['userName'] = $userStmt->fetchColumn() ?: "Unknown User";
                $r['rating'] = intval($r['rating']);
            }
            
            // Fetch owner details
            $ownerStmt = $pdo->prepare("SELECT id, email, name, role, phone, avatar, earnings FROM users WHERE id = ?");
            $ownerStmt->execute([$vehicle['ownerId']]);
            $owner = $ownerStmt->fetch();
            if ($owner) {
                $owner['earnings'] = floatval($owner['earnings']);
            }
            
            $vehicle['reviews'] = $reviews;
            $vehicle['owner'] = $owner;
            
            sendResponse($vehicle);
            
        } catch (PDOException $e) {
            sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
        }
    }
    
    // 2. GET all vehicles with filters
    try {
        $sql = "SELECT id, owner_id AS ownerId, name, type, brand, model, price_per_day AS pricePerDay, location, image, description, engine, fuel, mileage, transmission, rating, available, created_at AS createdAt FROM vehicles WHERE 1=1";
        $params = [];
        
        // Filter by owner
        if (isset($_GET['ownerId']) && !empty($_GET['ownerId'])) {
            $sql .= " AND owner_id = ?";
            $params[] = $_GET['ownerId'];
        }
        
        // Filter by location
        if (isset($_GET['location']) && !empty($_GET['location'])) {
            $sql .= " AND LOWER(location) LIKE ?";
            $params[] = "%" . strtolower($_GET['location']) . "%";
        }
        
        // Filter by type
        if (isset($_GET['type']) && $_GET['type'] !== 'all') {
            $sql .= " AND type = ?";
            $params[] = $_GET['type'];
        }
        
        // Filter by fuel type
        if (isset($_GET['fuel']) && $_GET['fuel'] !== 'all') {
            $sql .= " AND fuel = ?";
            $params[] = $_GET['fuel'];
        }
        
        // Filter by price range
        if (isset($_GET['minPrice']) && $_GET['minPrice'] !== '') {
            $sql .= " AND price_per_day >= ?";
            $params[] = floatval($_GET['minPrice']);
        }
        if (isset($_GET['maxPrice']) && $_GET['maxPrice'] !== '') {
            $sql .= " AND price_per_day <= ?";
            $params[] = floatval($_GET['maxPrice']);
        }
        
        // Text search
        if (isset($_GET['search']) && !empty($_GET['search'])) {
            $sql .= " AND (LOWER(name) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(description) LIKE ?)";
            $search = "%" . strtolower($_GET['search']) . "%";
            $params[] = $search;
            $params[] = $search;
            $params[] = $search;
        }
        
        $sql .= " ORDER BY created_at DESC";
        
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $vehicles = $stmt->fetchAll();
        
        // Format specifications and cast types for list
        foreach ($vehicles as &$v) {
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
        
        sendResponse($vehicles);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
} 
elseif ($method === 'POST') {
    // POST add a new vehicle listing
    $input = getJsonInput();
    
    $ownerId = isset($input['ownerId']) ? $input['ownerId'] : '';
    $name = isset($input['name']) ? $input['name'] : '';
    $type = isset($input['type']) ? $input['type'] : '';
    $brand = isset($input['brand']) ? $input['brand'] : '';
    $model = isset($input['model']) ? $input['model'] : date('Y');
    $pricePerDay = isset($input['pricePerDay']) ? floatval($input['pricePerDay']) : 0;
    $location = isset($input['location']) ? $input['location'] : '';
    $image = isset($input['image']) ? $input['image'] : '';
    $description = isset($input['description']) ? $input['description'] : 'No description provided.';
    $specifications = isset($input['specifications']) ? $input['specifications'] : [
        "engine" => "N/A",
        "fuel" => "Petrol",
        "mileage" => "N/A",
        "transmission" => "Manual"
    ];
    
    $engine = isset($specifications['engine']) ? $specifications['engine'] : 'N/A';
    $fuel = isset($specifications['fuel']) ? $specifications['fuel'] : 'Petrol';
    $mileage = isset($specifications['mileage']) ? $specifications['mileage'] : 'N/A';
    $transmission = isset($specifications['transmission']) ? $specifications['transmission'] : 'Manual';
    
    if (empty($ownerId) || empty($name) || empty($type) || empty($brand) || $pricePerDay <= 0 || empty($location)) {
        sendResponse(["error" => "Missing required vehicle parameters"], 400);
    }
    
    try {
        // Validate Owner
        $ownerStmt = $pdo->prepare("SELECT role FROM users WHERE id = ?");
        $ownerStmt->execute([$ownerId]);
        $role = $ownerStmt->fetchColumn();
        
        if (!$role || ($role !== 'owner' && $role !== 'admin')) {
            sendResponse(["error" => "Only registered owners or admins can list vehicles"], 403);
        }
        
        if (empty($image)) {
            $image = ($type === 'car') 
                ? 'https://images.unsplash.com/photo-1494976388531-d1058494cdd8?auto=format&fit=crop&q=80&w=600'
                : 'https://images.unsplash.com/photo-1485965120184-e220f721d03e?auto=format&fit=crop&q=80&w=600';
        }
        
        $vehicleId = generateId('v');
        $createdAt = date('Y-m-d');
        
        $insertStmt = $pdo->prepare("INSERT INTO vehicles (id, owner_id, name, type, brand, model, price_per_day, location, image, description, engine, fuel, mileage, transmission, rating, available, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)");
        $insertStmt->execute([
            $vehicleId,
            $ownerId,
            $name,
            $type,
            $brand,
            $model,
            $pricePerDay,
            $location,
            $image,
            $description,
            $engine,
            $fuel,
            $mileage,
            $transmission,
            5.0,
            1,
            $createdAt
        ]);
        
        $newVehicle = [
            "id" => $vehicleId,
            "ownerId" => $ownerId,
            "name" => $name,
            "type" => $type,
            "brand" => $brand,
            "model" => $model,
            "pricePerDay" => $pricePerDay,
            "location" => $location,
            "image" => $image,
            "description" => $description,
            "specifications" => [
                "engine" => $engine,
                "fuel" => $fuel,
                "mileage" => $mileage,
                "transmission" => $transmission
            ],
            "rating" => 5.0,
            "available" => true,
            "createdAt" => $createdAt
        ];
        
        sendResponse([
            "message" => "Vehicle listed successfully",
            "vehicle" => $newVehicle
        ], 201);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
} 
elseif ($method === 'PATCH') {
    // PATCH edit vehicle (including availability toggles)
    if (!isset($_GET['id'])) {
        sendResponse(["error" => "Vehicle ID is required"], 400);
    }
    
    $id = $_GET['id'];
    $input = getJsonInput();
    
    try {
        // Check if vehicle exists
        $checkStmt = $pdo->prepare("SELECT id FROM vehicles WHERE id = ?");
        $checkStmt->execute([$id]);
        if (!$checkStmt->fetch()) {
            sendResponse(["error" => "Vehicle not found"], 404);
        }
        
        // Build dynamic updates
        $updates = [];
        $params = [];
        
        foreach ($input as $key => $val) {
            if ($key === 'id' || $key === 'ownerId' || $key === 'owner_id') continue; // Block mutating identity
            
            if ($key === 'specifications') {
                if (isset($val['engine'])) {
                    $updates[] = "engine = ?";
                    $params[] = $val['engine'];
                }
                if (isset($val['fuel'])) {
                    $updates[] = "fuel = ?";
                    $params[] = $val['fuel'];
                }
                if (isset($val['mileage'])) {
                    $updates[] = "mileage = ?";
                    $params[] = $val['mileage'];
                }
                if (isset($val['transmission'])) {
                    $updates[] = "transmission = ?";
                    $params[] = $val['transmission'];
                }
            } else {
                if ($key === 'pricePerDay') {
                    $updates[] = "price_per_day = ?";
                    $params[] = floatval($val);
                } elseif ($key === 'available') {
                    $updates[] = "available = ?";
                    $params[] = $val ? 1 : 0;
                } else {
                    $dbKey = ($key === 'createdAt') ? 'created_at' : $key;
                    $updates[] = "`$dbKey` = ?";
                    $params[] = $val;
                }
            }
        }
        
        if (count($updates) > 0) {
            $params[] = $id;
            $updateSql = "UPDATE vehicles SET " . implode(", ", $updates) . " WHERE id = ?";
            $updateStmt = $pdo->prepare($updateSql);
            $updateStmt->execute($params);
        }
        
        // Fetch updated vehicle to return
        $getStmt = $pdo->prepare("SELECT id, owner_id AS ownerId, name, type, brand, model, price_per_day AS pricePerDay, location, image, description, engine, fuel, mileage, transmission, rating, available, created_at AS createdAt FROM vehicles WHERE id = ?");
        $getStmt->execute([$id]);
        $updatedVehicle = $getStmt->fetch();
        
        // Format
        $updatedVehicle['specifications'] = [
            "engine" => $updatedVehicle['engine'],
            "fuel" => $updatedVehicle['fuel'],
            "mileage" => $updatedVehicle['mileage'],
            "transmission" => $updatedVehicle['transmission']
        ];
        unset($updatedVehicle['engine'], $updatedVehicle['fuel'], $updatedVehicle['mileage'], $updatedVehicle['transmission']);
        
        $updatedVehicle['pricePerDay'] = floatval($updatedVehicle['pricePerDay']);
        $updatedVehicle['rating'] = floatval($updatedVehicle['rating']);
        $updatedVehicle['available'] = (bool)$updatedVehicle['available'];
        
        sendResponse([
            "message" => "Vehicle updated successfully",
            "vehicle" => $updatedVehicle
        ]);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
} 
else {
    sendResponse(["error" => "Method not supported"], 405);
}
?>
