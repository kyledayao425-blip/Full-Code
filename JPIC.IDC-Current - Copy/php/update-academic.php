<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(
    MYSQLI_REPORT_ERROR |
    MYSQLI_REPORT_STRICT
);


/* =========================================================
   JSON RESPONSE
========================================================= */

function sendResponse(
    $success,
    $message,
    $extra = [],
    $status = 200
) {

    http_response_code($status);

    echo json_encode(
        array_merge(
            [
                "success" => $success,
                "message" => $message
            ],
            $extra
        ),
        JSON_UNESCAPED_UNICODE
    );

    exit;
}


/* =========================================================
   ONLY POST
========================================================= */

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    sendResponse(
        false,
        "Invalid request method.",
        [],
        405
    );

}


/* =========================================================
   READ JSON
========================================================= */

$input = json_decode(
    file_get_contents("php://input"),
    true
);


if (!is_array($input)) {

    sendResponse(
        false,
        "Invalid JSON data.",
        [],
        400
    );

}


/* =========================================================
   DATABASE ID
========================================================= */

$databaseID =
    isset($input["database_id"])
        ? (int) $input["database_id"]
        : 0;


if ($databaseID <= 0) {

    sendResponse(
        false,
        "Invalid or missing scholar database ID.",
        [],
        400
    );

}


/* =========================================================
   ACADEMIC DATA
========================================================= */

$schoolName =
    trim(
        $input["school_name"] ?? ""
    );


$schoolLevel =
    trim(
        $input["school_level"] ?? ""
    );


$gradeYear =
    trim(
        $input["grade_year"] ?? ""
    );


$averageGrade =
    trim(
        $input["average_grade"] ?? ""
    );


$academicStatus =
    trim(
        $input["academic_status"] ?? ""
    );


$studyProblem =
    trim(
        $input["study_problem"] ?? ""
    );


$studyReason =
    trim(
        $input["study_reason"] ?? ""
    );


$targetGrade =
    trim(
        $input["target_grade"] ?? ""
    );


/* =========================================================
   DEFAULT STATUS
========================================================= */

if ($academicStatus === "") {

    $academicStatus = "Pending";

}


/* =========================================================
   TRANSACTION STATE
========================================================= */

$transactionStarted = false;


/* =========================================================
   START PROCESS
========================================================= */

try {

    mysqli_begin_transaction(
        $conn
    );

    $transactionStarted = true;


    /* =====================================================
       GET CURRENT SCHOLAR
       
       IMPORTANT:
       This gets the CURRENT record BEFORE it is changed.
       That record becomes the historical snapshot.
    ===================================================== */

    $selectSQL = "

        SELECT

            id,
            scholar_id,

            first_name,
            middle_name,
            last_name,

            school_name,
            school_level,
            grade_year,

            average_grade,
            academic_status,

            study_problem,
            study_reason,

            target_grade,

            status,
            photo

        FROM scholars

        WHERE id = ?

        LIMIT 1

    ";


    $selectStmt =
        mysqli_prepare(
            $conn,
            $selectSQL
        );


    mysqli_stmt_bind_param(
        $selectStmt,
        "i",
        $databaseID
    );


    mysqli_stmt_execute(
        $selectStmt
    );


    $result =
        mysqli_stmt_get_result(
            $selectStmt
        );


    $oldScholar =
        mysqli_fetch_assoc(
            $result
        );


    mysqli_stmt_close(
        $selectStmt
    );


    /* =====================================================
       SCHOLAR NOT FOUND
    ===================================================== */

    if (!$oldScholar) {

        throw new Exception(
            "Scholar record was not found."
        );

    }


    /* =====================================================
       SAVE OLD ACADEMIC RECORD SNAPSHOT
       
       THIS IS THE VERSION BEFORE THE UPDATE.
       
       Example:
       
       Before:
       Grade = 2025
       School = Talamban
       Target = 91 and Above
       
       These values are stored inside old_record.
    ===================================================== */

    $oldRecordData = [

        "school_name" =>
            $oldScholar["school_name"] ?? "",

        "school_level" =>
            $oldScholar["school_level"] ?? "",

        "grade_year" =>
            $oldScholar["grade_year"] ?? "",

        "average_grade" =>
            $oldScholar["average_grade"] ?? "",

        "academic_status" =>
            $oldScholar["academic_status"] ?? "",

        "target_grade" =>
            $oldScholar["target_grade"] ?? "",

        "study_problem" =>
            $oldScholar["study_problem"] ?? "",

        "study_reason" =>
            $oldScholar["study_reason"] ?? ""

    ];


    $oldRecord =
        json_encode(
            $oldRecordData,
            JSON_UNESCAPED_UNICODE
        );


    /* =====================================================
       CLEAN OLD VALUES FOR COMPARISON
    ===================================================== */

    $oldSchoolName =
        trim(
            (string) (
                $oldScholar["school_name"] ?? ""
            )
        );


    $oldSchoolLevel =
        trim(
            (string) (
                $oldScholar["school_level"] ?? ""
            )
        );


    $oldGradeYear =
        trim(
            (string) (
                $oldScholar["grade_year"] ?? ""
            )
        );


    $oldAverageGrade =
        trim(
            (string) (
                $oldScholar["average_grade"] ?? ""
            )
        );


    $oldAcademicStatus =
        trim(
            (string) (
                $oldScholar["academic_status"] ?? ""
            )
        );


    $oldStudyProblem =
        trim(
            (string) (
                $oldScholar["study_problem"] ?? ""
            )
        );


    $oldStudyReason =
        trim(
            (string) (
                $oldScholar["study_reason"] ?? ""
            )
        );


    $oldTargetGrade =
        trim(
            (string) (
                $oldScholar["target_grade"] ?? ""
            )
        );


    /* =====================================================
       BUILD CHANGE HISTORY
    ===================================================== */

    $changes = [];


    /* -----------------------------------------------------
       SCHOOL
    ----------------------------------------------------- */

    if ($oldSchoolName !== $schoolName) {

        $changes[] =
            "School changed from \"" .
            (
                $oldSchoolName !== ""
                    ? $oldSchoolName
                    : "Not provided"
            ) .
            "\" to \"" .
            (
                $schoolName !== ""
                    ? $schoolName
                    : "Not provided"
            ) .
            "\"";

    }


    /* -----------------------------------------------------
       SCHOOL LEVEL
    ----------------------------------------------------- */

    if ($oldSchoolLevel !== $schoolLevel) {

        $changes[] =
            "School level changed from \"" .
            (
                $oldSchoolLevel !== ""
                    ? $oldSchoolLevel
                    : "Not provided"
            ) .
            "\" to \"" .
            (
                $schoolLevel !== ""
                    ? $schoolLevel
                    : "Not provided"
            ) .
            "\"";

    }


    /* -----------------------------------------------------
       GRADE / YEAR
    ----------------------------------------------------- */

    if ($oldGradeYear !== $gradeYear) {

        $changes[] =
            "Grade / Year Level changed from \"" .
            (
                $oldGradeYear !== ""
                    ? $oldGradeYear
                    : "Not provided"
            ) .
            "\" to \"" .
            (
                $gradeYear !== ""
                    ? $gradeYear
                    : "Not provided"
            ) .
            "\"";

    }


    /* -----------------------------------------------------
       AVERAGE GRADE
    ----------------------------------------------------- */

    if ($oldAverageGrade !== $averageGrade) {

        $changes[] =
            "Average Grade changed from \"" .
            (
                $oldAverageGrade !== ""
                    ? $oldAverageGrade
                    : "Pending"
            ) .
            "\" to \"" .
            (
                $averageGrade !== ""
                    ? $averageGrade
                    : "Pending"
            ) .
            "\"";

    }


    /* -----------------------------------------------------
       ACADEMIC STATUS
    ----------------------------------------------------- */

    if ($oldAcademicStatus !== $academicStatus) {

        $changes[] =
            "Academic Status changed from \"" .
            (
                $oldAcademicStatus !== ""
                    ? $oldAcademicStatus
                    : "Pending"
            ) .
            "\" to \"" .
            (
                $academicStatus !== ""
                    ? $academicStatus
                    : "Pending"
            ) .
            "\"";

    }


    /* -----------------------------------------------------
       STUDY PROBLEM
    ----------------------------------------------------- */

    if ($oldStudyProblem !== $studyProblem) {

        $changes[] =
            "Study Problem was updated";

    }


    /* -----------------------------------------------------
       STUDY REASON
    ----------------------------------------------------- */

    if ($oldStudyReason !== $studyReason) {

        $changes[] =
            "Study Reason / Intervention was updated";

    }


    /* -----------------------------------------------------
       TARGET GRADE
    ----------------------------------------------------- */

    if ($oldTargetGrade !== $targetGrade) {

        $changes[] =
            "Target Grade changed from \"" .
            (
                $oldTargetGrade !== ""
                    ? $oldTargetGrade
                    : "Not provided"
            ) .
            "\" to \"" .
            (
                $targetGrade !== ""
                    ? $targetGrade
                    : "Not provided"
            ) .
            "\"";

    }


    /* =====================================================
       UPDATE SCHOLAR
    ===================================================== */

    $updateSQL = "

        UPDATE scholars

        SET

            school_name = ?,
            school_level = ?,
            grade_year = ?,

            average_grade = ?,
            academic_status = ?,

            study_problem = ?,
            study_reason = ?,

            target_grade = ?

        WHERE id = ?

        LIMIT 1

    ";


    $updateStmt =
        mysqli_prepare(
            $conn,
            $updateSQL
        );


    mysqli_stmt_bind_param(

        $updateStmt,

        "ssssssssi",

        $schoolName,
        $schoolLevel,
        $gradeYear,

        $averageGrade,
        $academicStatus,

        $studyProblem,
        $studyReason,

        $targetGrade,

        $databaseID

    );


    mysqli_stmt_execute(
        $updateStmt
    );


    mysqli_stmt_close(
        $updateStmt
    );


    /* =====================================================
       SAVE HISTORY
       
       ONLY CREATE HISTORY IF SOMETHING ACTUALLY CHANGED.
    ===================================================== */

    if (count($changes) > 0) {

        $historyTitle =
            "Academic Record Updated";


        $historyDescription =
            implode(
                ". ",
                $changes
            ) . ".";


        $activityType =
            "academic_update";


        /* =================================================
           INSERT PREVIOUS RECORD
           
           old_record contains the academic information
           BEFORE the update.
        ================================================= */

        $historySQL = "

            INSERT INTO monitoring_history (

                scholar_id,
                activity_type,
                title,
                description,
                old_record

            )

            VALUES (?, ?, ?, ?, ?)

        ";


        $historyStmt =
            mysqli_prepare(
                $conn,
                $historySQL
            );


        /* =================================================
           IMPORTANT FIX
           
           There are FIVE values:

           1. databaseID
           2. activityType
           3. historyTitle
           4. historyDescription
           5. oldRecord

           Therefore the type string is:

           i s s s s
        ================================================= */

        mysqli_stmt_bind_param(

            $historyStmt,

            "issss",

            $databaseID,
            $activityType,
            $historyTitle,
            $historyDescription,
            $oldRecord

        );


        mysqli_stmt_execute(
            $historyStmt
        );


        mysqli_stmt_close(
            $historyStmt
        );

    }


    /* =====================================================
       GET UPDATED SCHOLAR
    ===================================================== */

    $updatedSQL = "

        SELECT *

        FROM scholars

        WHERE id = ?

        LIMIT 1

    ";


    $updatedStmt =
        mysqli_prepare(
            $conn,
            $updatedSQL
        );


    mysqli_stmt_bind_param(
        $updatedStmt,
        "i",
        $databaseID
    );


    mysqli_stmt_execute(
        $updatedStmt
    );


    $updatedResult =
        mysqli_stmt_get_result(
            $updatedStmt
        );


    $updatedScholar =
        mysqli_fetch_assoc(
            $updatedResult
        );


    mysqli_stmt_close(
        $updatedStmt
    );


    /* =====================================================
       UPDATED SCHOLAR NOT FOUND
    ===================================================== */

    if (!$updatedScholar) {

        throw new Exception(
            "Unable to retrieve updated scholar record."
        );

    }


    /* =====================================================
       COMMIT
    ===================================================== */

    mysqli_commit(
        $conn
    );


    $transactionStarted = false;


    /* =====================================================
       SUCCESS MESSAGE
    ===================================================== */

    if (count($changes) > 0) {

        $message =
            "Academic record updated successfully.";

    } else {

        $message =
            "Academic record saved. No changes were detected.";

    }


    /* =====================================================
       SUCCESS RESPONSE
    ===================================================== */

    sendResponse(

        true,

        $message,

        [

            "scholar" =>
                $updatedScholar,

            "changes" =>
                $changes,

            "history_recorded" =>
                count($changes) > 0

        ]

    );

}


/* =========================================================
   ERROR HANDLING
========================================================= */

catch (
    Throwable $error
) {

    /* -----------------------------------------------------
       ROLLBACK
    ----------------------------------------------------- */

    if ($transactionStarted) {

        try {

            mysqli_rollback(
                $conn
            );

        }

        catch (
            Throwable $rollbackError
        ) {

            error_log(
                "Academic Update Rollback Error: " .
                $rollbackError->getMessage()
            );

        }

    }


    /* -----------------------------------------------------
       LOG ERROR
    ----------------------------------------------------- */

    error_log(
        "Academic Update Error: " .
        $error->getMessage()
    );


    /* -----------------------------------------------------
       RESPONSE
    ----------------------------------------------------- */

    sendResponse(

        false,

        $error->getMessage(),

        [],

        500

    );

}

?>