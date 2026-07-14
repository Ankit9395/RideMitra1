<?php
// PHP Shared Configuration and Database Helpers (MySQL PDO Version)

// CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

// Handle OPTIONS preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// MySQL Config Constants - Customize for your local server
define('DB_HOST', 'localhost');
define('DB_NAME', 'ride_mitra');
define('DB_USER', 'root');
define('DB_PASS', '');

// Database Connection Helper
function getDBConnection() {
    static $pdo = null;
    if ($pdo === null) {
        try {
            // Establish connection without database name first to create it if it doesn't exist
            $dsn = "mysql:host=" . DB_HOST . ";charset=utf8mb4";
            $pdo = new PDO($dsn, DB_USER, DB_PASS, [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false
            ]);
            
            // Create database if not exists
            $pdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "`");
            $pdo->exec("USE `" . DB_NAME . "`");
            
            // Auto initialize tables if not existing
            setupDatabaseTables($pdo);
            
            // Auto update bookings table schema if license_photo column is missing
            try {
                $pdo->query("SELECT license_photo FROM bookings LIMIT 1");
            } catch (Exception $e) {
                try {
                    $pdo->exec("ALTER TABLE bookings ADD COLUMN license_photo LONGTEXT NULL");
                    $pdo->exec("ALTER TABLE bookings ADD COLUMN citizenship_photo LONGTEXT NULL");
                } catch (Exception $ex) {
                    // Suppress if any error
                }
            }
            
        } catch (PDOException $e) {
            sendResponse(["error" => "Database connection failure: " . $e->getMessage()], 500);
        }
    }
    return $pdo;
}

// Function to set up tables and inject seeds from schema.sql
function setupDatabaseTables($pdo) {
    // Check if table exists
    $tableExists = false;
    try {
        $result = $pdo->query("SELECT 1 FROM users LIMIT 1");
        $tableExists = true;
    } catch (Exception $e) {
        $tableExists = false;
    }

    if (!$tableExists) {
        $schemaPath = dirname(__DIR__) . '/schema.sql';
        if (file_exists($schemaPath)) {
            $sql = file_get_contents($schemaPath);
            try {
                // Execute schema creation
                $pdo->exec($sql);
            } catch (PDOException $ex) {
                // Split and execute statements one by one in case of restrictions
                runSqlScriptSeparately($pdo, $sql);
            }
        }
    }
}

function runSqlScriptSeparately($pdo, $sqlContent) {
    $sqlContent = preg_replace('/--.*$/m', '', $sqlContent);
    $statements = explode(';', $sqlContent);
    foreach ($statements as $stmt) {
        $trimmed = trim($stmt);
        if (!empty($trimmed)) {
            $pdo->exec($trimmed);
        }
    }
}

// Helper to parse JSON input body
function getJsonInput() {
    $rawInput = file_get_contents('php://input');
    return json_decode($rawInput, true) ?: [];
}

// Helper to generate a unique random ID
function generateId($prefix) {
    return $prefix . substr(md5(uniqid(rand(), true)), 0, 9);
}

// Response helper
function sendResponse($data, $statusCode = 200) {
    http_response_code($statusCode);
    echo json_encode($data);
    exit();
}
?>
