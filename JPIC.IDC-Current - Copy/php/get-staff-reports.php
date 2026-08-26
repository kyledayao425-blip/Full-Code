<?php

/* =========================================================
   JPIC.IDC
   GET STAFF REPORTS
========================================================= */

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


/* =========================================================
   RESPONSE HELPER
========================================================= */

function response($success, $data = [], $message = "")
{
    echo json_encode([
        "success" => $success,
        "message" => $message,
        "data" => $data
    ]);

    exit;
}


/* =========================================================
   SESSION CHECK
========================================================= */

if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["role"])
) {

    response(
        false,
        [],
        "Your session has expired. Please log in again."
    );

}


/* =========================================================
   GET CURRENT STAFF
========================================================= */

$staffUserId =
    (int) $_SESSION["user_id"];


$userRole =
    strtolower(
        trim(
            $_SESSION["role"]
        )
    );


if (
    $userRole !== "staff" &&
    $userRole !== "admin"
) {

    response(
        false,
        [],
        "You are not authorized to view staff reports."
    );

}


/* =========================================================
   GET REPORTS
========================================================= */

try {

    /*
       Staff users see their own reports.

       Admin users can see all reports.
    */

    if ($userRole === "admin") {

        $stmt =
            $conn->prepare("
                SELECT
                    id,
                    report_id,
                    staff_user_id,
                    staff_name,
                    report_type,
                    report_period,
                    title,
                    description,
                    status,
                    created_at,
                    updated_at

                FROM staff_reports

                ORDER BY created_at DESC
            ");

    }
    else {

        $stmt =
            $conn->prepare("
                SELECT
                    id,
                    report_id,
                    staff_user_id,
                    staff_name,
                    report_type,
                    report_period,
                    title,
                    description,
                    status,
                    created_at,
                    updated_at

                FROM staff_reports

                WHERE staff_user_id = ?

                ORDER BY created_at DESC
            ");


        $stmt->bind_param(
            "i",
            $staffUserId
        );

    }


    $stmt->execute();


    $result =
        $stmt->get_result();


    $reports = [];


    while($row = $result->fetch_assoc()){

        $reports[] = [

            "id" =>
                (int) $row["id"],

            "report_id" =>
                $row["report_id"],

            "staff_user_id" =>
                $row["staff_user_id"] !== null
                    ? (int) $row["staff_user_id"]
                    : null,

            "staff_name" =>
                $row["staff_name"],

            "type" =>
                $row["report_type"],

            "period" =>
                $row["report_period"],

            "title" =>
                $row["title"],

            "description" =>
                $row["description"],

            "status" =>
                $row["status"],

            "date" =>
                $row["created_at"],

            "created_at" =>
                $row["created_at"],

            "updated_at" =>
                $row["updated_at"]

        ];

    }


    $stmt->close();


    response(
        true,
        $reports,
        "Staff reports loaded successfully."
    );


}
catch(mysqli_sql_exception $e){

    response(
        false,
        [],
        "Database error: " . $e->getMessage()
    );

}
catch(Exception $e){

    response(
        false,
        [],
        "Server error: " . $e->getMessage()
    );

}

?>