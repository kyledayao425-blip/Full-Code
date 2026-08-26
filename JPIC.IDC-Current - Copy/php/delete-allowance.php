<?php

header("Content-Type: application/json; charset=UTF-8");

require_once "db-connect.php";

try {

    /* =====================================================
       GET ALLOWANCE ID
    ===================================================== */

    $id = isset($_POST["id"])
        ? (int)$_POST["id"]
        : 0;


    if ($id <= 0) {

        throw new Exception(
            "Invalid allowance record ID."
        );

    }


    /* =====================================================
       CHECK RECORD
    ===================================================== */

    $checkSql = "
        SELECT id
        FROM allowance_records
        WHERE id = ?
        LIMIT 1
    ";


    $checkStmt =
        $conn->prepare(
            $checkSql
        );


    if (!$checkStmt) {

        throw new Exception(
            "Failed to prepare record check: " .
            $conn->error
        );

    }


    $checkStmt->bind_param(
        "i",
        $id
    );


    $checkStmt->execute();


    $checkResult =
        $checkStmt->get_result();


    if (
        $checkResult->num_rows === 0
    ) {

        $checkStmt->close();

        throw new Exception(
            "Allowance record not found."
        );

    }


    $checkStmt->close();


    /* =====================================================
       DELETE RECORD
    ===================================================== */

    $deleteSql = "
        DELETE FROM allowance_records
        WHERE id = ?
    ";


    $deleteStmt =
        $conn->prepare(
            $deleteSql
        );


    if (!$deleteStmt) {

        throw new Exception(
            "Failed to prepare delete: " .
            $conn->error
        );

    }


    $deleteStmt->bind_param(
        "i",
        $id
    );


    if (!$deleteStmt->execute()) {

        throw new Exception(
            "Delete failed: " .
            $deleteStmt->error
        );

    }


    if (
        $deleteStmt->affected_rows !== 1
    ) {

        $deleteStmt->close();

        throw new Exception(
            "No allowance record was deleted."
        );

    }


    $deleteStmt->close();


    /* =====================================================
       SUCCESS
    ===================================================== */

    echo json_encode([

        "success" => true,

        "message" =>
            "Allowance record deleted successfully.",

        "id" => $id

    ]);


} catch (Exception $e) {

    http_response_code(500);

    echo json_encode([

        "success" => false,

        "message" =>
            $e->getMessage()

    ]);

}

?>