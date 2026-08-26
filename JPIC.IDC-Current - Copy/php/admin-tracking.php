<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {

    /*
    =====================================================
                    GET ACTION
    =====================================================
    */

    $action =
        $_GET["action"]
        ?? $_POST["action"]
        ?? "";


    /*
    =====================================================
                    LIST SCHOLARS
                    GET: admin-tracking.php?action=list
    =====================================================
    */

    if ($action === "list") {

        $sql = "
            SELECT *
            FROM scholars
            ORDER BY id DESC
        ";


        $result =
            mysqli_query(
                $conn,
                $sql
            );


        $scholars = [];


        while (
            $row =
                mysqli_fetch_assoc(
                    $result
                )
        ) {

            $scholars[] =
                $row;

        }


        echo json_encode([
            "success" => true,
            "count" => count($scholars),
            "data" => $scholars
        ]);


        mysqli_free_result(
            $result
        );


        mysqli_close(
            $conn
        );


        exit;

    }



    /*
    =====================================================
                    CREATE SCHOLAR
                    POST: action=create
    =====================================================
    */

    if ($action === "create") {

        /*
        -------------------------------------------------
                    COLLECT FORM DATA
        -------------------------------------------------
        */

        $scholar_id =
            trim(
                $_POST["scholar_id"]
                ?? ""
            );


        $lrn_number =
            trim(
                $_POST["lrn_number"]
                ?? ""
            );


        $first_name =
            trim(
                $_POST["first_name"]
                ?? ""
            );


        $middle_name =
            trim(
                $_POST["middle_name"]
                ?? ""
            );


        $last_name =
            trim(
                $_POST["last_name"]
                ?? ""
            );


        $gender =
            trim(
                $_POST["gender"]
                ?? ""
            );


        $birth_date =
            trim(
                $_POST["birth_date"]
                ?? ""
            );


        $age =
            isset($_POST["age"])
            && $_POST["age"] !== ""
                ? (int) $_POST["age"]
                : null;


        $area_code =
            trim(
                $_POST["area_code"]
                ?? ""
            );


        $barangay_city =
            trim(
                $_POST["barangay_city"]
                ?? ""
            );


        $complete_address =
            trim(
                $_POST["complete_address"]
                ?? ""
            );


        $school_name =
            trim(
                $_POST["school_name"]
                ?? ""
            );


        $school_level =
            trim(
                $_POST["school_level"]
                ?? ""
            );


        $grade_year =
            trim(
                $_POST["grade_year"]
                ?? ""
            );


        $school_id =
            trim(
                $_POST["school_id"]
                ?? ""
            );


        $average_grade =
            trim(
                $_POST["average_grade"]
                ?? ""
            );


        $academic_status =
            trim(
                $_POST["academic_status"]
                ?? ""
            );


        $target_grade =
            trim(
                $_POST["target_grade"]
                ?? ""
            );


        $status =
            trim(
                $_POST["status"]
                ?? "Active"
            );


        $years_sponsored =
            trim(
                $_POST["years_sponsored"]
                ?? ""
            );


        $monthly_income =
            trim(
                $_POST["monthly_income"]
                ?? ""
            );


        $father_name =
            trim(
                $_POST["father_name"]
                ?? ""
            );


        $father_occupation =
            trim(
                $_POST["father_occupation"]
                ?? ""
            );


        $mother_name =
            trim(
                $_POST["mother_name"]
                ?? ""
            );


        $mother_occupation =
            trim(
                $_POST["mother_occupation"]
                ?? ""
            );


        $guardian_name =
            trim(
                $_POST["guardian_name"]
                ?? ""
            );


        $guardian_relation =
            trim(
                $_POST["guardian_relation"]
                ?? ""
            );


        $guardian_contact =
            trim(
                $_POST["guardian_contact"]
                ?? ""
            );


        $guardian_occupation =
            trim(
                $_POST["guardian_occupation"]
                ?? ""
            );



        /*
        -------------------------------------------------
                    REQUIRED INFORMATION
        -------------------------------------------------
        */

        if (
            $scholar_id === ""
            ||
            $first_name === ""
            ||
            $last_name === ""
        ) {

            http_response_code(
                400
            );


            echo json_encode([
                "success" => false,
                "message" =>
                    "Scholar ID, first name, and last name are required."
            ]);


            exit;

        }



        /*
        -------------------------------------------------
                    CHECK DUPLICATE SCHOLAR ID
        -------------------------------------------------
        */

        $checkSql = "
            SELECT id
            FROM scholars
            WHERE scholar_id = ?
            LIMIT 1
        ";


        $checkStmt =
            mysqli_prepare(
                $conn,
                $checkSql
            );


        mysqli_stmt_bind_param(
            $checkStmt,
            "s",
            $scholar_id
        );


        mysqli_stmt_execute(
            $checkStmt
        );


        $checkResult =
            mysqli_stmt_get_result(
                $checkStmt
            );


        if (
            mysqli_num_rows(
                $checkResult
            ) > 0
        ) {

            mysqli_stmt_close(
                $checkStmt
            );


            http_response_code(
                409
            );


            echo json_encode([
                "success" => false,
                "message" =>
                    "Scholar ID already exists."
            ]);


            exit;

        }


        mysqli_stmt_close(
            $checkStmt
        );



        /*
        -------------------------------------------------
                    INSERT SCHOLAR
        -------------------------------------------------
        */

        $sql = "
            INSERT INTO scholars (

                scholar_id,
                lrn_number,
                first_name,
                middle_name,
                last_name,
                gender,
                birth_date,
                age,
                area_code,
                barangay_city,
                complete_address,
                school_name,
                school_level,
                grade_year,
                school_id,
                average_grade,
                academic_status,
                target_grade,
                status,
                years_sponsored,
                monthly_income,
                father_name,
                father_occupation,
                mother_name,
                mother_occupation,
                guardian_name,
                guardian_relation,
                guardian_contact,
                guardian_occupation,
                updated_at

            )
            VALUES (

                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                NOW()

            )
        ";


        $stmt =
            mysqli_prepare(
                $conn,
                $sql
            );


        /*
            29 values are being supplied.

            7 strings
            1 integer (age)
            21 strings

            Total = 29
        */

        mysqli_stmt_bind_param(
            $stmt,
            "sssssssisssssssssssssssssssss",
            $scholar_id,
            $lrn_number,
            $first_name,
            $middle_name,
            $last_name,
            $gender,
            $birth_date,
            $age,
            $area_code,
            $barangay_city,
            $complete_address,
            $school_name,
            $school_level,
            $grade_year,
            $school_id,
            $average_grade,
            $academic_status,
            $target_grade,
            $status,
            $years_sponsored,
            $monthly_income,
            $father_name,
            $father_occupation,
            $mother_name,
            $mother_occupation,
            $guardian_name,
            $guardian_relation,
            $guardian_contact,
            $guardian_occupation
        );


        mysqli_stmt_execute(
            $stmt
        );


        $newScholarId =
            mysqli_insert_id(
                $conn
            );


        mysqli_stmt_close(
            $stmt
        );



        /*
        -------------------------------------------------
                    SUCCESS RESPONSE
        -------------------------------------------------
        */

        echo json_encode([
            "success" => true,
            "message" =>
                "Scholar added successfully.",
            "id" =>
                $newScholarId
        ]);


        mysqli_close(
            $conn
        );


        exit;

    }



    /*
    =====================================================
                    UPDATE SCHOLAR
                    POST: action=update
    =====================================================
    */

    if ($action === "update") {

        if (
            !isset($_POST["id"])
            ||
            !is_numeric(
                $_POST["id"]
            )
        ) {

            http_response_code(
                400
            );


            echo json_encode([
                "success" => false,
                "message" =>
                    "Invalid scholar ID."
            ]);


            exit;

        }


        $id =
            (int) $_POST["id"];



        /*
        -------------------------------------------------
                    COLLECT FORM DATA
        -------------------------------------------------
        */

        $scholar_id =
            trim(
                $_POST["scholar_id"]
                ?? ""
            );


        $lrn_number =
            trim(
                $_POST["lrn_number"]
                ?? ""
            );


        $first_name =
            trim(
                $_POST["first_name"]
                ?? ""
            );


        $middle_name =
            trim(
                $_POST["middle_name"]
                ?? ""
            );


        $last_name =
            trim(
                $_POST["last_name"]
                ?? ""
            );


        $gender =
            trim(
                $_POST["gender"]
                ?? ""
            );


        $birth_date =
            trim(
                $_POST["birth_date"]
                ?? ""
            );


        $age =
            isset($_POST["age"])
            && $_POST["age"] !== ""
                ? (int) $_POST["age"]
                : null;


        $area_code =
            trim(
                $_POST["area_code"]
                ?? ""
            );


        $barangay_city =
            trim(
                $_POST["barangay_city"]
                ?? ""
            );


        $complete_address =
            trim(
                $_POST["complete_address"]
                ?? ""
            );


        $school_name =
            trim(
                $_POST["school_name"]
                ?? ""
            );


        $school_level =
            trim(
                $_POST["school_level"]
                ?? ""
            );


        $grade_year =
            trim(
                $_POST["grade_year"]
                ?? ""
            );


        $school_id =
            trim(
                $_POST["school_id"]
                ?? ""
            );


        $average_grade =
            trim(
                $_POST["average_grade"]
                ?? ""
            );


        $academic_status =
            trim(
                $_POST["academic_status"]
                ?? ""
            );


        $target_grade =
            trim(
                $_POST["target_grade"]
                ?? ""
            );


        $status =
            trim(
                $_POST["status"]
                ?? "Active"
            );


        $years_sponsored =
            trim(
                $_POST["years_sponsored"]
                ?? ""
            );


        $monthly_income =
            trim(
                $_POST["monthly_income"]
                ?? ""
            );


        $father_name =
            trim(
                $_POST["father_name"]
                ?? ""
            );


        $father_occupation =
            trim(
                $_POST["father_occupation"]
                ?? ""
            );


        $mother_name =
            trim(
                $_POST["mother_name"]
                ?? ""
            );


        $mother_occupation =
            trim(
                $_POST["mother_occupation"]
                ?? ""
            );


        $guardian_name =
            trim(
                $_POST["guardian_name"]
                ?? ""
            );


        $guardian_relation =
            trim(
                $_POST["guardian_relation"]
                ?? ""
            );


        $guardian_contact =
            trim(
                $_POST["guardian_contact"]
                ?? ""
            );


        $guardian_occupation =
            trim(
                $_POST["guardian_occupation"]
                ?? ""
            );



        /*
        -------------------------------------------------
                    REQUIRED INFORMATION
        -------------------------------------------------
        */

        if (
            $scholar_id === ""
            ||
            $first_name === ""
            ||
            $last_name === ""
        ) {

            http_response_code(
                400
            );


            echo json_encode([
                "success" => false,
                "message" =>
                    "Scholar ID, first name, and last name are required."
            ]);


            exit;

        }



        /*
        -------------------------------------------------
                    CHECK DUPLICATE SCHOLAR ID
                    EXCEPT CURRENT SCHOLAR
        -------------------------------------------------
        */

        $checkSql = "
            SELECT id
            FROM scholars
            WHERE scholar_id = ?
            AND id != ?
            LIMIT 1
        ";


        $checkStmt =
            mysqli_prepare(
                $conn,
                $checkSql
            );


        mysqli_stmt_bind_param(
            $checkStmt,
            "si",
            $scholar_id,
            $id
        );


        mysqli_stmt_execute(
            $checkStmt
        );


        $checkResult =
            mysqli_stmt_get_result(
                $checkStmt
            );


        if (
            mysqli_num_rows(
                $checkResult
            ) > 0
        ) {

            mysqli_stmt_close(
                $checkStmt
            );


            http_response_code(
                409
            );


            echo json_encode([
                "success" => false,
                "message" =>
                    "Scholar ID already exists."
            ]);


            exit;

        }


        mysqli_stmt_close(
            $checkStmt
        );



        /*
        -------------------------------------------------
                    UPDATE DATABASE
        -------------------------------------------------
        */

        $sql = "
            UPDATE scholars
            SET

                scholar_id = ?,
                lrn_number = ?,
                first_name = ?,
                middle_name = ?,
                last_name = ?,
                gender = ?,
                birth_date = ?,
                age = ?,
                area_code = ?,
                barangay_city = ?,
                complete_address = ?,
                school_name = ?,
                school_level = ?,
                grade_year = ?,
                school_id = ?,
                average_grade = ?,
                academic_status = ?,
                target_grade = ?,
                status = ?,
                years_sponsored = ?,
                monthly_income = ?,
                father_name = ?,
                father_occupation = ?,
                mother_name = ?,
                mother_occupation = ?,
                guardian_name = ?,
                guardian_relation = ?,
                guardian_contact = ?,
                guardian_occupation = ?,
                updated_at = NOW()

            WHERE id = ?
        ";


        $stmt =
            mysqli_prepare(
                $conn,
                $sql
            );


        /*
            30 values:

            7 strings
            1 integer (age)
            21 strings
            1 integer (database ID)
        */

        mysqli_stmt_bind_param(
            $stmt,
            "sssssssisssssssssssssssssssssi",
            $scholar_id,
            $lrn_number,
            $first_name,
            $middle_name,
            $last_name,
            $gender,
            $birth_date,
            $age,
            $area_code,
            $barangay_city,
            $complete_address,
            $school_name,
            $school_level,
            $grade_year,
            $school_id,
            $average_grade,
            $academic_status,
            $target_grade,
            $status,
            $years_sponsored,
            $monthly_income,
            $father_name,
            $father_occupation,
            $mother_name,
            $mother_occupation,
            $guardian_name,
            $guardian_relation,
            $guardian_contact,
            $guardian_occupation,
            $id
        );


        mysqli_stmt_execute(
            $stmt
        );


        mysqli_stmt_close(
            $stmt
        );


        echo json_encode([
            "success" => true,
            "message" =>
                "Scholar record updated successfully."
        ]);


        mysqli_close(
            $conn
        );


        exit;

    }



    /*
    =====================================================
                    DELETE SCHOLAR
                    POST: action=delete
    =====================================================
    */

    if ($action === "delete") {

        if (
            !isset($_POST["id"])
            ||
            !is_numeric(
                $_POST["id"]
            )
        ) {

            http_response_code(
                400
            );


            echo json_encode([
                "success" => false,
                "message" =>
                    "Invalid scholar ID."
            ]);


            exit;

        }


        $scholarId =
            (int) $_POST["id"];



        /*
        -------------------------------------------------
                    CHECK SCHOLAR
        -------------------------------------------------
        */

        $checkSql = "
            SELECT id
            FROM scholars
            WHERE id = ?
            LIMIT 1
        ";


        $checkStmt =
            mysqli_prepare(
                $conn,
                $checkSql
            );


        mysqli_stmt_bind_param(
            $checkStmt,
            "i",
            $scholarId
        );


        mysqli_stmt_execute(
            $checkStmt
        );


        $checkResult =
            mysqli_stmt_get_result(
                $checkStmt
            );


        if (
            mysqli_num_rows(
                $checkResult
            ) === 0
        ) {

            mysqli_stmt_close(
                $checkStmt
            );


            http_response_code(
                404
            );


            echo json_encode([
                "success" => false,
                "message" =>
                    "Scholar not found."
            ]);


            exit;

        }


        mysqli_stmt_close(
            $checkStmt
        );



        /*
        -------------------------------------------------
                    DELETE SCHOLAR
        -------------------------------------------------
        */

        $deleteSql = "
            DELETE FROM scholars
            WHERE id = ?
        ";


        $deleteStmt =
            mysqli_prepare(
                $conn,
                $deleteSql
            );


        mysqli_stmt_bind_param(
            $deleteStmt,
            "i",
            $scholarId
        );


        mysqli_stmt_execute(
            $deleteStmt
        );


        mysqli_stmt_close(
            $deleteStmt
        );


        echo json_encode([
            "success" => true,
            "message" =>
                "Scholar deleted successfully."
        ]);


        mysqli_close(
            $conn
        );


        exit;

    }



    /*
    =====================================================
                    INVALID ACTION
    =====================================================
    */

    http_response_code(
        400
    );


    echo json_encode([
        "success" => false,
        "message" =>
            "Invalid or missing action."
    ]);


}
catch (Throwable $e) {

    http_response_code(
        500
    );


    echo json_encode([
        "success" => false,
        "message" =>
            $e->getMessage()
    ]);

}


if (
    isset($conn)
    &&
    $conn instanceof mysqli
) {

    mysqli_close(
        $conn
    );

}

?>