<?php

/* =========================================================
   JPIC.IDC
   LOGIN AUTHENTICATION
   STAFF / ADMINISTRATOR
========================================================= */

session_start();

header("Content-Type: application/json; charset=UTF-8");


/* =========================================================
   DATABASE CONNECTION
========================================================= */

require_once "db-connect.php";


/* =========================================================
   ONLY ACCEPT POST REQUEST
========================================================= */

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    echo json_encode([
        "success" => false,
        "message" => "Invalid request method."
    ]);

    exit;
}


/* =========================================================
   GET LOGIN DATA
========================================================= */

$username = trim($_POST["username"] ?? "");
$userPassword = $_POST["password"] ?? "";


/* =========================================================
   VALIDATE EMPTY FIELDS
========================================================= */

if ($username === "" || $userPassword === "") {

    echo json_encode([
        "success" => false,
        "message" => "Please enter your username and password."
    ]);

    exit;
}


/* =========================================================
   FIND USER ACCOUNT
========================================================= */

$stmt = $conn->prepare(
    "SELECT
        id,
        username,
        password,
        full_name,
        role,
        status
     FROM user_accounts
     WHERE username = ?
     LIMIT 1"
);


if (!$stmt) {

    echo json_encode([
        "success" => false,
        "message" => "Unable to prepare account query."
    ]);

    $conn->close();

    exit;
}


$stmt->bind_param(
    "s",
    $username
);


$stmt->execute();


$result = $stmt->get_result();


/* =========================================================
   ACCOUNT NOT FOUND
========================================================= */

if ($result->num_rows === 0) {

    $stmt->close();
    $conn->close();

    echo json_encode([
        "success" => false,
        "message" => "Invalid username or password."
    ]);

    exit;
}


$user = $result->fetch_assoc();

$stmt->close();


/* =========================================================
   CHECK ACCOUNT STATUS
========================================================= */

if (strtolower($user["status"]) !== "active") {

    $conn->close();

    echo json_encode([
        "success" => false,
        "message" => "This account is currently inactive."
    ]);

    exit;
}


/* =========================================================
   VERIFY PASSWORD
========================================================= */

if (!password_verify($userPassword, $user["password"])) {

    $conn->close();

    echo json_encode([
        "success" => false,
        "message" => "Invalid username or password."
    ]);

    exit;
}


/* =========================================================
   UPDATE LAST LOGIN
========================================================= */

$updateLogin = $conn->prepare(
    "UPDATE user_accounts
     SET last_login = NOW()
     WHERE id = ?"
);


if (!$updateLogin) {

    $conn->close();

    echo json_encode([
        "success" => false,
        "message" => "Unable to prepare last login update."
    ]);

    exit;
}


/* =========================================================
   BIND USER ID
========================================================= */

$updateLogin->bind_param(
    "i",
    $user["id"]
);


/* =========================================================
   EXECUTE LAST LOGIN UPDATE
========================================================= */

if (!$updateLogin->execute()) {

    $updateLogin->close();
    $conn->close();

    echo json_encode([
        "success" => false,
        "message" => "Login verified, but last login could not be recorded."
    ]);

    exit;
}


/* =========================================================
   GET UPDATE RESULT
========================================================= */

$lastLoginUpdated = $updateLogin->affected_rows;

$updateLogin->close();


/* =========================================================
   CREATE LOGIN SESSION
========================================================= */

session_regenerate_id(true);

$_SESSION["user_id"] = $user["id"];
$_SESSION["username"] = $user["username"];
$_SESSION["full_name"] = $user["full_name"];
$_SESSION["role"] = $user["role"];


/* =========================================================
   REMOVE PASSWORD
========================================================= */

unset($user["password"]);


/* =========================================================
   LOGIN SUCCESS
========================================================= */

echo json_encode([
    "success" => true,
    "message" => "Login successful.",
    "last_login_updated" => $lastLoginUpdated,
    "user" => [
        "id" => $user["id"],
        "username" => $user["username"],
        "full_name" => $user["full_name"],
        "role" => $user["role"],
        "status" => $user["status"]
    ]
]);


$conn->close();

?>