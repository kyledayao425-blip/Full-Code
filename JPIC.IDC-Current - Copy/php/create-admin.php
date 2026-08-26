<?php

require_once "db-connect.php";

/* =========================================
   ADMIN ACCOUNT DETAILS
========================================= */

$username = "admin";
$password = "admin123";
$fullName = "System Administrator";
$role = "Administrator";
$status = "Active";

/* =========================================
   CHECK IF USERNAME ALREADY EXISTS
========================================= */

$check = $conn->prepare(
    "SELECT id FROM user_accounts WHERE username = ? LIMIT 1"
);

$check->bind_param("s", $username);
$check->execute();

$result = $check->get_result();

if ($result->num_rows > 0) {

    echo "The administrator account already exists.";

    $check->close();
    $conn->close();

    exit;
}

$check->close();

/* =========================================
   HASH PASSWORD
========================================= */

$hashedPassword = password_hash(
    $password,
    PASSWORD_DEFAULT
);

/* =========================================
   INSERT ACCOUNT
========================================= */

$stmt = $conn->prepare(
    "INSERT INTO user_accounts
    (username, password, full_name, role, status)
    VALUES (?, ?, ?, ?, ?)"
);

$stmt->bind_param(
    "sssss",
    $username,
    $hashedPassword,
    $fullName,
    $role,
    $status
);

if ($stmt->execute()) {

    echo "<h2>Administrator account created successfully.</h2>";

    echo "<p><strong>Username:</strong> admin</p>";
    echo "<p><strong>Password:</strong> admin123</p>";
    echo "<p><strong>Role:</strong> Administrator</p>";
    echo "<p><strong>Status:</strong> Active</p>";

    echo "<p style='color:red;'>
            Delete <strong>create-admin.php</strong>
            after testing.
          </p>";

} else {

    echo "Failed to create administrator account: "
        . $stmt->error;

}

$stmt->close();
$conn->close();

?>