<?php

/* =====================================================
        JPIC.IDC ADMIN USER MANAGEMENT API
====================================================== */

session_start();

header(
    "Content-Type: application/json; charset=UTF-8"
);


/* =====================================================
        DATABASE CONNECTION
====================================================== */

require_once "db-connect.php";


/* =====================================================
        RESPONSE FUNCTION
====================================================== */

function response(
    $success,
    $message = "",
    $data = []
) {

    echo json_encode(

        array_merge(

            [
                "success" => $success,
                "message" => $message
            ],

            $data

        )

    );

    exit;

}


/* =====================================================
        CHECK CONNECTION
====================================================== */

if (!isset($conn)) {

    response(
        false,
        "Database connection was not found."
    );

}


if ($conn->connect_error) {

    response(
        false,
        "Database connection failed."
    );

}


/* =====================================================
        GET ACTION
====================================================== */

$action =
    $_GET["action"]
    ?? $_POST["action"]
    ?? "";


/* =====================================================
        LIST USERS
====================================================== */

if (
    $_SERVER["REQUEST_METHOD"] === "GET"
) {

    if (
        $action === "list"
    ) {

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

            ORDER BY
                id DESC

        ";


        $result =
            $conn->query(
                $sql
            );


        if (!$result) {

            response(
                false,
                "Unable to load user accounts."
            );

        }


        $users =
            [];


        while (
            $row =
            $result->fetch_assoc()
        ) {

            $users[] = [

                "id" =>
                    (int)$row["id"],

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


        response(

            true,

            "Users loaded successfully.",

            [

                "users" =>
                    $users

            ]

        );

    }


    response(
        false,
        "Invalid action."
    );

}


/* =====================================================
        ONLY POST REQUESTS BELOW THIS POINT
====================================================== */

if (
    $_SERVER["REQUEST_METHOD"] !== "POST"
) {

    response(
        false,
        "Invalid request method."
    );

}


/* =====================================================
        CREATE USER
====================================================== */

if (
    $action === "create"
) {

    $username =
        trim(
            $_POST["username"]
            ?? ""
        );


    $password =
        $_POST["password"]
        ?? "";


    $fullName =
        trim(
            $_POST["full_name"]
            ?? ""
        );


    $role =
        trim(
            $_POST["role"]
            ?? ""
        );


    $status =
        trim(
            $_POST["status"]
            ?? "Active"
        );


    /* -------------------------------------------------
            REQUIRED FIELDS
    ------------------------------------------------- */

    if (
        $username === "" ||
        $password === "" ||
        $fullName === "" ||
        $role === ""
    ) {

        response(
            false,
            "Please complete all required fields."
        );

    }


    /* -------------------------------------------------
            NORMALIZE ROLE
    ------------------------------------------------- */

    if (
        strtolower($role) === "admin"
    ) {

        $role =
            "Administrator";

    }

    elseif (
        strtolower($role) === "administrator"
    ) {

        $role =
            "Administrator";

    }

    elseif (
        strtolower($role) === "staff"
    ) {

        $role =
            "Staff";

    }


    /* -------------------------------------------------
            CHECK USERNAME
    ------------------------------------------------- */

    $check =
        $conn->prepare("

            SELECT id

            FROM user_accounts

            WHERE username = ?

            LIMIT 1

        ");


    if (!$check) {

        response(
            false,
            "Unable to check username."
        );

    }


    $check->bind_param(
        "s",
        $username
    );


    $check->execute();


    $checkResult =
        $check->get_result();


    if (
        $checkResult->num_rows > 0
    ) {

        $check->close();

        response(
            false,
            "Username already exists."
        );

    }


    $check->close();


    /* -------------------------------------------------
            HASH PASSWORD
    ------------------------------------------------- */

    $hashedPassword =
        password_hash(
            $password,
            PASSWORD_DEFAULT
        );


    if (
        $hashedPassword === false
    ) {

        response(
            false,
            "Unable to secure the password."
        );

    }


    /* -------------------------------------------------
            INSERT USER
    ------------------------------------------------- */

    $stmt =
        $conn->prepare("

            INSERT INTO user_accounts

            (
                username,
                password,
                full_name,
                role,
                status,
                created_at
            )

            VALUES

            (
                ?,
                ?,
                ?,
                ?,
                ?,
                NOW()
            )

        ");


    if (!$stmt) {

        response(
            false,
            "Unable to prepare user account creation."
        );

    }


    $stmt->bind_param(

        "sssss",

        $username,
        $hashedPassword,
        $fullName,
        $role,
        $status

    );


    if (
        !$stmt->execute()
    ) {

        $error =
            $stmt->error;


        $stmt->close();


        response(
            false,
            "Unable to create user account: " .
            $error
        );

    }


    $newUserId =
        $stmt->insert_id;


    $stmt->close();


    response(

        true,

        "User account created successfully.",

        [

            "user_id" =>
                (int)$newUserId

        ]

    );

}


/* =====================================================
        UPDATE USER
====================================================== */

if (
    $action === "update"
) {

    $id =
        intval(
            $_POST["id"]
            ?? 0
        );


    $username =
        trim(
            $_POST["username"]
            ?? ""
        );


    $fullName =
        trim(
            $_POST["full_name"]
            ?? ""
        );


    $role =
        trim(
            $_POST["role"]
            ?? ""
        );


    $status =
        trim(
            $_POST["status"]
            ?? "Active"
        );


    $password =
        $_POST["password"]
        ?? "";


    /* -------------------------------------------------
            VALIDATE ID
    ------------------------------------------------- */

    if (
        $id <= 0
    ) {

        response(
            false,
            "Invalid user account."
        );

    }


    /* -------------------------------------------------
            REQUIRED FIELDS
    ------------------------------------------------- */

    if (
        $username === "" ||
        $fullName === "" ||
        $role === ""
    ) {

        response(
            false,
            "Please complete all required fields."
        );

    }


    /* -------------------------------------------------
            NORMALIZE ROLE
    ------------------------------------------------- */

    if (
        strtolower($role) === "admin"
    ) {

        $role =
            "Administrator";

    }

    elseif (
        strtolower($role) === "administrator"
    ) {

        $role =
            "Administrator";

    }

    elseif (
        strtolower($role) === "staff"
    ) {

        $role =
            "Staff";

    }


    /* -------------------------------------------------
            CHECK USERNAME
    ------------------------------------------------- */

    $check =
        $conn->prepare("

            SELECT id

            FROM user_accounts

            WHERE username = ?

            AND id != ?

            LIMIT 1

        ");


    if (!$check) {

        response(
            false,
            "Unable to check username."
        );

    }


    $check->bind_param(
        "si",
        $username,
        $id
    );


    $check->execute();


    $checkResult =
        $check->get_result();


    if (
        $checkResult->num_rows > 0
    ) {

        $check->close();

        response(
            false,
            "Username already belongs to another account."
        );

    }


    $check->close();


    /* -------------------------------------------------
            UPDATE WITH NEW PASSWORD
    ------------------------------------------------- */

    if (
        $password !== ""
    ) {

        $hashedPassword =
            password_hash(
                $password,
                PASSWORD_DEFAULT
            );


        if (
            $hashedPassword === false
        ) {

            response(
                false,
                "Unable to secure the password."
            );

        }


        $stmt =
            $conn->prepare("

                UPDATE user_accounts

                SET

                    username = ?,
                    password = ?,
                    full_name = ?,
                    role = ?,
                    status = ?

                WHERE id = ?

            ");


        if (!$stmt) {

            response(
                false,
                "Unable to prepare user update."
            );

        }


        $stmt->bind_param(

            "sssssi",

            $username,
            $hashedPassword,
            $fullName,
            $role,
            $status,
            $id

        );

    }


    /* -------------------------------------------------
            UPDATE WITHOUT CHANGING PASSWORD
    ------------------------------------------------- */

    else {

        $stmt =
            $conn->prepare("

                UPDATE user_accounts

                SET

                    username = ?,
                    full_name = ?,
                    role = ?,
                    status = ?

                WHERE id = ?

            ");


        if (!$stmt) {

            response(
                false,
                "Unable to prepare user update."
            );

        }


        $stmt->bind_param(

            "ssssi",

            $username,
            $fullName,
            $role,
            $status,
            $id

        );

    }


    /* -------------------------------------------------
            EXECUTE UPDATE
    ------------------------------------------------- */

    if (
        !$stmt->execute()
    ) {

        $error =
            $stmt->error;


        $stmt->close();


        response(
            false,
            "Unable to update user account: " .
            $error
        );

    }


    $affectedRows =
        $stmt->affected_rows;


    $stmt->close();


    response(

        true,

        "User account updated successfully.",

        [

            "affected_rows" =>
                $affectedRows

        ]

    );

}


/* =====================================================
        DELETE USER
====================================================== */

if (
    $action === "delete"
) {

    $id =
        intval(
            $_POST["id"]
            ?? 0
        );


    if (
        $id <= 0
    ) {

        response(
            false,
            "Invalid user account."
        );

    }


    /* -------------------------------------------------
            PREVENT CURRENT USER DELETION
    ------------------------------------------------- */

    if (

        isset(
            $_SESSION["user_id"]
        )

        &&

        intval(
            $_SESSION["user_id"]
        ) === $id

    ) {

        response(
            false,
            "You cannot delete the account currently being used."
        );

    }


    /* -------------------------------------------------
            DELETE ACCOUNT
    ------------------------------------------------- */

    $stmt =
        $conn->prepare("

            DELETE FROM user_accounts

            WHERE id = ?

        ");


    if (!$stmt) {

        response(
            false,
            "Unable to prepare account deletion."
        );

    }


    $stmt->bind_param(
        "i",
        $id
    );


    if (
        !$stmt->execute()
    ) {

        $error =
            $stmt->error;


        $stmt->close();


        response(
            false,
            "Unable to delete user account: " .
            $error
        );

    }


    if (
        $stmt->affected_rows === 0
    ) {

        $stmt->close();


        response(
            false,
            "User account was not found."
        );

    }


    $stmt->close();


    response(

        true,

        "User account deleted successfully."

    );

}


/* =====================================================
        INVALID ACTION
====================================================== */

response(
    false,
    "Invalid user management action."
);

?>