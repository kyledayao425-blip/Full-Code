<?php

session_start();

header("Content-Type: application/json");

require_once __DIR__ . "/../database/db-connect.php";


/* =========================================================
   AUTHENTICATION
========================================================= */

if (!isset($_SESSION["user_id"])) {

    echo json_encode([
        "success" => false,
        "message" => "Unauthorized access."
    ]);

    exit;
}


if (!isset($_SESSION["role"])) {

    echo json_encode([
        "success" => false,
        "message" => "Access denied."
    ]);

    exit;
}


$userRole = strtolower(trim($_SESSION["role"]));


if (!in_array($userRole, ["administrator", "staff"], true)) {

    echo json_encode([
        "success" => false,
        "message" => "Access denied."
    ]);

    exit;
}


/* =========================================================
   DATABASE CONNECTION
========================================================= */

if (!$conn) {

    echo json_encode([
        "success" => false,
        "message" => "Database connection failed."
    ]);

    exit;
}


/* =========================================================
   TOTAL SCHOLARS
========================================================= */

$totalScholars = 0;

$query = "
    SELECT COUNT(*) AS total
    FROM scholars
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $totalScholars = (int) $row["total"];
}


/* =========================================================
   ACTIVE SCHOLARS
========================================================= */

$activeScholars = 0;

$query = "
    SELECT COUNT(*) AS total
    FROM scholars
    WHERE LOWER(TRIM(status)) = 'active'
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $activeScholars = (int) $row["total"];
}


/* =========================================================
   ACADEMIC ALERTS
========================================================= */

$academicAlerts = 0;

$query = "
    SELECT COUNT(*) AS total
    FROM scholars
    WHERE LOWER(TRIM(academic_status)) IN (
        'warning',
        'probation',
        'at risk'
    )
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $academicAlerts = (int) $row["total"];
}


/* =========================================================
   INTERVENTION RECORDS
========================================================= */

$interventionRecords = 0;

$query = "
    SELECT COUNT(*) AS total
    FROM scholar_interventions
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $interventionRecords = (int) $row["total"];
}


/* =========================================================
   STAFF REPORTS
========================================================= */

$reportsReceived = 0;

$query = "
    SELECT COUNT(*) AS total
    FROM staff_reports
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $reportsReceived = (int) $row["total"];
}


/* =========================================================
   STAFF ACCOUNTS
========================================================= */

$staffAccounts = 0;

$query = "
    SELECT COUNT(*) AS total
    FROM user_accounts
    WHERE LOWER(TRIM(role)) = 'staff'
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $staffAccounts = (int) $row["total"];
}


/* =========================================================
   SCHOLARSHIP STATUS OVERVIEW
========================================================= */

$scholarshipActive = 0;
$scholarshipPending = 0;
$scholarshipCompleted = 0;


/* -------------------------
   ACTIVE
------------------------- */

$query = "
    SELECT COUNT(*) AS total
    FROM scholars
    WHERE LOWER(TRIM(status)) = 'active'
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $scholarshipActive = (int) $row["total"];
}


/* -------------------------
   PENDING
------------------------- */

$query = "
    SELECT COUNT(*) AS total
    FROM scholars
    WHERE LOWER(TRIM(status)) = 'pending'
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $scholarshipPending = (int) $row["total"];
}


/* -------------------------
   COMPLETED
------------------------- */

$query = "
    SELECT COUNT(*) AS total
    FROM scholars
    WHERE LOWER(TRIM(status)) = 'completed'
";

$result = mysqli_query($conn, $query);

if ($result) {

    $row = mysqli_fetch_assoc($result);

    $scholarshipCompleted = (int) $row["total"];
}


/* =========================================================
   MONITORING OVERVIEW
========================================================= */

$monitoringAcademic =
    $academicAlerts;

$monitoringInterventions =
    $interventionRecords;

$monitoringReports =
    $reportsReceived;


/* =========================================================
   RECENT SCHOLARS
========================================================= */

$recentScholars = [];

$query = "
    SELECT
        scholar_id,
        first_name,
        middle_name,
        last_name,
        barangay_city,
        grade_year,
        status,
        updated_at
    FROM scholars
    ORDER BY updated_at DESC
    LIMIT 8
";

$result = mysqli_query($conn, $query);

if ($result) {

    while ($row = mysqli_fetch_assoc($result)) {

        $middleName = trim($row["middle_name"] ?? "");

        $fullName =
            trim($row["first_name"] . " " . $middleName . " " . $row["last_name"]);

        $recentScholars[] = [

            "scholar_id" =>
                $row["scholar_id"],

            "name" =>
                $fullName,

            "barangay_city" =>
                $row["barangay_city"],

            "grade_year" =>
                $row["grade_year"],

            "status" =>
                $row["status"],

            "updated_at" =>
                $row["updated_at"]

        ];
    }
}


/* =========================================================
   STAFF REPORTS LIST
========================================================= */

$staffReports = [];

$query = "
    SELECT
        report_id,
        staff_name,
        title,
        report_type,
        report_period,
        description,
        status,
        created_at
    FROM staff_reports
    ORDER BY created_at DESC
    LIMIT 10
";

$result = mysqli_query($conn, $query);

if ($result) {

    while ($row = mysqli_fetch_assoc($result)) {

        $staffReports[] = [

            "report_id" =>
                $row["report_id"],

            "staff_name" =>
                $row["staff_name"],

            "title" =>
                $row["title"],

            "report_type" =>
                $row["report_type"],

            "report_period" =>
                $row["report_period"],

            "description" =>
                $row["description"],

            "status" =>
                $row["status"],

            "created_at" =>
                $row["created_at"]

        ];
    }
}


/* =========================================================
   RESPONSE
========================================================= */

echo json_encode([

    "success" => true,

    "stats" => [

        "total_scholars" =>
            $totalScholars,

        "active_scholars" =>
            $activeScholars,

        "academic_alerts" =>
            $academicAlerts,

        "intervention_records" =>
            $interventionRecords,

        "reports_received" =>
            $reportsReceived,

        "staff_accounts" =>
            $staffAccounts

    ],

    "scholarship" => [

        "active" =>
            $scholarshipActive,

        "pending" =>
            $scholarshipPending,

        "completed" =>
            $scholarshipCompleted

    ],

    "monitoring" => [

        "academic" =>
            $monitoringAcademic,

        "interventions" =>
            $monitoringInterventions,

        "reports" =>
            $monitoringReports

    ],

    "scholars" =>
        $recentScholars,

    "reports" =>
        $staffReports

]);