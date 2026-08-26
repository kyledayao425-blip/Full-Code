<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(
    MYSQLI_REPORT_ERROR |
    MYSQLI_REPORT_STRICT
);


/*
|--------------------------------------------------------------------------
| JSON RESPONSE HELPER
|--------------------------------------------------------------------------
*/

function sendResponse(
    array $data,
    int $statusCode = 200
) {

    http_response_code($statusCode);

    echo json_encode(
        $data,
        JSON_UNESCAPED_UNICODE
    );

    exit;
}


/*
|--------------------------------------------------------------------------
| ONLY POST REQUESTS
|--------------------------------------------------------------------------
*/

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    sendResponse(
        [
            "success" => false,
            "message" => "Invalid request method."
        ],
        405
    );

}


/*
|--------------------------------------------------------------------------
| READ SCHOLAR DATA
|--------------------------------------------------------------------------
|
| The JavaScript now sends FormData.
|
| scholarData contains the normal JSON scholar information.
| scholarPhoto contains the uploaded image file.
|
|--------------------------------------------------------------------------
*/

$rawInput =
    $_POST["scholarData"] ?? "";

$data =
    json_decode(
        $rawInput,
        true
    );


if (!is_array($data)) {

    sendResponse(
        [
            "success" => false,
            "message" => "Invalid scholar data."
        ],
        400
    );

}


/*
|--------------------------------------------------------------------------
| GET DATABASE SCHOLAR ID
|--------------------------------------------------------------------------
|
| This is scholars.id
|
| Example:
|
| id = 20
| scholar_id = SD-000020
|
|--------------------------------------------------------------------------
*/

$databaseID =
    isset($data["database_id"])
        ? (int)$data["database_id"]
        : 0;


if ($databaseID <= 0) {

    sendResponse(
        [
            "success" => false,
            "message" =>
                "Missing or invalid scholar database ID."
        ],
        400
    );

}


/*
|--------------------------------------------------------------------------
| GET MAIN DATA GROUPS
|--------------------------------------------------------------------------
*/

$personal =
    is_array($data["personal"] ?? null)
        ? $data["personal"]
        : [];


$familyInfo =
    is_array($data["familyInfo"] ?? null)
        ? $data["familyInfo"]
        : [];


$familyMembers =
    is_array($data["familyMembers"] ?? null)
        ? $data["familyMembers"]
        : [];


$school =
    is_array($data["school"] ?? null)
        ? $data["school"]
        : [];


$subjects =
    is_array($data["subjects"] ?? null)
        ? $data["subjects"]
        : [];


/*
|--------------------------------------------------------------------------
| PERSONAL INFORMATION
|--------------------------------------------------------------------------
*/

$firstName =
    trim(
        $personal["firstName"] ?? ""
    );

$middleName =
    trim(
        $personal["middleName"] ?? ""
    );

$lastName =
    trim(
        $personal["lastName"] ?? ""
    );

$gender =
    trim(
        $personal["gender"] ?? ""
    );

$birthDate =
    trim(
        $personal["birthDate"] ?? ""
    );

$age =
    trim(
        (string)(
            $personal["age"] ?? ""
        )
    );


/*
|--------------------------------------------------------------------------
| OTHER PERSONAL INFORMATION
|--------------------------------------------------------------------------
*/

$areaCode =
    trim(
        $personal["areaCode"] ?? ""
    );

$lrnNumber =
    trim(
        $personal["lrnNumber"] ?? ""
    );

$barangayCity =
    trim(
        $personal["barangayCity"] ?? ""
    );

$completeAddress =
    trim(
        $personal["completeAddress"] ?? ""
    );


/*
|--------------------------------------------------------------------------
| FAMILY INFORMATION
|--------------------------------------------------------------------------
*/

$fatherName =
    trim(
        $familyInfo["fatherName"] ?? ""
    );

$fatherOccupation =
    trim(
        $familyInfo["fatherOccupation"] ?? ""
    );


$motherName =
    trim(
        $familyInfo["motherName"] ?? ""
    );

$motherOccupation =
    trim(
        $familyInfo["motherOccupation"] ?? ""
    );


/*
|--------------------------------------------------------------------------
| GUARDIAN
|--------------------------------------------------------------------------
*/

$guardianName =
    trim(
        $familyInfo["guardianName"] ?? ""
    );

$guardianRelation =
    trim(
        $familyInfo["guardianRelation"] ?? ""
    );

$guardianContact =
    trim(
        $familyInfo["guardianContact"] ?? ""
    );

$guardianOccupation =
    trim(
        $familyInfo["guardianOccupation"] ?? ""
    );


/*
|--------------------------------------------------------------------------
| SPONSORSHIP / FINANCIAL
|--------------------------------------------------------------------------
*/

$yearsSponsored =
    trim(
        (string)(
            $familyInfo["yearsSponsored"] ?? ""
        )
    );

$monthlyIncome =
    trim(
        (string)(
            $familyInfo["monthlyIncome"] ?? ""
        )
    );


/*
|--------------------------------------------------------------------------
| SCHOOL INFORMATION
|--------------------------------------------------------------------------
*/

$schoolName =
    trim(
        $school["schoolName"] ?? ""
    );

$schoolLevel =
    trim(
        $school["schoolLevel"] ?? ""
    );

$gradeYear =
    trim(
        (string)(
            $school["gradeYear"] ?? ""
        )
    );

$schoolID =
    trim(
        $school["schoolID"] ?? ""
    );


/*
|--------------------------------------------------------------------------
| ACADEMIC INFORMATION
|--------------------------------------------------------------------------
*/

$averageGrade =
    trim(
        (string)(
            $school["averageGrade"] ?? ""
        )
    );

$academicStatus =
    trim(
        $school["academicStatus"] ?? ""
    );

$studyProblem =
    trim(
        $school["studyProblem"] ?? ""
    );

$studyReason =
    trim(
        $school["studyReason"] ?? ""
    );

$preschoolName =
    trim(
        $school["preschoolName"] ?? ""
    );

$targetGrade =
    trim(
        $school["targetGrade"] ?? ""
    );


/*
|--------------------------------------------------------------------------
| INTERVENTIONS
|--------------------------------------------------------------------------
*/

$interventions =
    is_array($school["interventions"] ?? null)
        ? $school["interventions"]
        : [];


/*
|--------------------------------------------------------------------------
| BASIC VALIDATION
|--------------------------------------------------------------------------
*/

if (
    $firstName === "" ||
    $lastName === "" ||
    $gender === "" ||
    $birthDate === ""
) {

    sendResponse(
        [
            "success" => false,
            "message" =>
                "First name, last name, gender and birth date are required."
        ],
        400
    );

}


/*
|--------------------------------------------------------------------------
| START DATABASE PROCESS
|--------------------------------------------------------------------------
*/

try {


    /*
    |--------------------------------------------------------------------------
    | CHECK SCHOLAR EXISTS
    |--------------------------------------------------------------------------
    */

    $checkSQL = "

        SELECT
            id,
            scholar_id,
            photo

        FROM scholars

        WHERE id = ?

        LIMIT 1

    ";


    $checkStmt =
        mysqli_prepare(
            $conn,
            $checkSQL
        );


    mysqli_stmt_bind_param(
        $checkStmt,
        "i",
        $databaseID
    );


    mysqli_stmt_execute(
        $checkStmt
    );


    $checkResult =
        mysqli_stmt_get_result(
            $checkStmt
        );


    $existingScholar =
        mysqli_fetch_assoc(
            $checkResult
        );


    mysqli_stmt_close(
        $checkStmt
    );


    if (!$existingScholar) {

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
    | EXISTING PHOTO
    |--------------------------------------------------------------------------
    */

    $photoPath =
        $existingScholar["photo"] ?? "";


    /*
    |--------------------------------------------------------------------------
    | START TRANSACTION
    |--------------------------------------------------------------------------
    */

    mysqli_begin_transaction(
        $conn
    );


    /*
    |--------------------------------------------------------------------------
    | PHOTO UPLOAD
    |--------------------------------------------------------------------------
    |
    | If a new picture was selected:
    | - validate it
    | - save it
    | - update the database path
    |
    | If no new picture was selected:
    | - keep the existing database path
    |
    |--------------------------------------------------------------------------
    */

    if (
        isset($_FILES["scholarPhoto"]) &&
        $_FILES["scholarPhoto"]["error"] ===
            UPLOAD_ERR_OK
    ) {


        $uploadedPhoto =
            $_FILES["scholarPhoto"];


        /*
        |--------------------------------------------------------------------------
        | ALLOWED IMAGE TYPES
        |--------------------------------------------------------------------------
        */

        $allowedTypes = [

            "image/jpeg" => "jpg",

            "image/png" => "png",

            "image/webp" => "webp"

        ];


        /*
        |--------------------------------------------------------------------------
        | DETERMINE MIME TYPE
        |--------------------------------------------------------------------------
        */

        $mimeType =
            mime_content_type(
                $uploadedPhoto["tmp_name"]
            );


        if (
            !isset(
                $allowedTypes[$mimeType]
            )
        ) {

            throw new Exception(
                "Invalid image type. Please upload JPG, PNG or WEBP."
            );

        }


        /*
        |--------------------------------------------------------------------------
        | MAXIMUM FILE SIZE
        |--------------------------------------------------------------------------
        */

        $maxFileSize =
            5 * 1024 * 1024;


        if (
            $uploadedPhoto["size"] >
            $maxFileSize
        ) {

            throw new Exception(
                "Image is too large. Maximum size is 5MB."
            );

        }


        /*
        |--------------------------------------------------------------------------
        | UPLOAD DIRECTORY
        |--------------------------------------------------------------------------
        */

        $uploadDirectory =
            __DIR__ .
            "/../uploads/scholars/";


        if (
            !is_dir(
                $uploadDirectory
            )
        ) {

            if (
                !mkdir(
                    $uploadDirectory,
                    0755,
                    true
                )
            ) {

                throw new Exception(
                    "Unable to create scholar upload directory."
                );

            }

        }


        /*
        |--------------------------------------------------------------------------
        | GENERATE UNIQUE FILE NAME
        |--------------------------------------------------------------------------
        */

        $extension =
            $allowedTypes[$mimeType];


        $fileName =
            "scholar_" .
            uniqid() .
            "_" .
            time() .
            "." .
            $extension;


        $destination =
            $uploadDirectory .
            $fileName;


        /*
        |--------------------------------------------------------------------------
        | MOVE UPLOADED FILE
        |--------------------------------------------------------------------------
        */

        if (
            !move_uploaded_file(
                $uploadedPhoto["tmp_name"],
                $destination
            )
        ) {

            throw new Exception(
                "Unable to save uploaded scholar photo."
            );

        }


        /*
        |--------------------------------------------------------------------------
        | SAVE RELATIVE DATABASE PATH
        |--------------------------------------------------------------------------
        */

        $photoPath =
            "../uploads/scholars/" .
            $fileName;

    }


    /*
    |--------------------------------------------------------------------------
    | UPDATE SCHOLAR
    |--------------------------------------------------------------------------
    |
    | scholar_id and date_registered are intentionally
    | NOT changed.
    |
    |--------------------------------------------------------------------------
    */

    $updateSQL = "

        UPDATE scholars

        SET

            area_code = ?,
            lrn_number = ?,
            barangay_city = ?,
            complete_address = ?,

            first_name = ?,
            middle_name = ?,
            last_name = ?,

            gender = ?,
            birth_date = ?,
            age = ?,

            photo = ?,

            father_name = ?,
            father_occupation = ?,

            mother_name = ?,
            mother_occupation = ?,

            guardian_name = ?,
            guardian_relation = ?,
            guardian_contact = ?,
            guardian_occupation = ?,

            years_sponsored = ?,
            monthly_income = ?,

            school_name = ?,
            school_level = ?,
            grade_year = ?,
            school_id = ?,

            average_grade = ?,
            academic_status = ?,

            study_problem = ?,
            study_reason = ?,
            preschool_name = ?,

            target_grade = ?

        WHERE id = ?

    ";


    $updateStmt =
        mysqli_prepare(
            $conn,
            $updateSQL
        );


    if (!$updateStmt) {

        throw new Exception(
            "Unable to prepare scholar update: " .
            mysqli_error($conn)
        );

    }


    /*
    |--------------------------------------------------------------------------
    | BIND PARAMETERS
    |--------------------------------------------------------------------------
    */

    mysqli_stmt_bind_param(

        $updateStmt,

        "sssssssssssssssssssssssssssssssi",

        $areaCode,
        $lrnNumber,
        $barangayCity,
        $completeAddress,

        $firstName,
        $middleName,
        $lastName,

        $gender,
        $birthDate,
        $age,

        $photoPath,

        $fatherName,
        $fatherOccupation,

        $motherName,
        $motherOccupation,

        $guardianName,
        $guardianRelation,
        $guardianContact,
        $guardianOccupation,

        $yearsSponsored,
        $monthlyIncome,

        $schoolName,
        $schoolLevel,
        $gradeYear,
        $schoolID,

        $averageGrade,
        $academicStatus,

        $studyProblem,
        $studyReason,
        $preschoolName,

        $targetGrade,

        $databaseID

    );


    /*
    |--------------------------------------------------------------------------
    | EXECUTE UPDATE
    |--------------------------------------------------------------------------
    */

    if (
        !mysqli_stmt_execute(
            $updateStmt
        )
    ) {

        throw new Exception(
            "Scholar update failed: " .
            mysqli_stmt_error(
                $updateStmt
            )
        );

    }


    mysqli_stmt_close(
        $updateStmt
    );


    /*
    |--------------------------------------------------------------------------
    | DELETE OLD FAMILY MEMBERS
    |--------------------------------------------------------------------------
    |
    | The current JavaScript array becomes the new
    | database state.
    |
    |--------------------------------------------------------------------------
    */

    $deleteFamilySQL = "

        DELETE FROM family_members

        WHERE scholar_id = ?

    ";


    $deleteFamilyStmt =
        mysqli_prepare(
            $conn,
            $deleteFamilySQL
        );


    mysqli_stmt_bind_param(
        $deleteFamilyStmt,
        "i",
        $databaseID
    );


    mysqli_stmt_execute(
        $deleteFamilyStmt
    );


    mysqli_stmt_close(
        $deleteFamilyStmt
    );


    /*
    |--------------------------------------------------------------------------
    | INSERT CURRENT FAMILY MEMBERS
    |--------------------------------------------------------------------------
    */

    if (
        count($familyMembers) > 0
    ) {


        $familySQL = "

            INSERT INTO family_members (

                scholar_id,
                member_name,
                relationship,
                age,
                civil_status,
                gender,
                education,
                occupation,
                income,
                remarks

            )

            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)

        ";


        $familyStmt =
            mysqli_prepare(
                $conn,
                $familySQL
            );


        if (!$familyStmt) {

            throw new Exception(
                "Family member prepare failed: " .
                mysqli_error($conn)
            );

        }


        foreach (
            $familyMembers as $member
        ) {


            if (
                !is_array($member)
            ) {

                continue;

            }


            /*
            |--------------------------------------------------------------------------
            | FAMILY MEMBER DATA
            |--------------------------------------------------------------------------
            */

            $memberName =
                trim(
                    $member["name"]
                    ??
                    $member["memberName"]
                    ??
                    ""
                );


            $relationship =
                trim(
                    $member["relationship"]
                    ??
                    $member["memberRelation"]
                    ??
                    ""
                );


            $memberAge =
                trim(
                    (string)(
                        $member["age"]
                        ?? ""
                    )
                );


            $civilStatus =
                trim(
                    $member["civilStatus"]
                    ??
                    $member["civil_status"]
                    ??
                    ""
                );


            $memberGender =
                trim(
                    $member["gender"]
                    ?? ""
                );


            $education =
                trim(
                    $member["education"]
                    ?? ""
                );


            $occupation =
                trim(
                    $member["occupation"]
                    ?? ""
                );


            $income =
                trim(
                    (string)(
                        $member["income"]
                        ?? ""
                    )
                );


            $remarks =
                trim(
                    $member["remarks"]
                    ?? ""
                );


            /*
            |--------------------------------------------------------------------------
            | SKIP EMPTY MEMBER
            |--------------------------------------------------------------------------
            */

            if (
                $memberName === ""
            ) {

                continue;

            }


            mysqli_stmt_bind_param(

                $familyStmt,

                "ississssss",

                $databaseID,

                $memberName,

                $relationship,

                $memberAge,

                $civilStatus,

                $memberGender,

                $education,

                $occupation,

                $income,

                $remarks

            );


            if (
                !mysqli_stmt_execute(
                    $familyStmt
                )
            ) {

                throw new Exception(
                    "Family member update failed: " .
                    mysqli_stmt_error(
                        $familyStmt
                    )
                );

            }

        }


        mysqli_stmt_close(
            $familyStmt
        );

    }


    /*
    |--------------------------------------------------------------------------
    | DELETE OLD SUBJECTS
    |--------------------------------------------------------------------------
    */

    $deleteSubjectSQL = "

        DELETE FROM subjects

        WHERE scholar_id = ?

    ";


    $deleteSubjectStmt =
        mysqli_prepare(
            $conn,
            $deleteSubjectSQL
        );


    mysqli_stmt_bind_param(
        $deleteSubjectStmt,
        "i",
        $databaseID
    );


    mysqli_stmt_execute(
        $deleteSubjectStmt
    );


    mysqli_stmt_close(
        $deleteSubjectStmt
    );


    /*
    |--------------------------------------------------------------------------
    | INSERT CURRENT SUBJECTS
    |--------------------------------------------------------------------------
    */

    if (
        count($subjects) > 0
    ) {


        $subjectSQL = "

            INSERT INTO subjects (

                scholar_id,
                subject_name,
                difficulty,
                remarks

            )

            VALUES (?, ?, ?, ?)

        ";


        $subjectStmt =
            mysqli_prepare(
                $conn,
                $subjectSQL
            );


        if (!$subjectStmt) {

            throw new Exception(
                "Subject prepare failed: " .
                mysqli_error($conn)
            );

        }


        foreach (
            $subjects as $subject
        ) {


            if (
                !is_array($subject)
            ) {

                continue;

            }


            /*
            |--------------------------------------------------------------------------
            | SUBJECT NAME
            |--------------------------------------------------------------------------
            */

            $subjectName =
                trim(
                    $subject["name"]
                    ??
                    $subject["subjectName"]
                    ??
                    $subject["subject_name"]
                    ??
                    ""
                );


            $difficulty =
                trim(
                    $subject["difficulty"]
                    ?? ""
                );


            $remarks =
                trim(
                    $subject["remarks"]
                    ?? ""
                );


            /*
            |--------------------------------------------------------------------------
            | SKIP EMPTY SUBJECT
            |--------------------------------------------------------------------------
            */

            if (
                $subjectName === ""
            ) {

                continue;

            }


            mysqli_stmt_bind_param(

                $subjectStmt,

                "isss",

                $databaseID,

                $subjectName,

                $difficulty,

                $remarks

            );


            if (
                !mysqli_stmt_execute(
                    $subjectStmt
                )
            ) {

                throw new Exception(
                    "Subject update failed: " .
                    mysqli_stmt_error(
                        $subjectStmt
                    )
                );

            }

        }


        mysqli_stmt_close(
            $subjectStmt
        );

    }


    /*
    |--------------------------------------------------------------------------
    | DELETE OLD INTERVENTIONS
    |--------------------------------------------------------------------------
    */

    $deleteInterventionSQL = "

        DELETE FROM scholar_interventions

        WHERE scholar_id = ?

    ";


    $deleteInterventionStmt =
        mysqli_prepare(
            $conn,
            $deleteInterventionSQL
        );


    mysqli_stmt_bind_param(
        $deleteInterventionStmt,
        "i",
        $databaseID
    );


    mysqli_stmt_execute(
        $deleteInterventionStmt
    );


    mysqli_stmt_close(
        $deleteInterventionStmt
    );


    /*
    |--------------------------------------------------------------------------
    | INSERT CURRENT INTERVENTIONS
    |--------------------------------------------------------------------------
    */

    if (
        count($interventions) > 0
    ) {


        $interventionSQL = "

            INSERT INTO scholar_interventions (

                scholar_id,
                intervention

            )

            VALUES (?, ?)

        ";


        $interventionStmt =
            mysqli_prepare(
                $conn,
                $interventionSQL
            );


        if (!$interventionStmt) {

            throw new Exception(
                "Intervention prepare failed: " .
                mysqli_error($conn)
            );

        }


        foreach (
            $interventions as $item
        ) {


            /*
            |--------------------------------------------------------------------------
            | SUPPORT STRING OR ARRAY
            |--------------------------------------------------------------------------
            */

            if (
                is_array($item)
            ) {

                $intervention =
                    trim(
                        $item["intervention"]
                        ??
                        $item["name"]
                        ??
                        $item["value"]
                        ??
                        ""
                    );

            } else {

                $intervention =
                    trim(
                        (string)$item
                    );

            }


            /*
            |--------------------------------------------------------------------------
            | SKIP EMPTY INTERVENTION
            |--------------------------------------------------------------------------
            */

            if (
                $intervention === ""
            ) {

                continue;

            }


            mysqli_stmt_bind_param(

                $interventionStmt,

                "is",

                $databaseID,

                $intervention

            );


            if (
                !mysqli_stmt_execute(
                    $interventionStmt
                )
            ) {

                throw new Exception(
                    "Intervention update failed: " .
                    mysqli_stmt_error(
                        $interventionStmt
                    )
                );

            }

        }


        mysqli_stmt_close(
            $interventionStmt
        );

    }


    /*
    |--------------------------------------------------------------------------
    | SAVE MONITORING HISTORY
    |--------------------------------------------------------------------------
    */

    $historySQL = "

        INSERT INTO monitoring_history (

            scholar_id,
            activity_type,
            title,
            description

        )

        VALUES (?, ?, ?, ?)

    ";


    $historyStmt =
        mysqli_prepare(
            $conn,
            $historySQL
        );


    if (!$historyStmt) {

        throw new Exception(
            "Monitoring history prepare failed: " .
            mysqli_error($conn)
        );

    }


    $activityType =
        "update";


    $historyTitle =
        "Scholar Information Updated";


    $historyDescription =
        "Scholar profile information was updated.";


    mysqli_stmt_bind_param(

        $historyStmt,

        "isss",

        $databaseID,

        $activityType,

        $historyTitle,

        $historyDescription

    );


    if (
        !mysqli_stmt_execute(
            $historyStmt
        )
    ) {

        throw new Exception(
            "Monitoring history update failed: " .
            mysqli_stmt_error(
                $historyStmt
            )
        );

    }


    mysqli_stmt_close(
        $historyStmt
    );


    /*
    |--------------------------------------------------------------------------
    | COMMIT
    |--------------------------------------------------------------------------
    */

    mysqli_commit(
        $conn
    );


    /*
    |--------------------------------------------------------------------------
    | SUCCESS RESPONSE
    |--------------------------------------------------------------------------
    */

    sendResponse(

        [

            "success" => true,

            "message" =>
                "Scholar information updated successfully.",

            "database_id" =>
                $databaseID,

            "scholar_id" =>
                $existingScholar["scholar_id"],

            "photo" =>
                $photoPath

        ]

    );


} catch (Throwable $e) {


    /*
    |--------------------------------------------------------------------------
    | ROLLBACK
    |--------------------------------------------------------------------------
    */

    try {

        mysqli_rollback(
            $conn
        );

    } catch (Throwable $rollbackError) {

        // Ignore rollback errors

    }


    /*
    |--------------------------------------------------------------------------
    | ERROR RESPONSE
    |--------------------------------------------------------------------------
    */

    sendResponse(

        [

            "success" => false,

            "message" =>
                "Database update failed: " .
                $e->getMessage()

        ],

        500

    );

}


/*
|--------------------------------------------------------------------------
| CLOSE DATABASE
|--------------------------------------------------------------------------
*/

mysqli_close(
    $conn
);

?>