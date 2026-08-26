<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(
    MYSQLI_REPORT_ERROR |
    MYSQLI_REPORT_STRICT
);


/* =========================================================
   GET SCHOLAR DATABASE ID
========================================================= */

$scholarID =
    isset($_GET["id"])
        ? (int) $_GET["id"]
        : 0;


if ($scholarID <= 0) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid scholar ID."
    ]);

    exit;
}


/* =========================================================
   GET MONITORING HISTORY
========================================================= */

try {

    $sql = "

        SELECT

            id,
            scholar_id,
            activity_type,
            title,
            description,

            old_record,

            created_at

        FROM monitoring_history

        WHERE scholar_id = ?

        ORDER BY
            created_at DESC,
            id DESC

    ";


    $stmt =
        mysqli_prepare(
            $conn,
            $sql
        );


    mysqli_stmt_bind_param(
        $stmt,
        "i",
        $scholarID
    );


    mysqli_stmt_execute(
        $stmt
    );


    $result =
        mysqli_stmt_get_result(
            $stmt
        );


    $history = [];


    while (
        $row =
        mysqli_fetch_assoc(
            $result
        )
    ) {

        $history[] = $row;

    }


    mysqli_stmt_close(
        $stmt
    );


    /* =====================================================
       RESPONSE
    ===================================================== */

    echo json_encode(

        [
            "success" => true,
            "history" => $history
        ],

        JSON_UNESCAPED_UNICODE

    );


}

catch (
    Throwable $error
) {

    error_log(
        "Monitoring History Error: " .
        $error->getMessage()
    );


    http_response_code(500);


    echo json_encode([

        "success" => false,

        "message" =>
            $error->getMessage()

    ]);

}

?>