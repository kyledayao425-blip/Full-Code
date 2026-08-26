<?php

/* =========================================================
   JPIC.IDC
   GET USER ACCOUNTS
   ADMIN USER MANAGEMENT
========================================================= */

session_start();

header("Content-Type: application/json; charset=UTF-8");


/* =========================================================
   DATABASE CONNECTION
========================================================= */

require_once "db-connect.php";


/* =========================================================
   CHECK ADMIN SESSION
========================================================= */

if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["role"])
) {

    echo json_encode([
        "success" => false,
        "message" => "Unauthorized access."
    ]);

    $conn->close();

    exit;
}


/* =========================================================
   ADMINISTRATOR ONLY
========================================================= */

if (
    strtolower($_SESSION["role"]) !==
    "administrator"
) {

    echo json_encode([
        "success" => false,
        "message" => "Administrator access required."
    ]);

    $conn->close();

    exit;
}


/* =========================================================
   GET USERS
========================================================= */

$sql = "
    SELECT
        id,
        username,
        full_name,
        role,
        status,
        created_at,
        last_login
    FROM user_accounts
    ORDER BY id DESC
";


$result = $conn->query($sql);


/* =========================================================
   QUERY ERROR
========================================================= */

if (!$result) {

    echo json_encode([
        "success" => false,
        "message" => "Unable to retrieve user accounts."
    ]);

    $conn->close();

    exit;
}


/* =========================================================
   BUILD USER LIST
========================================================= */

$users = [];


while ($row = $result->fetch_assoc()) {

    $users[] = [

        "id" => (int)$row["id"],

        "username" =>
            $row["username"],

        "full_name" =>
            $row["full_name"],

        "role" =>
            $row["role"],

        "status" =>
            $row["status"],

        "created_at" =>
            $row["created_at"],

        "last_login" =>
            $row["last_login"]

    ];

}


/* =========================================================
   STATISTICS
========================================================= */

$totalUsers = count($users);

$staffUsers = 0;

$adminUsers = 0;


foreach ($users as $user) {

    if (
        strtolower($user["role"]) ===
        "staff"
    ) {

        $staffUsers++;

    }


    if (
        strtolower($user["role"]) ===
        "administrator"
    ) {

        $adminUsers++;

    }

}


/* =========================================================
   RESPONSE
========================================================= */

echo json_encode([

    "success" => true,

    "users" => $users,

    "statistics" => [

        "total" =>
            $totalUsers,

        "staff" =>
            $staffUsers,

        "administrators" =>
            $adminUsers

    ]

]);


$conn->close();

?>