<?php
require_once __DIR__ . '/config.php';

$method = $_SERVER['REQUEST_METHOD'];
$pdo = getDBConnection();

if ($method === 'POST') {
    // 1. POST Process Payment
    $input = getJsonInput();
    
    $bookingId = isset($input['bookingId']) ? $input['bookingId'] : '';
    $paymentMethod = isset($input['paymentMethod']) ? strtolower(trim($input['paymentMethod'])) : '';
    $amount = isset($input['amount']) ? floatval($input['amount']) : 0.0;
    $phoneNumber = isset($input['phoneNumber']) ? trim($input['phoneNumber']) : '';
    $pin = isset($input['pin']) ? trim($input['pin']) : '';
    
    if (empty($bookingId) || empty($paymentMethod) || $amount <= 0 || empty($phoneNumber) || empty($pin)) {
        sendResponse(["error" => "Missing required payment parameters"], 400);
    }
    
    // Validate phone number (starts with 9, exactly 10 digits) and PIN (exactly 4 digits)
    if (!preg_match('/^9\d{9}$/', $phoneNumber) || !preg_match('/^\d{4}$/', $pin)) {
        sendResponse(["error" => "Payment Authorization Failed: Invalid Gateway credentials (Phone must be 10 digits starting with 9, PIN must be 4 digits). Booking remains PENDING."], 400);
    }
    
    if ($paymentMethod !== 'esewa' && $paymentMethod !== 'khalti') {
        sendResponse(["error" => "Invalid payment method. Choose eSewa or Khalti."], 400);
    }
    
    try {
        // Retrieve booking details
        $bookStmt = $pdo->prepare("SELECT total_price, payment_status, status FROM bookings WHERE id = ?");
        $bookStmt->execute([$bookingId]);
        $booking = $bookStmt->fetch();
        
        if (!$booking) {
            sendResponse(["error" => "Booking not found"], 404);
        }
        
        if ($booking['payment_status'] === 'paid') {
            sendResponse(["error" => "Booking has already been paid for"], 400);
        }
        
        // Simulate eSewa Wallet Balance check
        $balanceFile = __DIR__ . '/esewa_balance.json';
        $balance = 100000.0;
        if (file_exists($balanceFile)) {
            $balance = floatval(file_get_contents($balanceFile));
        } else {
            file_put_contents($balanceFile, strval($balance));
        }

        if ($balance < $amount) {
            sendResponse(["error" => "Payment Failed: Insufficient eSewa wallet balance. Required: Rs. " . number_format($amount) . ", Available: Rs. " . number_format($balance) . ". Booking remains PENDING."], 400);
        }
        
        // In a real eSewa/Khalti flow, we would call their validation API here
        // We will simulate a successful transaction:
        $txnId = strtoupper($paymentMethod[0]) . "TXN" . rand(10000000, 99999999);
        
        // Deduct balance
        $balance -= $amount;
        file_put_contents($balanceFile, strval($balance));
        
        // Update booking: payment status to 'paid', status to 'approved' (since payment succeeds)
        $updateStmt = $pdo->prepare("
            UPDATE bookings 
            SET payment_status = 'paid', status = 'approved' 
            WHERE id = ?
        ");
        $updateStmt->execute([$bookingId]);
        
        sendResponse([
            "message" => "Payment successful",
            "transactionId" => $txnId,
            "paymentMethod" => ucfirst($paymentMethod),
            "amount" => $amount,
            "bookingId" => $bookingId,
            "status" => "approved",
            "paymentStatus" => "paid"
        ]);
        
    } catch (PDOException $e) {
        sendResponse(["error" => "Database error: " . $e->getMessage()], 500);
    }
}
elseif ($method === 'GET') {
    // 2. GET eSewa Simulated Wallet Balance
    $balanceFile = __DIR__ . '/esewa_balance.json';
    $balance = 100000.0;
    if (file_exists($balanceFile)) {
        $balance = floatval(file_get_contents($balanceFile));
    } else {
        file_put_contents($balanceFile, strval($balance));
    }
    sendResponse(["balance" => $balance]);
}
else {
    sendResponse(["error" => "Method not supported"], 405);
}
?>
