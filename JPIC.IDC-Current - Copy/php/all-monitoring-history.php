<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {

    /*
    |--------------------------------------------------------------------------
    | GET ALL ACADEMIC MONITORING HISTORY
    |--------------------------------------------------------------------------
    */

    $sql = "
        SELECT
            mh.id,
            mh.scholar_id,
            mh.activity_type,
            mh.title,
            mh.description,
            mh.old_record,
            mh.created_at,

            s.scholar_id AS scholar_code,
            s.first_name,
            s.middle_name,
            s.last_name,
            s.school_name,
            s.academic_status

        FROM monitoring_history mh

        LEFT JOIN scholars s
            ON mh.scholar_id = s.id

        ORDER BY mh.created_at DESC
    ";

    $result = mysqli_query($conn, $sql);

    $history = [];

    while ($row = mysqli_fetch_assoc($result)) {

        $history[] = $row;

    }

    echo json_encode([
        "success" => true,
        "count" => count($history),
        "history" => $history
    ]);

} catch (Throwable $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);

}