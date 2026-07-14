<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(["error" => "Method not allowed. Use POST."], 405);
}

$input = getJsonInput();
$email = isset($input['email']) ? trim($input['email']) : '';
$password = isset($input['password']) ? trim($input['password']) : '';
$name = isset($input['name']) ? trim($input['name']) : '';
$role = isset($input['role']) ? trim($input['role']) : '';
$phone = isset($input['phone']) ? trim($input['phone']) : '';

if (empty($email) || empty($password) || empty($name) || empty($role)) {
    sendResponse(["error" => "Missing required fields (email, password, name, role)"], 400);
}

if ($role !== 'renter' && $role !== 'owner') {
    sendResponse(["error" => "Invalid role. Must be 'renter' or 'owner'"], 400);
}

$pdo = getDBConnection();

try {
    // Check if email already exists
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM users WHERE LOWER(email) = ?");
    $stmt->execute([strtolower($email)]);
    $emailExists = $stmt->fetchColumn() > 0;
    
    if ($emailExists) {
        sendResponse(["error" => "Email is already registered"], 400);
    }
    
    $userId = generateId('u');
    $avatar = "https://api.dicebear.com/7.x/adventurer/svg?seed=" . urlencode($name);
    $createdAt = date('Y-m-d');
    $earnings = ($role === 'owner') ? 0.00 : 0.00;
    
    $insertStmt = $pdo->prepare("INSERT INTO users (id, email, password, name, role, phone, avatar, earnings, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)");
    $insertStmt->execute([
        $userId,
        strtolower($email),
        $password,
        $name,
        $role,
        $phone,
        $avatar,
        $earnings,
        $createdAt
    ]);
    
    $newUser = [
        "id" => $userId,
        "email" => strtolower($email),
        "name" => $name,
        "role" => $role,
        "phone" => $phone,
        "avatar" => $avatar,
        "earnings" => $earnings,
        "created_at" => $createdAt
    ];
    
    sendResponse([
        "message" => "Registration successful",
        "user" => $newUser
    ], 201);
    
} catch (PDOException $e) {
    sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
}
?>
