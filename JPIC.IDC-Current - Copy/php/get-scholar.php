<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";


/*
|--------------------------------------------------------------------------
| DATABASE ERROR REPORTING
|--------------------------------------------------------------------------
*/

mysqli_report(
    MYSQLI_REPORT_ERROR |
    MYSQLI_REPORT_STRICT
);


/*
|--------------------------------------------------------------------------
| HELPER: JSON RESPONSE
|--------------------------------------------------------------------------
*/

function sendResponse(
    $data,
    $statusCode = 200
) {

    http_response_code(
        $statusCode
    );

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;

}


/*
|--------------------------------------------------------------------------
| GET SCHOLAR ID
|--------------------------------------------------------------------------
*/

$scholarId =
    isset($_GET["id"])
        ? (int) $_GET["id"]
        : 0;


try {

    /*
    |--------------------------------------------------------------------------
    | SINGLE SCHOLAR
    |--------------------------------------------------------------------------
    */

    if (
        $scholarId > 0
    ) {

        /*
        |--------------------------------------------------------------------------
        | GET SCHOLAR
        |--------------------------------------------------------------------------
        */

        $sql = "

            SELECT
                id,
                scholar_id,
                date_registered,

                area_code,
                lrn_number,
                barangay_city,
                complete_address,

                first_name,
                middle_name,
                last_name,

                gender,
                birth_date,
                age,

                photo,

                father_name,
                father_occupation,

                mother_name,
                mother_occupation,

                guardian_name,
                guardian_relation,
                guardian_contact,
                guardian_occupation,

                years_sponsored,
                monthly_income,

                school_name,
                school_level,
                grade_year,
                school_id,

                average_grade,
                academic_status,

                study_problem,
                study_reason,
                preschool_name,

                target_grade,

                status

            FROM scholars

            WHERE id = ?

            LIMIT 1

        ";


        $stmt =
            mysqli_prepare(
                $conn,
                $sql
            );


        mysqli_stmt_bind_param(
            $stmt,
            "i",
            $scholarId
        );


        mysqli_stmt_execute(
            $stmt
        );


        $result =
            mysqli_stmt_get_result(
                $stmt
            );


        $scholar =
            mysqli_fetch_assoc(
                $result
            );


        mysqli_stmt_close(
            $stmt
        );


        /*
        |--------------------------------------------------------------------------
        | SCHOLAR NOT FOUND
        |--------------------------------------------------------------------------
        */

        if (
            !$scholar
        ) {

            sendResponse(
                [
                    "success" => false,
                    "message" =>
                        "Scholar not found."
                ],
                404
            );

        }


        /*
        |--------------------------------------------------------------------------
        | BASIC SCHOLAR DATA
        |--------------------------------------------------------------------------
        */

        $scholarData = [

            "id" =>
                (int) $scholar["id"],

            "scholar_id" =>
                $scholar["scholar_id"],

            "date_registered" =>
                $scholar["date_registered"],


            /*
            |--------------------------------------------------------------------------
            | PERSONAL INFORMATION
            |--------------------------------------------------------------------------
            */

            "area_code" =>
                $scholar["area_code"],

            "lrn_number" =>
                $scholar["lrn_number"],

            "barangay_city" =>
                $scholar["barangay_city"],

            "complete_address" =>
                $scholar["complete_address"],

            "first_name" =>
                $scholar["first_name"],

            "middle_name" =>
                $scholar["middle_name"],

            "last_name" =>
                $scholar["last_name"],

            "gender" =>
                $scholar["gender"],

            "birth_date" =>
                $scholar["birth_date"],

            "age" =>
                $scholar["age"],

            "photo" =>
                $scholar["photo"],


            /*
            |--------------------------------------------------------------------------
            | FAMILY INFORMATION
            |--------------------------------------------------------------------------
            */

            "father_name" =>
                $scholar["father_name"],

            "father_occupation" =>
                $scholar["father_occupation"],

            "mother_name" =>
                $scholar["mother_name"],

            "mother_occupation" =>
                $scholar["mother_occupation"],

            "guardian_name" =>
                $scholar["guardian_name"],

            "guardian_relation" =>
                $scholar["guardian_relation"],

            "guardian_contact" =>
                $scholar["guardian_contact"],

            "guardian_occupation" =>
                $scholar["guardian_occupation"],

            "years_sponsored" =>
                $scholar["years_sponsored"],

            "monthly_income" =>
                $scholar["monthly_income"],


            /*
            |--------------------------------------------------------------------------
            | SCHOOL INFORMATION
            |--------------------------------------------------------------------------
            */

            "school_name" =>
                $scholar["school_name"],

            "school_level" =>
                $scholar["school_level"],

            "grade_year" =>
                $scholar["grade_year"],

            "school_id" =>
                $scholar["school_id"],

            "average_grade" =>
                $scholar["average_grade"],

            "academic_status" =>
                $scholar["academic_status"],

            "study_problem" =>
                $scholar["study_problem"],

            "study_reason" =>
                $scholar["study_reason"],

            "preschool_name" =>
                $scholar["preschool_name"],

            "target_grade" =>
                $scholar["target_grade"],


            /*
            |--------------------------------------------------------------------------
            | SCHOLAR STATUS
            |--------------------------------------------------------------------------
            */

            "status" =>
                $scholar["status"],


            /*
            |--------------------------------------------------------------------------
            | RELATED DATA
            |--------------------------------------------------------------------------
            */

            "family_members" =>
                [],

            "subjects" =>
                [],

            "interventions" =>
                []

        ];


        /*
        |--------------------------------------------------------------------------
        | GET FAMILY MEMBERS
        |--------------------------------------------------------------------------
        */

        $familySql = "

            SELECT
                id,
                scholar_id,
                member_name,
                relationship,
                age,
                civil_status,
                gender,
                education,
                occupation,
                income,
                remarks,
                created_at

            FROM family_members

            WHERE scholar_id = ?

            ORDER BY id ASC

        ";


        $familyStmt =
            mysqli_prepare(
                $conn,
                $familySql
            );


        mysqli_stmt_bind_param(
            $familyStmt,
            "i",
            $scholarId
        );


        mysqli_stmt_execute(
            $familyStmt
        );


        $familyResult =
            mysqli_stmt_get_result(
                $familyStmt
            );


        while (
            $family =
            mysqli_fetch_assoc(
                $familyResult
            )
        ) {

            $scholarData[
                "family_members"
            ][] = [

                "id" =>
                    (int) $family["id"],

                "scholar_id" =>
                    (int) $family["scholar_id"],

                "member_name" =>
                    $family["member_name"],

                "relationship" =>
                    $family["relationship"],

                "age" =>
                    $family["age"],

                "civil_status" =>
                    $family["civil_status"],

                "gender" =>
                    $family["gender"],

                "education" =>
                    $family["education"],

                "occupation" =>
                    $family["occupation"],

                "income" =>
                    $family["income"],

                "remarks" =>
                    $family["remarks"],

                "created_at" =>
                    $family["created_at"]

            ];

        }


        mysqli_stmt_close(
            $familyStmt
        );


        /*
        |--------------------------------------------------------------------------
        | GET SUBJECTS
        |--------------------------------------------------------------------------
        */

        $subjectSql = "

            SELECT
                id,
                scholar_id,
                subject_name,
                difficulty,
                remarks,
                created_at

            FROM subjects

            WHERE scholar_id = ?

            ORDER BY id ASC

        ";


        $subjectStmt =
            mysqli_prepare(
                $conn,
                $subjectSql
            );


        mysqli_stmt_bind_param(
            $subjectStmt,
            "i",
            $scholarId
        );


        mysqli_stmt_execute(
            $subjectStmt
        );


        $subjectResult =
            mysqli_stmt_get_result(
                $subjectStmt
            );


        while (
            $subject =
            mysqli_fetch_assoc(
                $subjectResult
            )
        ) {

            $scholarData[
                "subjects"
            ][] = [

                "id" =>
                    (int) $subject["id"],

                "scholar_id" =>
                    (int) $subject["scholar_id"],

                "subject_name" =>
                    $subject["subject_name"],

                "difficulty" =>
                    $subject["difficulty"],

                "remarks" =>
                    $subject["remarks"],

                "created_at" =>
                    $subject["created_at"]

            ];

        }


        mysqli_stmt_close(
            $subjectStmt
        );


        /*
        |--------------------------------------------------------------------------
        | GET SCHOLAR INTERVENTIONS
        |--------------------------------------------------------------------------
        |
        | IMPORTANT:
        | Retrieve all fields needed by the
        | Intervention History + View modal.
        |
        |--------------------------------------------------------------------------
        */

        $interventionSql = "

            SELECT
                id,
                scholar_id,
                intervention,
                intervention_mode,
                intervention_date,
                concerns,
                priority,
                status,
                remarks,
                outcome,
                follow_up_date,
                created_at

            FROM scholar_interventions

            WHERE scholar_id = ?

            ORDER BY id DESC

        ";


        $interventionStmt =
            mysqli_prepare(
                $conn,
                $interventionSql
            );


        mysqli_stmt_bind_param(
            $interventionStmt,
            "i",
            $scholarId
        );


        mysqli_stmt_execute(
            $interventionStmt
        );


        $interventionResult =
            mysqli_stmt_get_result(
                $interventionStmt
            );


        while (
            $intervention =
            mysqli_fetch_assoc(
                $interventionResult
            )
        ) {

            $scholarData[
                "interventions"
            ][] = [

                "id" =>
                    (int) $intervention["id"],

                "scholar_id" =>
                    (int) $intervention["scholar_id"],

                "intervention" =>
                    $intervention["intervention"],

                "intervention_mode" =>
                    $intervention["intervention_mode"],

                "intervention_date" =>
                    $intervention["intervention_date"],

                "concerns" =>
                    $intervention["concerns"],

                "priority" =>
                    $intervention["priority"],

                "status" =>
                    $intervention["status"],

                "remarks" =>
                    $intervention["remarks"],

                "outcome" =>
                    $intervention["outcome"],

                "follow_up_date" =>
                    $intervention["follow_up_date"],

                "created_at" =>
                    $intervention["created_at"]

            ];

        }


        mysqli_stmt_close(
            $interventionStmt
        );


        /*
        |--------------------------------------------------------------------------
        | RETURN SINGLE SCHOLAR
        |--------------------------------------------------------------------------
        */

        sendResponse(
            [
                "success" => true,

                "scholar" =>
                    $scholarData
            ]
        );

    }


    /*
    |--------------------------------------------------------------------------
    | GET ALL SCHOLARS
    |--------------------------------------------------------------------------
    */

    $sql = "

        SELECT
            id,
            scholar_id,
            date_registered,

            first_name,
            middle_name,
            last_name,

            gender,
            birth_date,
            age,

            photo,

            school_name,
            school_level,
            grade_year,

            guardian_name,

            status

        FROM scholars

        ORDER BY id DESC

    ";


    $result =
        mysqli_query(
            $conn,
            $sql
        );


    /*
    |--------------------------------------------------------------------------
    | BUILD SCHOLAR ARRAY
    |--------------------------------------------------------------------------
    */

    $scholars = [];


    while (
        $row =
        mysqli_fetch_assoc(
            $result
        )
    ) {

        $scholars[] = [

            "id" =>
                (int) $row["id"],

            "scholar_id" =>
                $row["scholar_id"],

            "date_registered" =>
                $row["date_registered"],

            "first_name" =>
                $row["first_name"],

            "middle_name" =>
                $row["middle_name"],

            "last_name" =>
                $row["last_name"],

            "gender" =>
                $row["gender"],

            "birth_date" =>
                $row["birth_date"],

            "age" =>
                $row["age"],

            "photo" =>
                $row["photo"],

            "school_name" =>
                $row["school_name"],

            "school_level" =>
                $row["school_level"],

            "grade_year" =>
                $row["grade_year"],

            "guardian_name" =>
                $row["guardian_name"],

            "status" =>
                $row["status"]

        ];

    }


    /*
    |--------------------------------------------------------------------------
    | RETURN ALL SCHOLARS
    |--------------------------------------------------------------------------
    */

    sendResponse(
        [

            "success" => true,

            "count" =>
                count($scholars),

            "scholars" =>
                $scholars

        ]
    );


} catch (
    Throwable $e
) {

    /*
    |--------------------------------------------------------------------------
    | DATABASE ERROR
    |--------------------------------------------------------------------------
    */

    sendResponse(
        [

            "success" => false,

            "message" =>
                "Database error: " .
                $e->getMessage(),

            "scholars" =>
                []

        ],
        500
    );

}


/*
|--------------------------------------------------------------------------
| CLOSE CONNECTION
|--------------------------------------------------------------------------
*/

mysqli_close(
    $conn
);

?>