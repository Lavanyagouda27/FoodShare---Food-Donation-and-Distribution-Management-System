<?php
declare(strict_types=1);
$host = getenv('DB_HOST') ?: '127.0.0.1';
$port = (int)(getenv('DB_PORT') ?: 3306);
$db   = getenv('DB_NAME') ?: 'foodshare_db';
$user = getenv('DB_USER') ?: 'foodshare_user';
$pass = getenv('DB_PASSWORD') ?: 'ChangeThis_DB_Password';
// Use the same private key in python/.env. Never expose this value in JavaScript.
define('FOODSHARE_ANALYTICS_KEY', getenv('FOODSHARE_ANALYTICS_KEY') ?: 'ChangeThis_Analytics_Key_To_A_Long_Random_Value');
mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);
try {
    $conn = new mysqli($host, $user, $pass, $db, $port);
    $conn->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    error_log('FoodShare DB connection: ' . $e->getMessage());
    http_response_code(500);
    exit('Database connection failed. Check config/database.php and MySQL settings.');
}
