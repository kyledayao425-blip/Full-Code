<?php

/* =========================================================
   JPIC.IDC
   ADMIN INTERVENTIONS
   FETCH SCHOLAR INTERVENTIONS
========================================================= */

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


/* =========================================================
                RESPONSE HELPER
========================================================= */

function sendResponse(
    $success,
    $message = "",
    $interventions = []
){

    echo json_encode(
        [
            "success" =>
                $success,

            "message" =>
                $message,

            "interventions" =>
                $interventions
        ],
        JSON_UNESCAPED_UNICODE
    );

    exit;

}


/* =========================================================
                DATABASE QUERY
========================================================= */

try {

    $sql = "

        SELECT

            si.id,

            si.scholar_id,

            si.intervention,

            si.intervention_mode,

            si.intervention_date,

            si.concerns,

            si.priority,

            si.status,

            si.remarks,

            si.outcome,

            si.created_at,


            s.scholar_id AS scholar_code,

            s.first_name,

            s.middle_name,

            s.last_name,

            s.photo,

            s.school_name,

            s.school_level,

            s.grade_year,

            s.academic_status


        FROM scholar_interventions si


        LEFT JOIN scholars s

            ON s.id = si.scholar_id


        ORDER BY

            si.intervention_date DESC,

            si.created_at DESC

    ";


    $result =
        $conn->query(
            $sql
        );


    $interventions = [];


    while(
        $row =
            $result->fetch_assoc()
    ){

        $fullName =
            trim(
                implode(
                    " ",
                    array_filter(
                        [
                            $row["first_name"] ?? "",
                            $row["middle_name"] ?? "",
                            $row["last_name"] ?? ""
                        ]
                    )
                )
            );


        if(
            $fullName === ""
        ){

            $fullName =
                "Unknown Scholar";

        }


        $interventions[] = [

            "id" =>
                (int)
                $row["id"],


            "scholar_id" =>
                (int)
                $row["scholar_id"],


            "scholar_code" =>
                $row["scholar_code"] ??
                "",


            "scholar_name" =>
                $fullName,


            "first_name" =>
                $row["first_name"] ??
                "",


            "middle_name" =>
                $row["middle_name"] ??
                "",


            "last_name" =>
                $row["last_name"] ??
                "",


            "photo" =>
                $row["photo"] ??
                "",


            "school_name" =>
                $row["school_name"] ??
                "",


            "school_level" =>
                $row["school_level"] ??
                "",


            "grade_year" =>
                $row["grade_year"] ??
                "",


            "academic_status" =>
                $row["academic_status"] ??
                "",


            "intervention" =>
                $row["intervention"] ??
                "",


            "intervention_mode" =>
                $row["intervention_mode"] ??
                "",


            "intervention_date" =>
                $row["intervention_date"] ??
                "",


            "concerns" =>
                $row["concerns"] ??
                "",


            "priority" =>
                $row["priority"] ??
                "",


            "status" =>
                $row["status"] ??
                "",


            "remarks" =>
                $row["remarks"] ??
                "",


            "outcome" =>
                $row["outcome"] ??
                "",


            "created_at" =>
                $row["created_at"] ??
                ""

        ];

    }


    sendResponse(
        true,
        "Scholar interventions loaded successfully.",
        $interventions
    );


}
catch(
    Throwable $error
){

    error_log(
        "Scholar intervention loading error: " .
        $error->getMessage()
    );


    sendResponse(
        false,
        "Unable to load scholar interventions.",
        []
    );

}

?>