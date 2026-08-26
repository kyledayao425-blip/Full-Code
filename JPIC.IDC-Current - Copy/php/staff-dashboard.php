<?php

/* =========================================================
   JPIC.IDC
   STAFF DASHBOARD DATA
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
   ROLE CHECK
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
        "You are not authorized to access the staff dashboard."
    );

}


/* =========================================================
   DASHBOARD DATA
========================================================= */

try {


    /* =====================================================
                        STATISTICS
    ===================================================== */


    /* -----------------------------------------------------
       TOTAL SCHOLARS
    ----------------------------------------------------- */

    $totalScholarsResult =
        $conn->query("
            SELECT COUNT(*) AS total
            FROM scholars
        ");


    $totalScholarsRow =
        $totalScholarsResult->fetch_assoc();


    $totalScholars =
        (int) (
            $totalScholarsRow["total"] ?? 0
        );


    /* -----------------------------------------------------
       ACTIVE SCHOLARS
    ----------------------------------------------------- */

    $activeScholarsResult =
        $conn->query("
            SELECT COUNT(*) AS total
            FROM scholars
            WHERE LOWER(TRIM(status)) = 'active'
        ");


    $activeScholarsRow =
        $activeScholarsResult->fetch_assoc();


    $activeScholars =
        (int) (
            $activeScholarsRow["total"] ?? 0
        );


    /*
       If the database does not currently use
       "Active" status values, use the total number
       of scholars as the active count.
    */

    if ($activeScholars === 0 && $totalScholars > 0) {

        $activeScholars =
            $totalScholars;

    }


    /* -----------------------------------------------------
       PENDING TASKS
    ----------------------------------------------------- */

    $pendingTasksResult =
        $conn->query("
            SELECT COUNT(*) AS total
            FROM scholar_interventions
            WHERE LOWER(TRIM(status))
                  IN ('scheduled', 'pending')
        ");


    $pendingTasksRow =
        $pendingTasksResult->fetch_assoc();


    $pendingTasks =
        (int) (
            $pendingTasksRow["total"] ?? 0
        );


    /* -----------------------------------------------------
       REPORTS SENT
    ----------------------------------------------------- */

    $reportsSentResult =
        $conn->query("
            SELECT COUNT(*) AS total
            FROM staff_reports
            WHERE LOWER(TRIM(status)) = 'sent'
        ");


    $reportsSentRow =
        $reportsSentResult->fetch_assoc();


    $reportsSent =
        (int) (
            $reportsSentRow["total"] ?? 0
        );



    /* =====================================================
                    OVERVIEW STATISTICS
    ===================================================== */


    /* -----------------------------------------------------
       ACTIVE
    ----------------------------------------------------- */

    $overviewActive =
        $activeScholars;


    /* -----------------------------------------------------
       PENDING REVIEW

       Academic records whose academic status is
       Pending.
    ----------------------------------------------------- */

    $pendingReviewResult =
        $conn->query("
            SELECT COUNT(*) AS total
            FROM scholars
            WHERE LOWER(TRIM(COALESCE(academic_status, '')))
                  = 'pending'
        ");


    $pendingReviewRow =
        $pendingReviewResult->fetch_assoc();


    $pendingReview =
        (int) (
            $pendingReviewRow["total"] ?? 0
        );



    /* -----------------------------------------------------
       COMPLETED TASKS
    ----------------------------------------------------- */

    $completedTasksResult =
        $conn->query("
            SELECT COUNT(*) AS total
            FROM scholar_interventions
            WHERE LOWER(TRIM(status)) = 'completed'
        ");


    $completedTasksRow =
        $completedTasksResult->fetch_assoc();


    $completedTasks =
        (int) (
            $completedTasksRow["total"] ?? 0
        );



    /* -----------------------------------------------------
       MONITORING PROGRESS
    ----------------------------------------------------- */

    $totalInterventionsResult =
        $conn->query("
            SELECT COUNT(*) AS total
            FROM scholar_interventions
        ");


    $totalInterventionsRow =
        $totalInterventionsResult->fetch_assoc();


    $totalInterventions =
        (int) (
            $totalInterventionsRow["total"] ?? 0
        );


    if ($totalInterventions > 0) {

        $progress =
            round(
                (
                    $completedTasks /
                    $totalInterventions
                ) * 100
            );

    }
    else {

        $progress = 0;

    }


    /* Keep the percentage within 0-100. */

    $progress =
        max(
            0,
            min(
                100,
                $progress
            )
        );



    /* =====================================================
                    UPCOMING TASKS
    ===================================================== */

    $upcomingTasks = [];


    $upcomingStmt =
        $conn->prepare("
            SELECT

                si.id,

                si.scholar_id,

                si.intervention,

                si.intervention_date,

                si.priority,

                si.status,

                CONCAT(
                    COALESCE(s.first_name, ''),
                    ' ',
                    COALESCE(s.middle_name, ''),
                    ' ',
                    COALESCE(s.last_name, '')
                ) AS scholar_name

            FROM scholar_interventions si

            LEFT JOIN scholars s
                ON s.id = si.scholar_id

            WHERE
                LOWER(TRIM(si.status))
                IN ('scheduled', 'pending')

            ORDER BY
                si.intervention_date ASC,
                si.id ASC

            LIMIT 5
        ");


    $upcomingStmt->execute();


    $upcomingResult =
        $upcomingStmt->get_result();


    while (
        $row =
        $upcomingResult->fetch_assoc()
    ) {

        $upcomingTasks[] = [

            "id" =>
                (int) $row["id"],

            "scholar_id" =>
                (int) $row["scholar_id"],

            "title" =>
                $row["intervention"],

            "scholar_name" =>
                trim(
                    preg_replace(
                        '/\s+/',
                        ' ',
                        $row["scholar_name"]
                    )
                ),

            "date" =>
                $row["intervention_date"],

            "priority" =>
                $row["priority"],

            "status" =>
                $row["status"]

        ];

    }


    $upcomingStmt->close();



    /* =====================================================
                    RECENT ACTIVITY
    ===================================================== */

    /*
       Recent activity is generated from existing
       dashboard data instead of depending on the
       monitoring_history table.
    */

    $recentActivity = [];


    /* -----------------------------------------------------
       RECENT STAFF REPORTS
    ----------------------------------------------------- */

    $recentReportsStmt =
        $conn->prepare("
            SELECT

                id,

                title,

                description,

                created_at

            FROM staff_reports

            ORDER BY
                created_at DESC

            LIMIT 3
        ");


    $recentReportsStmt->execute();


    $recentReportsResult =
        $recentReportsStmt->get_result();


    while (
        $row =
        $recentReportsResult->fetch_assoc()
    ) {

        $recentActivity[] = [

            "id" =>
                (int) $row["id"],

            "scholar_id" =>
                0,

            "activity_type" =>
                "report",

            "title" =>
                "Report sent to Admin",

            "description" =>
                $row["title"],

            "scholar_name" =>
                "",

            "created_at" =>
                $row["created_at"]

        ];

    }


    $recentReportsStmt->close();



    /* -----------------------------------------------------
       RECENT SCHOLAR RECORDS
    ----------------------------------------------------- */

    $recentScholarsStmt =
        $conn->prepare("
            SELECT

                id,

                first_name,

                middle_name,

                last_name,

                created_at

            FROM scholars

            ORDER BY
                created_at DESC

            LIMIT 3
        ");


    $recentScholarsStmt->execute();


    $recentScholarsResult =
        $recentScholarsStmt->get_result();


    while (
        $row =
        $recentScholarsResult->fetch_assoc()
    ) {

        $scholarName =
            trim(
                preg_replace(
                    '/\s+/',
                    ' ',
                    (
                        ($row["first_name"] ?? "") . " " .
                        ($row["middle_name"] ?? "") . " " .
                        ($row["last_name"] ?? "")
                    )
                )
            );


        $recentActivity[] = [

            "id" =>
                (int) $row["id"],

            "scholar_id" =>
                (int) $row["id"],

            "activity_type" =>
                "scholar",

            "title" =>
                "Scholar record added",

            "description" =>
                $scholarName,

            "scholar_name" =>
                $scholarName,

            "created_at" =>
                $row["created_at"]

        ];

    }


    $recentScholarsStmt->close();



    /*
       Sort all generated activities together
       and keep only the latest 5.
    */

    usort(
        $recentActivity,
        function ($a, $b) {

            return strtotime(
                $b["created_at"]
            ) <=> strtotime(
                $a["created_at"]
            );

        }
    );


    $recentActivity =
        array_slice(
            $recentActivity,
            0,
            5
        );



    /* =====================================================
                    STAFF REPORTS
    ===================================================== */

    $reports = [];


    $reportsStmt =
        $conn->prepare("
            SELECT

                id,

                report_id,

                staff_user_id,

                staff_name,

                report_type,

                report_period,

                title,

                description,

                status,

                created_at,

                updated_at

            FROM staff_reports

            ORDER BY
                created_at DESC

            LIMIT 10
        ");


    $reportsStmt->execute();


    $reportsResult =
        $reportsStmt->get_result();


    while (
        $row =
        $reportsResult->fetch_assoc()
    ) {

        $reports[] = [

            "id" =>
                (int) $row["id"],

            "report_id" =>
                $row["report_id"],

            "staff_user_id" =>
                (int) $row["staff_user_id"],

            "staff_name" =>
                $row["staff_name"],

            "report_type" =>
                $row["report_type"],

            "report_period" =>
                $row["report_period"],

            "title" =>
                $row["title"],

            "description" =>
                $row["description"],

            "status" =>
                $row["status"],

            "created_at" =>
                $row["created_at"],

            "updated_at" =>
                $row["updated_at"]

        ];

    }


    $reportsStmt->close();



    /* =====================================================
                    FINAL RESPONSE
    ===================================================== */

    response(

        true,

        [

            "stats" => [

                "total_scholars" =>
                    $totalScholars,

                "active_scholars" =>
                    $activeScholars,

                "pending_tasks" =>
                    $pendingTasks,

                "reports_sent" =>
                    $reportsSent

            ],


            "overview" => [

                "active" =>
                    $overviewActive,

                "pending" =>
                    $pendingReview,

                "completed" =>
                    $completedTasks,

                "progress" =>
                    $progress

            ],


            "upcoming_tasks" =>
                $upcomingTasks,


            "recent_activity" =>
                $recentActivity,


            "reports" =>
                $reports

        ],

        "Staff dashboard data loaded successfully."

    );


}
catch (mysqli_sql_exception $e) {

    response(
        false,
        [],
        "Database error: " . $e->getMessage()
    );

}
catch (Exception $e) {

    response(
        false,
        [],
        "Server error: " . $e->getMessage()
    );

}

?>