<?php

/* =========================================================
   JPIC.IDC
   SAVE STAFF REPORT
========================================================= */

session_start();

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../database/db-connect.php";

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);


/* =========================================================
   RESPONSE HELPER
========================================================= */

function response($success, $data = [], $message = "")
{
    echo json_encode([
        "success" => $success,
        "message" => $message,
        "data" => $data
    ]);

    exit;
}


/* =========================================================
   REQUEST METHOD
========================================================= */

if ($_SERVER["REQUEST_METHOD"] !== "POST") {

    response(
        false,
        [],
        "Invalid request method."
    );

}


/* =========================================================
   SESSION CHECK
========================================================= */

if (
    !isset($_SESSION["user_id"]) ||
    !isset($_SESSION["role"])
) {

    response(
        false,
        [],
        "Your session has expired. Please log in again."
    );

}


/* =========================================================
   STAFF ROLE CHECK
========================================================= */

$userRole =
    strtolower(
        trim(
            $_SESSION["role"]
        )
    );


if (
    $userRole !== "staff" &&
    $userRole !== "admin"
) {

    response(
        false,
        [],
        "You are not authorized to submit staff reports."
    );

}


/* =========================================================
   READ REPORT INPUT
========================================================= */

/*
   The staff dashboard now uses FormData because
   a Word document can be attached.

   Keep JSON support as a fallback so existing
   requests are not unnecessarily broken.
*/

$input = [];


/* ---------------------------------------------------------
   FORM DATA
--------------------------------------------------------- */

if (!empty($_POST)) {

    $input =
        $_POST;

}


/* ---------------------------------------------------------
   JSON FALLBACK
--------------------------------------------------------- */

if (
    empty($input) &&
    stripos(
        $_SERVER["CONTENT_TYPE"] ?? "",
        "application/json"
    ) !== false
) {

    $jsonInput =
        json_decode(
            file_get_contents("php://input"),
            true
        );


    if (
        is_array($jsonInput)
    ) {

        $input =
            $jsonInput;

    }

}


/* =========================================================
   GET INPUT VALUES
========================================================= */

$reportType =
    trim(
        (string) (
            $input["report_type"] ?? ""
        )
    );


$reportPeriod =
    trim(
        (string) (
            $input["report_period"] ?? ""
        )
    );


$title =
    trim(
        (string) (
            $input["title"] ?? ""
        )
    );


$description =
    trim(
        (string) (
            $input["description"] ?? ""
        )
    );


/* =========================================================
   VALIDATION
========================================================= */

if (
    $reportType === "" ||
    $reportPeriod === "" ||
    $title === "" ||
    $description === ""
) {

    response(
        false,
        [],
        "Please complete all report fields."
    );

}


/* =========================================================
   STAFF INFORMATION
========================================================= */

$staffUserId =
    isset($_SESSION["user_id"])
        ? (int) $_SESSION["user_id"]
        : null;


$staffName =
    trim(
        $_SESSION["full_name"] ?? "Staff"
    );


/* =========================================================
   FILE VARIABLES
========================================================= */

$attachmentName = null;

$attachmentPath = null;

$attachmentSize = null;


/* =========================================================
   REPORT FILE UPLOAD
========================================================= */

if (
    isset($_FILES["report_file"]) &&
    $_FILES["report_file"]["error"] !== UPLOAD_ERR_NO_FILE
) {

    $file =
        $_FILES["report_file"];


    /* -----------------------------------------------------
       UPLOAD ERROR CHECK
    ----------------------------------------------------- */

    if (
        $file["error"] !== UPLOAD_ERR_OK
    ) {

        response(
            false,
            [],
            "Unable to upload the report attachment."
        );

    }


    /* -----------------------------------------------------
       FILE EXTENSION
    ----------------------------------------------------- */

    $originalFileName =
        $file["name"];


    $fileExtension =
        strtolower(
            pathinfo(
                $originalFileName,
                PATHINFO_EXTENSION
            )
        );


    /* -----------------------------------------------------
       ALLOWED FILE TYPES
    ----------------------------------------------------- */

    $allowedExtensions = [

        "doc",
        "docx"

    ];


    if (
        !in_array(
            $fileExtension,
            $allowedExtensions,
            true
        )
    ) {

        response(
            false,
            [],
            "Only Word documents (.doc and .docx) are allowed."
        );

    }


    /* -----------------------------------------------------
       FILE SIZE
    ----------------------------------------------------- */

    $maxFileSize =
        10 * 1024 * 1024;


    if (
        $file["size"] > $maxFileSize
    ) {

        response(
            false,
            [],
            "The report attachment must not exceed 10 MB."
        );

    }


    /* -----------------------------------------------------
       UPLOAD DIRECTORY
    ----------------------------------------------------- */

    $uploadDirectory =
        __DIR__ .
        "/../uploads/staff-reports/";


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

            response(
                false,
                [],
                "Unable to create the report upload directory."
            );

        }

    }


    /* -----------------------------------------------------
       GENERATE SAFE FILE NAME
    ----------------------------------------------------- */

    $uniqueFileName =
        "REPORT-" .
        date("YmdHis") .
        "-" .
        bin2hex(
            random_bytes(4)
        ) .
        "." .
        $fileExtension;


    $targetPath =
        $uploadDirectory .
        $uniqueFileName;


    /* -----------------------------------------------------
       MOVE UPLOADED FILE
    ----------------------------------------------------- */

    if (
        !move_uploaded_file(
            $file["tmp_name"],
            $targetPath
        )
    ) {

        response(
            false,
            [],
            "Unable to save the report attachment."
        );

    }


    /* -----------------------------------------------------
       SAVE FILE INFORMATION
    ----------------------------------------------------- */

    $attachmentName =
        $originalFileName;


    $attachmentPath =
        "uploads/staff-reports/" .
        $uniqueFileName;


    $attachmentSize =
        (int) $file["size"];

}


/* =========================================================
   GENERATE REPORT ID
========================================================= */

$reportId =
    "RPT-" .
    date("YmdHis") .
    "-" .
    random_int(100, 999);


/* =========================================================
   INSERT REPORT
========================================================= */

try {

    $stmt =
        $conn->prepare("
            INSERT INTO staff_reports
            (
                report_id,
                staff_user_id,
                staff_name,
                report_type,
                report_period,
                title,
                description,
                attachment_name,
                attachment_path,
                attachment_size,
                status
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
                ?,
                ?,
                ?,
                'Sent'
            )
        ");


    $stmt->bind_param(
        "sisssssssi",
        $reportId,
        $staffUserId,
        $staffName,
        $reportType,
        $reportPeriod,
        $title,
        $description,
        $attachmentName,
        $attachmentPath,
        $attachmentSize
    );


    $stmt->execute();


    $insertedId =
        $stmt->insert_id;


    $stmt->close();


    /* =====================================================
                        RESPONSE
    ===================================================== */

    response(
        true,
        [

            "id" =>
                (int) $insertedId,

            "report_id" =>
                $reportId,

            "staff_user_id" =>
                $staffUserId,

            "staff_name" =>
                $staffName,

            "report_type" =>
                $reportType,

            "report_period" =>
                $reportPeriod,

            "title" =>
                $title,

            "description" =>
                $description,

            "attachment_name" =>
                $attachmentName,

            "attachment_path" =>
                $attachmentPath,

            "attachment_size" =>
                $attachmentSize,

            "status" =>
                "Sent",

            "created_at" =>
                date("Y-m-d H:i:s")

        ],
        "Report submitted successfully."
    );


}
catch(mysqli_sql_exception $e){

    /* -----------------------------------------------------
       REMOVE UPLOADED FILE IF DATABASE INSERT FAILS
    ----------------------------------------------------- */

    if (
        $attachmentPath &&
        file_exists(
            __DIR__ .
            "/../" .
            $attachmentPath
        )
    ) {

        unlink(
            __DIR__ .
            "/../" .
            $attachmentPath
        );

    }


    response(
        false,
        [],
        "Database error: " . $e->getMessage()
    );

}
catch(Exception $e){

    /* -----------------------------------------------------
       REMOVE UPLOADED FILE IF SERVER ERROR OCCURS
    ----------------------------------------------------- */

    if (
        $attachmentPath &&
        file_exists(
            __DIR__ .
            "/../" .
            $attachmentPath
        )
    ) {

        unlink(
            __DIR__ .
            "/../" .
            $attachmentPath
        );

    }


    response(
        false,
        [],
        "Server error: " . $e->getMessage()
    );

}

?>