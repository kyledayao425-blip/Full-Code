<?php

/* =========================================================
   JPIC.IDC
   SAVE INTERVENTION
========================================================= */

header("Content-Type: application/json; charset=UTF-8");


/* =========================================================
   DATABASE CONNECTION
========================================================= */

require_once __DIR__ . "/../database/db-connect.php";


/* =========================================================
   MYSQLI ERROR MODE
========================================================= */

mysqli_report(
    MYSQLI_REPORT_ERROR |
    MYSQLI_REPORT_STRICT
);


/* =========================================================
   RESPONSE HELPER
========================================================= */

function sendResponse(
    array $response,
    int $statusCode = 200
) {

    http_response_code(
        $statusCode
    );

    echo json_encode(
        $response
    );

    exit;

}


/* =========================================================
   ONLY POST REQUESTS
========================================================= */

if (
    $_SERVER["REQUEST_METHOD"] !== "POST"
) {

    sendResponse(
        [
            "success" => false,
            "message" =>
                "Invalid request method."
        ],
        405
    );

}


/* =========================================================
   READ JSON REQUEST
========================================================= */

$rawInput =
    file_get_contents("php://input");


if (
    !$rawInput
) {

    sendResponse(
        [
            "success" => false,
            "message" =>
                "No intervention data was received."
        ],
        400
    );

}


$data =
    json_decode(
        $rawInput,
        true
    );


/* =========================================================
   VALIDATE JSON
========================================================= */

if (
    !is_array($data)
) {

    sendResponse(
        [
            "success" => false,
            "message" =>
                "Invalid JSON data."
        ],
        400
    );

}


/* =========================================================
   GET FORM DATA
========================================================= */


/*
 * Internal database ID of the scholar.
 */

$scholarId =
    isset($data["scholar_id"])
        ? intval($data["scholar_id"])
        : 0;


/*
 * Intervention type.
 */

$intervention =
    trim(
        $data["intervention"]
        ?? $data["intervention_type"]
        ?? ""
    );


/*
 * Intervention mode.
 */

$interventionMode =
    trim(
        $data["intervention_mode"]
        ?? ""
    );


/*
 * Intervention date.
 */

$interventionDate =
    trim(
        $data["intervention_date"]
        ?? ""
    );


/*
 * Concerns.
 */

$concerns =
    trim(
        $data["concerns"]
        ?? ""
    );


/*
 * Priority.
 */

$priority =
    trim(
        $data["priority"]
        ?? ""
    );


/*
 * Status.
 */

$status =
    trim(
        $data["status"]
        ?? ""
    );


/*
 * Remarks.
 */

$remarks =
    trim(
        $data["remarks"]
        ?? ""
    );


/*
 * Outcome.
 */

$outcome =
    trim(
        $data["outcome"]
        ?? ""
    );


/*
 * Follow-up date.
 */

$followUpDate =
    trim(
        $data["follow_up_date"]
        ?? ""
    );


/* =========================================================
   VALIDATION
========================================================= */

if (
    $scholarId <= 0
) {

    sendResponse(
        [
            "success" => false,
            "message" =>
                "A valid scholar is required."
        ],
        400
    );

}


if (
    $intervention === ""
) {

    sendResponse(
        [
            "success" => false,
            "message" =>
                "Please select an intervention type."
        ],
        400
    );

}


/*
 * Use today's date if no date was supplied.
 */

if (
    $interventionDate === ""
) {

    $interventionDate =
        date("Y-m-d");

}


/*
 * Default values.
 */

if (
    $priority === ""
) {

    $priority = "Low";

}


if (
    $status === ""
) {

    $status = "Scheduled";

}


/* =========================================================
   CHECK SCHOLAR
========================================================= */

try {

    $scholarSQL = "

        SELECT
            id,
            scholar_id,
            first_name,
            middle_name,
            last_name

        FROM scholars

        WHERE id = ?

        LIMIT 1

    ";


    $scholarStmt =
        mysqli_prepare(
            $conn,
            $scholarSQL
        );


    mysqli_stmt_bind_param(
        $scholarStmt,
        "i",
        $scholarId
    );


    mysqli_stmt_execute(
        $scholarStmt
    );


    $scholarResult =
        mysqli_stmt_get_result(
            $scholarStmt
        );


    $scholar =
        mysqli_fetch_assoc(
            $scholarResult
        );


    mysqli_stmt_close(
        $scholarStmt
    );


    if (
        !$scholar
    ) {

        sendResponse(
            [
                "success" => false,
                "message" =>
                    "Scholar was not found."
            ],
            404
        );

    }


    /* =====================================================
       INSERT INTERVENTION
    ===================================================== */

    $insertSQL = "

        INSERT INTO scholar_interventions (

            scholar_id,
            intervention,
            intervention_mode,
            intervention_date,
            concerns,
            priority,
            status,
            remarks,
            outcome,
            follow_up_date

        )

        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

    ";


    $insertStmt =
        mysqli_prepare(
            $conn,
            $insertSQL
        );


    mysqli_stmt_bind_param(
        $insertStmt,
        "isssssssss",
        $scholarId,
        $intervention,
        $interventionMode,
        $interventionDate,
        $concerns,
        $priority,
        $status,
        $remarks,
        $outcome,
        $followUpDate
    );


    mysqli_stmt_execute(
        $insertStmt
    );


    $interventionId =
        mysqli_insert_id(
            $conn
        );


    mysqli_stmt_close(
        $insertStmt
    );


    /* =====================================================
       SUCCESS
    ===================================================== */

    sendResponse(
        [
            "success" => true,

            "message" =>
                "Intervention has been saved successfully.",

            "intervention" => [

                "id" =>
                    $interventionId,

                "scholar_id" =>
                    $scholarId,

                "intervention" =>
                    $intervention,

                "intervention_mode" =>
                    $interventionMode,

                "intervention_date" =>
                    $interventionDate,

                "concerns" =>
                    $concerns,

                "priority" =>
                    $priority,

                "status" =>
                    $status,

                "remarks" =>
                    $remarks,

                "outcome" =>
                    $outcome,

                "follow_up_date" =>
                    $followUpDate

            ],

            "scholar" => [

                "id" =>
                    (int) $scholar["id"],

                "scholar_id" =>
                    $scholar["scholar_id"],

                "name" =>
                    trim(
                        $scholar["first_name"] .
                        " " .
                        $scholar["middle_name"] .
                        " " .
                        $scholar["last_name"]
                    )

            ]

        ]
    );


} catch (
    Throwable $e
) {

    error_log(
        "SAVE INTERVENTION ERROR: " .
        $e->getMessage()
    );


    sendResponse(
        [
            "success" => false,

            "message" =>
                "Unable to save intervention.",

            "error" =>
                $e->getMessage()
        ],
        500
    );

}


/* =========================================================
   CLOSE DATABASE
========================================================= */

mysqli_close(
    $conn
);

?>