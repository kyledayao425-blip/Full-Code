<?php

header("Content-Type: application/json");

require_once "db-connect.php";

try {

    /*
    |--------------------------------------------------------------------------
    | Total Released
    |--------------------------------------------------------------------------
    */

    $sql = "
        SELECT COALESCE(SUM(amount), 0) AS total_released
        FROM allowance_records
        WHERE status = 'Released'
    ";

    $result = $conn->query($sql);

    if (!$result) {
        throw new Exception($conn->error);
    }

    $row = $result->fetch_assoc();

    $totalReleased = (float)$row["total_released"];


    /*
    |--------------------------------------------------------------------------
    | Pending Allowance
    |--------------------------------------------------------------------------
    */

    $sql = "
        SELECT COUNT(*) AS pending_count
        FROM allowance_records
        WHERE status = 'Pending'
    ";

    $result = $conn->query($sql);

    if (!$result) {
        throw new Exception($conn->error);
    }

    $row = $result->fetch_assoc();

    $pendingCount = (int)$row["pending_count"];


    /*
    |--------------------------------------------------------------------------
    | Allowance Records
    |--------------------------------------------------------------------------
    */

    $sql = "
        SELECT COUNT(*) AS record_count
        FROM allowance_records
    ";

    $result = $conn->query($sql);

    if (!$result) {
        throw new Exception($conn->error);
    }

    $row = $result->fetch_assoc();

    $recordCount = (int)$row["record_count"];


    /*
    |--------------------------------------------------------------------------
    | Scholars Covered
    |--------------------------------------------------------------------------
    */

    $sql = "
        SELECT COUNT(DISTINCT scholar_id) AS scholar_count
        FROM allowance_records
    ";

    $result = $conn->query($sql);

    if (!$result) {
        throw new Exception($conn->error);
    }

    $row = $result->fetch_assoc();

    $scholarCount = (int)$row["scholar_count"];


    /*
    |--------------------------------------------------------------------------
    | Response
    |--------------------------------------------------------------------------
    */

    echo json_encode([
        "success" => true,

        "summary" => [
            "total_released" => $totalReleased,
            "pending_count" => $pendingCount,
            "record_count" => $recordCount,
            "scholar_count" => $scholarCount
        ]
    ]);

} catch (Exception $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}