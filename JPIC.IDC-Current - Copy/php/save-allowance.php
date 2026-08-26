<?php

header("Content-Type: application/json");

require_once "db-connect.php";

try {

    /*
    |--------------------------------------------------------------------------
    | Read JSON
    |--------------------------------------------------------------------------
    */

    $data = json_decode(
        file_get_contents("php://input"),
        true
    );

    if (!is_array($data)) {
        throw new Exception("Invalid request.");
    }


    /*
    |--------------------------------------------------------------------------
    | Get Values
    |--------------------------------------------------------------------------
    */

    $scholarId = trim(
        $data["scholar_id"] ?? ""
    );

    $frequency = trim(
        $data["frequency"] ?? ""
    );

    $amount = $data["amount"] ?? null;

    $dateGiven = trim(
        $data["date_given"] ?? ""
    );

    $status = trim(
        $data["status"] ?? "Released"
    );

    $remarks = trim(
        $data["remarks"] ?? ""
    );


    /*
    |--------------------------------------------------------------------------
    | Validation
    |--------------------------------------------------------------------------
    */

    if ($scholarId === "") {
        throw new Exception("Scholar ID is required.");
    }

    if ($frequency === "") {
        throw new Exception("Allowance frequency is required.");
    }

    if ($amount === null || $amount === "") {
        throw new Exception("Allowance amount is required.");
    }

    if (!is_numeric($amount)) {
        throw new Exception("Allowance amount must be a number.");
    }

    $amount = (float)$amount;

    if ($amount < 0) {
        throw new Exception("Allowance amount cannot be negative.");
    }

    if ($dateGiven === "") {
        throw new Exception("Date given is required.");
    }


    /*
    |--------------------------------------------------------------------------
    | Verify Scholar
    |--------------------------------------------------------------------------
    */

    $check = $conn->prepare("
        SELECT scholar_id
        FROM scholars
        WHERE scholar_id = ?
        LIMIT 1
    ");

    if (!$check) {
        throw new Exception($conn->error);
    }

    $check->bind_param(
        "s",
        $scholarId
    );

    $check->execute();

    $result = $check->get_result();

    if ($result->num_rows === 0) {

        $check->close();

        throw new Exception(
            "Scholar with ID " .
            $scholarId .
            " was not found."
        );
    }

    $check->close();


    /*
    |--------------------------------------------------------------------------
    | Insert Allowance
    |--------------------------------------------------------------------------
    */

    $stmt = $conn->prepare("
        INSERT INTO allowance_records
        (
            scholar_id,
            frequency,
            amount,
            date_given,
            status,
            remarks
        )
        VALUES
        (
            ?,
            ?,
            ?,
            ?,
            ?,
            ?
        )
    ");

    if (!$stmt) {
        throw new Exception($conn->error);
    }

    $stmt->bind_param(
        "ssdsss",
        $scholarId,
        $frequency,
        $amount,
        $dateGiven,
        $status,
        $remarks
    );

    if (!$stmt->execute()) {

        $error = $stmt->error;

        $stmt->close();

        throw new Exception($error);
    }

    $newId = $stmt->insert_id;

    $stmt->close();


    /*
    |--------------------------------------------------------------------------
    | Success
    |--------------------------------------------------------------------------
    */

    echo json_encode([
        "success" => true,
        "message" => "Allowance recorded successfully.",
        "id" => $newId
    ]);

} catch (Exception $e) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}