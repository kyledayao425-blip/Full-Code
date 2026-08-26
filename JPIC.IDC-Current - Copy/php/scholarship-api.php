<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../db-connect.php";


/* =====================================================
        HELPER FUNCTION
===================================================== */

function sendResponse(
    $success,
    $message = "",
    $data = null
){

    echo json_encode([
        "success" => $success,
        "message" => $message,
        "data" => $data
    ]);

    exit;

}


/* =====================================================
        REQUEST METHOD
===================================================== */

$method =
    $_SERVER["REQUEST_METHOD"];


/* =====================================================
        GET - RETRIEVE SCHOLARSHIP PROGRAMS
===================================================== */

if($method === "GET"){

    $action =
        $_GET["action"] ?? "programs";


    /* ================================================
            GET PROGRAMS
    ================================================= */

    if($action === "programs"){

        $sql = "

            SELECT

                sp.id,
                sp.program_code,
                sp.program_name,
                sp.description,
                sp.school_year,
                sp.status,
                sp.education_level,
                sp.endorsement_type,
                sp.coverage,
                sp.created_at,
                sp.updated_at,

                COUNT(
                    DISTINCT ss.scholar_id
                ) AS scholar_count

            FROM scholarship_programs sp

            LEFT JOIN scholar_scholarships ss

                ON ss.scholarship_program_id = sp.id

                AND ss.status = 'Active'

            GROUP BY

                sp.id,
                sp.program_code,
                sp.program_name,
                sp.description,
                sp.school_year,
                sp.status,
                sp.education_level,
                sp.endorsement_type,
                sp.coverage,
                sp.created_at,
                sp.updated_at

            ORDER BY
                sp.created_at DESC

        ";


        $result =
            $conn->query($sql);


        if(!$result){

            sendResponse(
                false,
                "Failed to retrieve scholarship programs."
            );

        }


        $programs = [];


        while(
            $row =
            $result->fetch_assoc()
        ){

            $coverage = [];


            if(
                !empty(
                    $row["coverage"]
                )
            ){

                $coverage =
                    array_values(
                        array_filter(
                            array_map(
                                "trim",
                                explode(
                                    ",",
                                    $row["coverage"]
                                )
                            )
                        )
                    );

            }


            $programs[] = [

                "id" =>
                    (int)$row["id"],

                "name" =>
                    $row["program_name"],

                "code" =>
                    $row["program_code"],

                "description" =>
                    $row["description"] ?? "",

                "status" =>
                    strtolower(
                        $row["status"]
                    ) === "active"
                        ? "active"
                        : "inactive",

                "year" =>
                    $row["school_year"],

                "scholars" =>
                    (int)$row["scholar_count"],

                "level" =>
                    $row["education_level"]
                        ?: "Various Levels",

                "endorsement" =>
                    $row["endorsement_type"]
                        ?: "Not specified",

                "coverage" =>
                    $coverage

            ];

        }


        sendResponse(
            true,
            "Scholarship programs retrieved successfully.",
            $programs
        );

    }


    /* ================================================
            GET STATISTICS
    ================================================= */

    if($action === "statistics"){

        $statistics = [

            "totalPrograms" => 0,

            "activePrograms" => 0,

            "totalScholars" => 0,

            "endorsingPrograms" => 0

        ];


        /* TOTAL PROGRAMS */

        $result =
            $conn->query(
                "
                SELECT COUNT(*) AS total
                FROM scholarship_programs
                "
            );


        if($result){

            $row =
                $result->fetch_assoc();

            $statistics["totalPrograms"] =
                (int)$row["total"];

        }


        /* ACTIVE PROGRAMS */

        $result =
            $conn->query(
                "
                SELECT COUNT(*) AS total
                FROM scholarship_programs
                WHERE status = 'Active'
                "
            );


        if($result){

            $row =
                $result->fetch_assoc();

            $statistics["activePrograms"] =
                (int)$row["total"];

        }


        /* TOTAL SCHOLARS */

        $result =
            $conn->query(
                "
                SELECT COUNT(DISTINCT scholar_id) AS total
                FROM scholar_scholarships
                WHERE status = 'Active'
                "
            );


        if($result){

            $row =
                $result->fetch_assoc();

            $statistics["totalScholars"] =
                (int)$row["total"];

        }


        /* CURRENTLY ENDORSING */

        $result =
            $conn->query(
                "
                SELECT COUNT(*) AS total
                FROM scholarship_programs
                WHERE status = 'Active'
                AND endorsement_type IS NOT NULL
                AND TRIM(endorsement_type) <> ''
                "
            );


        if($result){

            $row =
                $result->fetch_assoc();

            $statistics["endorsingPrograms"] =
                (int)$row["total"];

        }


        sendResponse(
            true,
            "Scholarship statistics retrieved successfully.",
            $statistics
        );

    }


    sendResponse(
        false,
        "Invalid GET action."
    );

}



/* =====================================================
        POST
===================================================== */

if($method === "POST"){

    $action =
        $_POST["action"] ?? "";


    /* ================================================
            ADD PROGRAM
    ================================================= */

    if($action === "add"){

        $programCode =
            trim(
                $_POST["program_code"] ?? ""
            );


        $programName =
            trim(
                $_POST["program_name"] ?? ""
            );


        $description =
            trim(
                $_POST["description"] ?? ""
            );


        $schoolYear =
            trim(
                $_POST["school_year"] ?? ""
            );


        $status =
            trim(
                $_POST["status"] ?? "Active"
            );


        $educationLevel =
            trim(
                $_POST["education_level"] ?? ""
            );


        $endorsementType =
            trim(
                $_POST["endorsement_type"] ?? ""
            );


        $coverage =
            trim(
                $_POST["coverage"] ?? ""
            );


        /* VALIDATION */

        if(
            $programCode === "" ||
            $programName === "" ||
            $schoolYear === ""
        ){

            sendResponse(
                false,
                "Program code, program name, and school year are required."
            );

        }


        /* CHECK DUPLICATE CODE */

        $check =
            $conn->prepare(
                "
                SELECT id
                FROM scholarship_programs
                WHERE program_code = ?
                LIMIT 1
                "
            );


        if(!$check){

            sendResponse(
                false,
                "Unable to prepare duplicate check."
            );

        }


        $check->bind_param(
            "s",
            $programCode
        );


        $check->execute();


        $checkResult =
            $check->get_result();


        if(
            $checkResult &&
            $checkResult->num_rows > 0
        ){

            $check->close();


            sendResponse(
                false,
                "Program code already exists."
            );

        }


        $check->close();


        /* INSERT */

        $stmt =
            $conn->prepare(
                "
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
                "
            );


        if(!$stmt){

            sendResponse(
                false,
                "Unable to prepare scholarship program insertion."
            );

        }


        $stmt->bind_param(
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


        if(
            !$stmt->execute()
        ){

            $stmt->close();


            sendResponse(
                false,
                "Failed to add scholarship program."
            );

        }


        $newId =
            $stmt->insert_id;


        $stmt->close();


        sendResponse(
            true,
            "Scholarship program added successfully.",
            [
                "id" => $newId
            ]
        );

    }


    /* ================================================
            UPDATE PROGRAM
    ================================================= */

    if($action === "update"){

        $id =
            (int)(
                $_POST["id"] ?? 0
            );


        if($id <= 0){

            sendResponse(
                false,
                "Invalid scholarship program ID."
            );

        }


        $programCode =
            trim(
                $_POST["program_code"] ?? ""
            );


        $programName =
            trim(
                $_POST["program_name"] ?? ""
            );


        $description =
            trim(
                $_POST["description"] ?? ""
            );


        $schoolYear =
            trim(
                $_POST["school_year"] ?? ""
            );


        $status =
            trim(
                $_POST["status"] ?? "Active"
            );


        $educationLevel =
            trim(
                $_POST["education_level"] ?? ""
            );


        $endorsementType =
            trim(
                $_POST["endorsement_type"] ?? ""
            );


        $coverage =
            trim(
                $_POST["coverage"] ?? ""
            );


        if(
            $programCode === "" ||
            $programName === "" ||
            $schoolYear === ""
        ){

            sendResponse(
                false,
                "Program code, program name, and school year are required."
            );

        }


        $stmt =
            $conn->prepare(
                "
                UPDATE scholarship_programs

                SET

                    program_code = ?,
                    program_name = ?,
                    description = ?,
                    school_year = ?,
                    status = ?,
                    education_level = ?,
                    endorsement_type = ?,
                    coverage = ?

                WHERE id = ?

                "
            );


        if(!$stmt){

            sendResponse(
                false,
                "Unable to prepare scholarship program update."
            );

        }


        $stmt->bind_param(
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


        if(
            !$stmt->execute()
        ){

            $stmt->close();


            sendResponse(
                false,
                "Failed to update scholarship program."
            );

        }


        $stmt->close();


        sendResponse(
            true,
            "Scholarship program updated successfully."
        );

    }


    sendResponse(
        false,
        "Invalid POST action."
    );

}



/* =====================================================
        INVALID REQUEST METHOD
===================================================== */

sendResponse(
    false,
    "Invalid request method."
);

?>