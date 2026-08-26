<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "db-connect.php";


/* =====================================================
        SCHOLARSHIP PROGRAMS API
===================================================== */


/* =====================================================
        GET
        -------------------------------------------------
        Returns all scholarship programs
===================================================== */

if ($_SERVER["REQUEST_METHOD"] === "GET") {

    try {

        $sql = "
            SELECT
                id,
                program_code,
                program_name,
                description,
                school_year,
                status,
                education_level,
                endorsement_type,
                coverage,
                created_at,
                updated_at
            FROM scholarship_programs
            ORDER BY id DESC
        ";


        $result = $conn->query($sql);


        if (!$result) {

            throw new Exception(
                "Database query failed: " . $conn->error
            );

        }


        $programs = [];


        while ($row = $result->fetch_assoc()) {

            /*
                Scholar count will be connected to
                scholar_scholarships after the program
                management CRUD is completed.
            */

            $row["scholars"] = 0;


            $programs[] = $row;

        }


        echo json_encode(
            [
                "success" => true,
                "programs" => $programs
            ],
            JSON_UNESCAPED_UNICODE
        );


    }
    catch (Exception $e) {

        http_response_code(500);


        echo json_encode(
            [
                "success" => false,
                "message" => $e->getMessage(),
                "programs" => []
            ],
            JSON_UNESCAPED_UNICODE
        );

    }


    exit;

}



/* =====================================================
        POST
        -------------------------------------------------
        Creates a new scholarship program
===================================================== */

if ($_SERVER["REQUEST_METHOD"] === "POST") {

    try {

        $input =
            json_decode(
                file_get_contents("php://input"),
                true
            );


        if (!is_array($input)) {

            throw new Exception(
                "Invalid request data."
            );

        }


        $programCode =
            trim(
                $input["program_code"] ?? ""
            );


        $programName =
            trim(
                $input["program_name"] ?? ""
            );


        $description =
            trim(
                $input["description"] ?? ""
            );


        $schoolYear =
            trim(
                $input["school_year"] ?? ""
            );


        $status =
            trim(
                $input["status"] ?? "active"
            );


        $educationLevel =
            trim(
                $input["education_level"] ?? ""
            );


        $endorsementType =
            trim(
                $input["endorsement_type"] ?? ""
            );


        $coverage =
            trim(
                $input["coverage"] ?? ""
            );


        /* =================================================
                VALIDATION
        ================================================= */

        if ($programCode === "") {

            throw new Exception(
                "Program code is required."
            );

        }


        if ($programName === "") {

            throw new Exception(
                "Program name is required."
            );

        }


        if ($schoolYear === "") {

            throw new Exception(
                "School year is required."
            );

        }


        if ($educationLevel === "") {

            throw new Exception(
                "Education level is required."
            );

        }


        if ($endorsementType === "") {

            throw new Exception(
                "Endorsement type is required."
            );

        }


        if (
            $status !== "active" &&
            $status !== "inactive"
        ) {

            $status = "active";

        }


        /* =================================================
                CHECK DUPLICATE PROGRAM CODE
        ================================================= */

        $checkSql = "
            SELECT id
            FROM scholarship_programs
            WHERE program_code = ?
            LIMIT 1
        ";


        $checkStatement =
            $conn->prepare(
                $checkSql
            );


        if (!$checkStatement) {

            throw new Exception(
                "Unable to prepare duplicate check: " .
                $conn->error
            );

        }


        $checkStatement->bind_param(
            "s",
            $programCode
        );


        $checkStatement->execute();


        $checkResult =
            $checkStatement->get_result();


        if ($checkResult->num_rows > 0) {

            $checkStatement->close();


            throw new Exception(
                "Program code already exists."
            );

        }


        $checkStatement->close();


        /* =================================================
                INSERT
        ================================================= */

        $sql = "
            INSERT INTO scholarship_programs
            (
                program_code,
                program_name,
                description,
                school_year,
                status,
                education_level,
                endorsement_type,
                coverage
            )
            VALUES
            (
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?,
                ?
            )
        ";


        $statement =
            $conn->prepare(
                $sql
            );


        if (!$statement) {

            throw new Exception(
                "Unable to prepare insert statement: " .
                $conn->error
            );

        }


        $statement->bind_param(
            "ssssssss",
            $programCode,
            $programName,
            $description,
            $schoolYear,
            $status,
            $educationLevel,
            $endorsementType,
            $coverage
        );


        if (!$statement->execute()) {

            throw new Exception(
                "Failed to save scholarship program: " .
                $statement->error
            );

        }


        $newId =
            $statement->insert_id;


        $statement->close();


        echo json_encode(
            [
                "success" => true,
                "message" =>
                    "Scholarship program added successfully.",
                "id" => $newId
            ],
            JSON_UNESCAPED_UNICODE
        );

    }
    catch (Exception $e) {

        http_response_code(400);


        echo json_encode(
            [
                "success" => false,
                "message" => $e->getMessage()
            ],
            JSON_UNESCAPED_UNICODE
        );

    }


    exit;

}



/* =====================================================
        PUT
        -------------------------------------------------
        Updates an existing scholarship program
===================================================== */

if ($_SERVER["REQUEST_METHOD"] === "PUT") {

    try {

        $input =
            json_decode(
                file_get_contents("php://input"),
                true
            );


        if (!is_array($input)) {

            throw new Exception(
                "Invalid request data."
            );

        }


        /* =================================================
                PROGRAM ID
        ================================================= */

        $id =
            intval(
                $input["id"] ?? 0
            );


        if ($id <= 0) {

            throw new Exception(
                "Invalid scholarship program ID."
            );

        }


        /* =================================================
                FORM VALUES
        ================================================= */

        $programCode =
            trim(
                $input["program_code"] ?? ""
            );


        $programName =
            trim(
                $input["program_name"] ?? ""
            );


        $description =
            trim(
                $input["description"] ?? ""
            );


        $schoolYear =
            trim(
                $input["school_year"] ?? ""
            );


        $status =
            trim(
                $input["status"] ?? "active"
            );


        $educationLevel =
            trim(
                $input["education_level"] ?? ""
            );


        $endorsementType =
            trim(
                $input["endorsement_type"] ?? ""
            );


        $coverage =
            trim(
                $input["coverage"] ?? ""
            );


        /* =================================================
                VALIDATION
        ================================================= */

        if ($programCode === "") {

            throw new Exception(
                "Program code is required."
            );

        }


        if ($programName === "") {

            throw new Exception(
                "Program name is required."
            );

        }


        if ($schoolYear === "") {

            throw new Exception(
                "School year is required."
            );

        }


        if ($educationLevel === "") {

            throw new Exception(
                "Education level is required."
            );

        }


        if ($endorsementType === "") {

            throw new Exception(
                "Endorsement type is required."
            );

        }


        if (
            $status !== "active" &&
            $status !== "inactive"
        ) {

            throw new Exception(
                "Invalid scholarship program status."
            );

        }


        /* =================================================
                CHECK DUPLICATE PROGRAM CODE
                EXCLUDING CURRENT PROGRAM
        ================================================= */

        $checkSql = "
            SELECT id
            FROM scholarship_programs
            WHERE program_code = ?
            AND id != ?
            LIMIT 1
        ";


        $checkStatement =
            $conn->prepare(
                $checkSql
            );


        if (!$checkStatement) {

            throw new Exception(
                "Unable to prepare duplicate check: " .
                $conn->error
            );

        }


        $checkStatement->bind_param(
            "si",
            $programCode,
            $id
        );


        $checkStatement->execute();


        $checkResult =
            $checkStatement->get_result();


        if ($checkResult->num_rows > 0) {

            $checkStatement->close();


            throw new Exception(
                "Program code already exists."
            );

        }


        $checkStatement->close();


        /* =================================================
                UPDATE
        ================================================= */

        $sql = "
            UPDATE scholarship_programs
            SET
                program_code = ?,
                program_name = ?,
                description = ?,
                school_year = ?,
                status = ?,
                education_level = ?,
                endorsement_type = ?,
                coverage = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ";


        $statement =
            $conn->prepare(
                $sql
            );


        if (!$statement) {

            throw new Exception(
                "Unable to prepare update statement: " .
                $conn->error
            );

        }


        $statement->bind_param(
            "ssssssssi",
            $programCode,
            $programName,
            $description,
            $schoolYear,
            $status,
            $educationLevel,
            $endorsementType,
            $coverage,
            $id
        );


        if (!$statement->execute()) {

            throw new Exception(
                "Failed to update scholarship program: " .
                $statement->error
            );

        }


        if ($statement->affected_rows === 0) {

            /*
                This can mean that the submitted values
                are identical to the existing values.

                It is not treated as an error.
            */

        }


        $statement->close();


        echo json_encode(
            [
                "success" => true,
                "message" =>
                    "Scholarship program updated successfully.",
                "id" => $id
            ],
            JSON_UNESCAPED_UNICODE
        );

    }
    catch (Exception $e) {

        http_response_code(400);


        echo json_encode(
            [
                "success" => false,
                "message" => $e->getMessage()
            ],
            JSON_UNESCAPED_UNICODE
        );

    }


    exit;

}



/* =====================================================
        UNSUPPORTED REQUEST
===================================================== */

http_response_code(405);


echo json_encode(
    [
        "success" => false,
        "message" =>
            "Request method not allowed."
    ],
    JSON_UNESCAPED_UNICODE
);


exit;

?>