<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDBConnection();

if ($method === 'POST') {
    // Submit Contact Form message
    $input = getJsonInput();
    
    $name = isset($input['name']) ? trim($input['name']) : '';
    $email = isset($input['email']) ? trim($input['email']) : '';
    $role = isset($input['role']) ? trim($input['role']) : 'visitor';
    $message = isset($input['message']) ? trim($input['message']) : '';
    
    if (empty($name) || empty($email) || empty($message)) {
        sendResponse(["error" => "Missing required contact parameters (name, email, message)."], 400);
    }
    
    try {
        $messageId = generateId('m');
        $createdAt = date('Y-m-d');
        
        $insertStmt = $pdo->prepare("
            INSERT INTO contact_messages (id, name, email, role, message, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $insertStmt->execute([
            $messageId,
            $name,
            $email,
            $role,
            $message,
            $createdAt
        ]);
        
        sendResponse([
            "message" => "Message sent successfully",
            "messageId" => $messageId
        ], 201);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
} else {
    sendResponse(["error" => "Method not supported"], 405);
}
?>
