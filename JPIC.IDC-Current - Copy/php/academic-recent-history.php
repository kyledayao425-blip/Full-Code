<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(
    MYSQLI_REPORT_ERROR |
    MYSQLI_REPORT_STRICT
);

try {

    /*
     * GLOBAL ACADEMIC MONITORING HISTORY
     *
     * This endpoint is separate from monitoring-history.php.
     * The existing endpoint is still used for one scholar.
     *
     * This endpoint returns recent academic updates
     * from ALL scholars.
     */

    $sql = "

        SELECT

            mh.id,
            mh.scholar_id,

            s.scholar_id AS scholar_code,

            CONCAT_WS(
                ' ',
                NULLIF(s.first_name, ''),
                NULLIF(s.middle_name, ''),
                NULLIF(s.last_name, '')
            ) AS scholar_name,

            s.school_name,
            s.academic_status,

            mh.activity_type,
            mh.title,
            mh.description,
            mh.old_record,
            mh.created_at

        FROM monitoring_history mh

        LEFT JOIN scholars s
            ON s.id = mh.scholar_id

        WHERE mh.activity_type = 'academic_update'

        ORDER BY
            mh.created_at DESC,
            mh.id DESC

        LIMIT 100

    ";

    $result =
        mysqli_query(
            $conn,
            $sql
        );

    $history = [];

    while (
        $row =
            mysqli_fetch_assoc($result)
    ) {

        $history[] = [

            "id" =>
                (int) $row["id"],

            "scholar_id" =>
                (int) $row["scholar_id"],

            "scholar_code" =>
                $row["scholar_code"] ?? "",

            "scholar_name" =>
                $row["scholar_name"] ?? "Unknown Scholar",

            "school_name" =>
                $row["school_name"] ?? "",

            "academic_status" =>
                $row["academic_status"] ?? "",

            "activity_type" =>
                $row["activity_type"] ?? "",

            "title" =>
                $row["title"] ?? "Academic Record Updated",

            "description" =>
                $row["description"] ?? "Academic record was updated.",

            "old_record" =>
                $row["old_record"] ?? null,

            "created_at" =>
                $row["created_at"] ?? null

        ];

    }

    echo json_encode(
        [
            "success" => true,
            "count" => count($history),
            "history" => $history
        ],
        JSON_UNESCAPED_UNICODE
    );

}

catch (
    Throwable $error
) {

    http_response_code(500);

    echo json_encode(
        [
            "success" => false,
            "message" =>
                $error->getMessage(),
            "history" => []
        ],
        JSON_UNESCAPED_UNICODE
    );

}

?>
