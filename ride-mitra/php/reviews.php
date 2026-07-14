<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDBConnection();

if ($method === 'POST') {
    // 1. POST Submit Review
    $input = getJsonInput();
    
    $vehicleId = isset($input['vehicleId']) ? $input['vehicleId'] : '';
    $userId = isset($input['userId']) ? $input['userId'] : '';
    $rating = isset($input['rating']) ? intval($input['rating']) : 0;
    $comment = isset($input['comment']) ? trim($input['comment']) : '';
    
    if (empty($vehicleId) || empty($userId) || $rating < 1 || $rating > 5) {
        sendResponse(["error" => "Missing required review parameters. Rating must be between 1 and 5."], 400);
    }
    
    try {
        // Double-check if booking completed for user? (Optional check, let's keep it open or just confirm user exists)
        $userCheck = $pdo->prepare("SELECT name FROM users WHERE id = ?");
        $userCheck->execute([$userId]);
        $userName = $userCheck->fetchColumn();
        
        if (!$userName) {
            sendResponse(["error" => "User does not exist"], 404);
        }
        
        $reviewId = generateId('r');
        $createdAt = date('Y-m-d');
        
        // Insert review
        $insertStmt = $pdo->prepare("
            INSERT INTO reviews (id, vehicle_id, user_id, rating, comment, created_at)
            VALUES (?, ?, ?, ?, ?, ?)
        ");
        $insertStmt->execute([
            $reviewId,
            $vehicleId,
            $userId,
            $rating,
            $comment,
            $createdAt
        ]);
        
        // Recalculate vehicle's average rating
        $avgStmt = $pdo->prepare("SELECT AVG(rating) FROM reviews WHERE vehicle_id = ?");
        $avgStmt->execute([$vehicleId]);
        $avgRating = floatval($avgStmt->fetchColumn() ?: 5.0);
        
        // Round to 1 decimal place
        $avgRating = round($avgRating, 1);
        
        // Update vehicle rating in db
        $updateStmt = $pdo->prepare("UPDATE vehicles SET rating = ? WHERE id = ?");
        $updateStmt->execute([$avgRating, $vehicleId]);
        
        sendResponse([
            "message" => "Review submitted successfully",
            "review" => [
                "id" => $reviewId,
                "vehicleId" => $vehicleId,
                "userId" => $userId,
                "userName" => $userName,
                "rating" => $rating,
                "comment" => $comment,
                "createdAt" => $createdAt
            ],
            "newVehicleRating" => $avgRating
        ], 201);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
else {
    sendResponse(["error" => "Method not supported"], 405);
}
?>
