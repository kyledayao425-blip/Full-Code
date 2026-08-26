<?php

header("Content-Type: application/json");

require_once __DIR__ . "/../database/db-connect.php";

/*
|--------------------------------------------------------------------------
| ERROR HANDLING
|--------------------------------------------------------------------------
*/

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

/*
|--------------------------------------------------------------------------
| ONLY POST REQUESTS
|--------------------------------------------------------------------------
*/

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    echo json_encode([
        "success" => false,
        "message" => "Invalid request method."
    ]);

    exit;
}

/*
|--------------------------------------------------------------------------
| READ JSON
|--------------------------------------------------------------------------
*/

$rawData = file_get_contents("php://input");

$data = json_decode($rawData, true);

if (!is_array($data)) {

    echo json_encode([
        "success" => false,
        "message" => "Invalid JSON data."
    ]);

    exit;
}

/*
|--------------------------------------------------------------------------
| MAIN DATA
|--------------------------------------------------------------------------
*/

$personal = $data["personal"] ?? [];

$familyInfo = $data["familyInfo"] ?? [];

$familyMembers = $data["familyMembers"] ?? [];

$school = $data["school"] ?? [];

$subjects = $data["subjects"] ?? [];

$interventions = $data["interventions"] ?? [];


/*
|--------------------------------------------------------------------------
| PERSONAL INFORMATION
|--------------------------------------------------------------------------
*/

$firstName = trim(
    $personal["firstName"] ?? ""
);

$middleName = trim(
    $personal["middleName"] ?? ""
);

$lastName = trim(
    $personal["lastName"] ?? ""
);

$gender = trim(
    $personal["gender"] ?? ""
);

$birthDate = trim(
    $personal["birthDate"] ?? ""
);

$age = trim(
    $personal["age"] ?? ""
);

$areaCode = trim(
    $personal["areaCode"] ?? ""
);

$lrnNumber = trim(
    $personal["lrnNumber"] ?? ""
);

$barangayCity = trim(
    $personal["barangayCity"] ?? ""
);

$completeAddress = trim(
    $personal["completeAddress"] ?? ""
);

$photo = trim(
    $personal["photo"] ?? ""
);


/*
|--------------------------------------------------------------------------
| FAMILY INFORMATION
|--------------------------------------------------------------------------
*/

$fatherName = trim(
    $familyInfo["fatherName"] ?? ""
);

$fatherOccupation = trim(
    $familyInfo["fatherOccupation"] ?? ""
);

$motherName = trim(
    $familyInfo["motherName"] ?? ""
);

$motherOccupation = trim(
    $familyInfo["motherOccupation"] ?? ""
);

$guardianName = trim(
    $familyInfo["guardianName"] ?? ""
);

$guardianRelation = trim(
    $familyInfo["guardianRelation"] ?? ""
);

$guardianContact = trim(
    $familyInfo["guardianContact"] ?? ""
);

$guardianOccupation = trim(
    $familyInfo["guardianOccupation"] ?? ""
);

$yearsSponsored = trim(
    $familyInfo["yearsSponsored"] ?? ""
);

$monthlyIncome = trim(
    $familyInfo["monthlyIncome"] ?? ""
);


/*
|--------------------------------------------------------------------------
| SCHOOL INFORMATION
|--------------------------------------------------------------------------
*/

$schoolName = trim(
    $school["schoolName"] ?? ""
);

$schoolLevel = trim(
    $school["schoolLevel"] ?? ""
);

$gradeYear = trim(
    $school["gradeYear"] ?? ""
);

$schoolID = trim(
    $school["schoolID"] ?? ""
);

$averageGrade = trim(
    $school["averageGrade"] ?? ""
);

$academicStatus = trim(
    $school["academicStatus"] ?? ""
);

$studyProblem = trim(
    $school["studyProblem"] ?? ""
);

$studyReason = trim(
    $school["studyReason"] ?? ""
);

$preschoolName = trim(
    $school["preschoolName"] ?? ""
);

$targetGrade = trim(
    $school["targetGrade"] ?? ""
);


/*
|--------------------------------------------------------------------------
| VALIDATE REQUIRED INFORMATION
|--------------------------------------------------------------------------
*/

if (
    $firstName === "" ||
    $lastName === "" ||
    $gender === "" ||
    $birthDate === ""
) {

    echo json_encode([
        "success" => false,
        "message" =>
            "Required personal information is missing."
    ]);

    exit;
}


/*
|--------------------------------------------------------------------------
| DATE REGISTERED
|--------------------------------------------------------------------------
*/

$dateRegistered = date("Y-m-d");


/*
|--------------------------------------------------------------------------
| DATABASE TRANSACTION
|--------------------------------------------------------------------------
*/

try {

    mysqli_begin_transaction($conn);


    /*
    |--------------------------------------------------------------------------
    | GENERATE SCHOLAR ID
    |--------------------------------------------------------------------------
    */

    $result = mysqli_query(
        $conn,
        "
        SELECT MAX(
            CAST(
                SUBSTRING(scholar_id, 4)
                AS UNSIGNED
            )
        ) AS last_number

        FROM scholars
        "
    );


    if (!$result) {

        throw new Exception(
            "Scholar ID generation failed: " .
            mysqli_error($conn)
        );

    }


    $row = mysqli_fetch_assoc($result);


    $lastNumber = intval(
        $row["last_number"] ?? 0
    );


    $nextNumber = $lastNumber + 1;


    $scholarID =
        "SD-" .
        str_pad(
            $nextNumber,
            6,
            "0",
            STR_PAD_LEFT
        );


    /*
    |--------------------------------------------------------------------------
    | INSERT SCHOLAR
    |--------------------------------------------------------------------------
    */

    $sql = "

        INSERT INTO scholars (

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

        )

        VALUES (

            ?, ?,

            ?, ?, ?, ?,

            ?, ?, ?,

            ?, ?, ?,

            ?,

            ?, ?,

            ?, ?,

            ?, ?, ?, ?,

            ?, ?,

            ?, ?, ?, ?,

            ?, ?,

            ?, ?, ?,

            ?,

            'Active'

        )

    ";


    $stmt = mysqli_prepare(
        $conn,
        $sql
    );


    if (!$stmt) {

        throw new Exception(
            "Scholar prepare failed: " .
            mysqli_error($conn)
        );

    }


    /*
    |--------------------------------------------------------------------------
    | 33 SCHOLAR PARAMETERS
    |--------------------------------------------------------------------------
    */

    $types = str_repeat("s", 33);


    mysqli_stmt_bind_param(

        $stmt,

        $types,

        $scholarID,
        $dateRegistered,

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

        $photo,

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

        $targetGrade

    );


    if (!mysqli_stmt_execute($stmt)) {

        throw new Exception(
            "Scholar INSERT failed: " .
            mysqli_stmt_error($stmt)
        );

    }


    /*
    |--------------------------------------------------------------------------
    | GET AUTO-INCREMENT DATABASE ID
    |--------------------------------------------------------------------------
    |
    | This is the integer ID:
    |
    | scholars.id
    |
    | Example:
    |
    | id = 14
    | scholar_id = SD-000014
    |
    */

    $databaseID = mysqli_insert_id($conn);


    mysqli_stmt_close($stmt);


    /*
    |--------------------------------------------------------------------------
    | SAVE FAMILY MEMBERS
    |--------------------------------------------------------------------------
    */

    if (is_array($familyMembers)) {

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


        $familyStmt = mysqli_prepare(
            $conn,
            $familySQL
        );


        if (!$familyStmt) {

            throw new Exception(
                "Family member prepare failed: " .
                mysqli_error($conn)
            );

        }


        foreach ($familyMembers as $member) {

            if (!is_array($member)) {
                continue;
            }


            $memberName = trim(

                $member["memberName"]
                ?? $member["name"]
                ?? ""

            );


            $relationship = trim(

                $member["relationship"]
                ?? ""

            );


            $memberAge = trim(

                $member["age"]
                ?? ""

            );


            $civilStatus = trim(

                $member["civilStatus"]
                ?? ""

            );


            $memberGender = trim(

                $member["gender"]
                ?? ""

            );


            $education = trim(

                $member["education"]
                ?? ""

            );


            $occupation = trim(

                $member["occupation"]
                ?? ""

            );


            $income = $member["income"]
                ?? null;


            $remarks = trim(

                $member["remarks"]
                ?? ""

            );


            /*
            |--------------------------------------------------------------------------
            | SKIP EMPTY MEMBER
            |--------------------------------------------------------------------------
            */

            if ($memberName === "") {
                continue;
            }


            mysqli_stmt_bind_param(

                $familyStmt,

                "ississssds",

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


            if (!mysqli_stmt_execute($familyStmt)) {

                throw new Exception(
                    "Family member INSERT failed: " .
                    mysqli_stmt_error($familyStmt)
                );

            }

        }


        mysqli_stmt_close(
            $familyStmt
        );

    }


    /*
    |--------------------------------------------------------------------------
    | SAVE SUBJECTS
    |--------------------------------------------------------------------------
    */

    if (is_array($subjects)) {

        $subjectSQL = "

            INSERT INTO subjects (

                scholar_id,
                subject_name,
                difficulty,
                remarks

            )

            VALUES (?, ?, ?, ?)

        ";


        $subjectStmt = mysqli_prepare(
            $conn,
            $subjectSQL
        );


        if (!$subjectStmt) {

            throw new Exception(
                "Subject prepare failed: " .
                mysqli_error($conn)
            );

        }


        foreach ($subjects as $subject) {

            if (!is_array($subject)) {
                continue;
            }


            /*
            |--------------------------------------------------------------------------
            | ACCEPT MULTIPLE FRONTEND FIELD NAMES
            |--------------------------------------------------------------------------
            */

            $subjectName = trim(

                $subject["subjectName"]
                ?? $subject["subject"]
                ?? $subject["name"]
                ?? $subject["subject_name"]
                ?? ""

            );


            $difficulty = trim(

                $subject["difficulty"]
                ?? ""

            );


            $remarks = trim(

                $subject["remarks"]
                ?? ""

            );


            /*
            |--------------------------------------------------------------------------
            | SKIP EMPTY SUBJECT
            |--------------------------------------------------------------------------
            */

            if ($subjectName === "") {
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


            if (!mysqli_stmt_execute($subjectStmt)) {

                throw new Exception(
                    "Subject INSERT failed: " .
                    mysqli_stmt_error($subjectStmt)
                );

            }

        }


        mysqli_stmt_close(
            $subjectStmt
        );

    }


    /*
    |--------------------------------------------------------------------------
    | SAVE INTERVENTIONS
    |--------------------------------------------------------------------------
    */

    if (is_array($interventions)) {

        $interventionSQL = "

            INSERT INTO scholar_interventions (

                scholar_id,
                intervention

            )

            VALUES (?, ?)

        ";


        $interventionStmt = mysqli_prepare(
            $conn,
            $interventionSQL
        );


        if (!$interventionStmt) {

            throw new Exception(
                "Intervention prepare failed: " .
                mysqli_error($conn)
            );

        }


        foreach ($interventions as $item) {


            /*
            |--------------------------------------------------------------------------
            | SUPPORT STRING
            |--------------------------------------------------------------------------
            |
            | Example:
            |
            | "Tutorial"
            |
            */

            if (is_array($item)) {

                $intervention = trim(

                    $item["intervention"]
                    ?? $item["name"]
                    ?? $item["value"]
                    ?? ""

                );

            } else {

                $intervention = trim(
                    (string) $item
                );

            }


            /*
            |--------------------------------------------------------------------------
            | SKIP EMPTY INTERVENTION
            |--------------------------------------------------------------------------
            */

            if ($intervention === "") {
                continue;
            }


            mysqli_stmt_bind_param(

                $interventionStmt,

                "is",

                $databaseID,
                $intervention

            );


            if (!mysqli_stmt_execute(
                $interventionStmt
            )) {

                throw new Exception(
                    "Intervention INSERT failed: " .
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


$historyStmt = mysqli_prepare(
    $conn,
    $historySQL
);


if (!$historyStmt) {

    throw new Exception(
        "Monitoring history prepare failed: " .
        mysqli_error($conn)
    );

}


$activityType = "registration";

$historyTitle = "Scholar Registered";

$historyDescription =
    "Scholar profile was created successfully.";


mysqli_stmt_bind_param(

    $historyStmt,

    "isss",

    $databaseID,
    $activityType,
    $historyTitle,
    $historyDescription

);


if (!mysqli_stmt_execute($historyStmt)) {

    throw new Exception(
        "Monitoring history INSERT failed: " .
        mysqli_stmt_error($historyStmt)
    );

}


mysqli_stmt_close($historyStmt);


/*
|--------------------------------------------------------------------------
| COMMIT EVERYTHING
|--------------------------------------------------------------------------
*/

mysqli_commit($conn);


    /*
    |--------------------------------------------------------------------------
    | COMMIT EVERYTHING
    |--------------------------------------------------------------------------
    */

    mysqli_commit($conn);


    /*
    |--------------------------------------------------------------------------
    | SUCCESS RESPONSE
    |--------------------------------------------------------------------------
    */

    echo json_encode([

        "success" => true,

        "message" =>
            "Scholar information has been saved successfully.",

        "scholar" => [

            "database_id" =>
                $databaseID,

            "scholar_id" =>
                $scholarID,

            /*
            |--------------------------------------------------------------------------
            | TEMPORARY DIAGNOSTIC INFORMATION
            |--------------------------------------------------------------------------
            */

            "subjects_received" =>
                count($subjects),

            "family_members_received" =>
                count($familyMembers),

            "interventions_received" =>
                count($interventions)

        ]

    ]);

} catch (Throwable $e) {


    /*
    |--------------------------------------------------------------------------
    | ROLLBACK
    |--------------------------------------------------------------------------
    */

    try {

        mysqli_rollback($conn);

    } catch (Throwable $rollbackError) {

        // Ignore rollback failure

    }


    /*
    |--------------------------------------------------------------------------
    | ERROR RESPONSE
    |--------------------------------------------------------------------------
    */

    http_response_code(500);


    echo json_encode([

        "success" => false,

        "message" =>
            $e->getMessage()

    ]);

}


/*
|--------------------------------------------------------------------------
| CLOSE DATABASE
|--------------------------------------------------------------------------
*/

mysqli_close($conn);

?>