<?php
require_once __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    sendResponse(["error" => "Method not allowed. Use POST."], 405);
}

$input = getJsonInput();
$email = isset($input['email']) ? trim($input['email']) : '';
$password = isset($input['password']) ? trim($input['password']) : '';

if (empty($email) || empty($password)) {
    sendResponse(["error" => "Email and password are required"], 400);
}

$pdo = getDBConnection();

try {
    $stmt = $pdo->prepare("SELECT * FROM users WHERE LOWER(email) = ?");
    $stmt->execute([strtolower($email)]);
    $user = $stmt->fetch();
    
    if (!$user || $user['password'] !== $password) {
        sendResponse(["error" => "Invalid email or password"], 401);
    }
    
    // Remove password before sending response
    unset($user['password']);
    
    // Cast earnings to float/int appropriately
    $user['earnings'] = floatval($user['earnings']);
    
    sendResponse([
        "message" => "Login successful",
        "user" => $user
    ]);
} catch (PDOException $e) {
    sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
}
?>
