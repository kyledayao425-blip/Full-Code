<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


/*
|--------------------------------------------------------------------------
| JSON RESPONSE
|--------------------------------------------------------------------------
*/

function sendResponse($data, $statusCode = 200)
{
    http_response_code($statusCode);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}


/*
|--------------------------------------------------------------------------
| GET ALL SCHOLARS
|--------------------------------------------------------------------------
|
| This endpoint is specifically for the Academics page.
|
| It reads academic information from the EXISTING
| scholars table.
|
| It does NOT create another scholar table.
|
|--------------------------------------------------------------------------
*/

try {

    $sql = "

        SELECT

            id,
            scholar_id,

            first_name,
            middle_name,
            last_name,

            photo,

            school_name,
            school_level,
            grade_year,
            school_id,

            average_grade,
            academic_status,

            study_problem,
            study_reason,

            target_grade,

            status

        FROM scholars

        ORDER BY
            last_name ASC,
            first_name ASC

    ";


    $result = mysqli_query(
        $conn,
        $sql
    );


    $scholars = [];


    /*
    |--------------------------------------------------------------------------
    | BUILD SCHOLAR LIST
    |--------------------------------------------------------------------------
    */

    while (
        $row = mysqli_fetch_assoc($result)
    ) {

        $scholars[] = [

            "id" =>
                (int) $row["id"],

            "scholar_id" =>
                $row["scholar_id"],

            "first_name" =>
                $row["first_name"],

            "middle_name" =>
                $row["middle_name"],

            "last_name" =>
                $row["last_name"],

            "photo" =>
                $row["photo"],

            "school_name" =>
                $row["school_name"],

            "school_level" =>
                $row["school_level"],

            "grade_year" =>
                $row["grade_year"],

            "school_id" =>
                $row["school_id"],

            "average_grade" =>
                $row["average_grade"],

            "academic_status" =>
                $row["academic_status"],

            "study_problem" =>
                $row["study_problem"],

            "study_reason" =>
                $row["study_reason"],

            "target_grade" =>
                $row["target_grade"],

            "status" =>
                $row["status"]

        ];

    }


    /*
    |--------------------------------------------------------------------------
    | RETURN DATA
    |--------------------------------------------------------------------------
    */

    sendResponse([

        "success" => true,

        "count" =>
            count($scholars),

        "scholars" =>
            $scholars

    ]);


} catch (Throwable $e) {


    /*
    |--------------------------------------------------------------------------
    | DATABASE ERROR
    |--------------------------------------------------------------------------
    */

    sendResponse([

        "success" => false,

        "message" =>
            "Database error: " .
            $e->getMessage(),

        "scholars" =>
            []

    ], 500);

}


/*
|--------------------------------------------------------------------------
| CLOSE CONNECTION
|--------------------------------------------------------------------------
*/

mysqli_close($conn);

?>