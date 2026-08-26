<?php

require_once "db-connect.php";

header("Content-Type: application/json; charset=UTF-8");


/* =========================================================
   CHECK DATABASE CONNECTION
========================================================= */

$dbCheck = $conn->query("SELECT DATABASE() AS database_name");

$dbRow = $dbCheck->fetch_assoc();

$databaseName = $dbRow["database_name"];


/* =========================================================
   UPDATE ADMIN LAST LOGIN
========================================================= */

$userId = 1;

$stmt = $conn->prepare(
    "UPDATE user_accounts
     SET last_login = NOW()
     WHERE id = ?"
);

if (!$stmt) {

    echo json_encode([
        "success" => false,
        "step" => "prepare",
        "error" => $conn->error
    ]);

    exit;
}


$stmt->bind_param(
    "i",
    $userId
);


if (!$stmt->execute()) {

    echo json_encode([
        "success" => false,
        "step" => "execute",
        "error" => $stmt->error
    ]);

    exit;
}


$affectedRows = $stmt->affected_rows;

$stmt->close();


/* =========================================================
   READ LAST LOGIN BACK
========================================================= */

$check = $conn->prepare(
    "SELECT
        id,
        username,
        last_login
     FROM user_accounts
     WHERE id = ?
     LIMIT 1"
);

$check->bind_param(
    "i",
    $userId
);

$check->execute();

$result = $check->get_result();

$user = $result->fetch_assoc();

$check->close();


/* =========================================================
   RESPONSE
========================================================= */

echo json_encode([
    "success" => true,
    "database" => $databaseName,
    "affected_rows" => $affectedRows,
    "user_id" => $user["id"],
    "username" => $user["username"],
    "last_login" => $user["last_login"]
]);


$conn->close();

?>