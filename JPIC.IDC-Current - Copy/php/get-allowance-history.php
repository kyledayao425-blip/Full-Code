<?php

header("Content-Type: application/json");

require_once "db-connect.php";

try {

    $scholarId = trim($_GET["scholar_id"] ?? "");

    if ($scholarId === "") {
        throw new Exception("Scholar ID is required.");
    }


    /*
    |--------------------------------------------------------------------------
    | Get Scholar
    |--------------------------------------------------------------------------
    */

    $scholarStmt = $conn->prepare("
        SELECT
            scholar_id,
            first_name,
            middle_name,
            last_name,
            photo
        FROM scholars
        WHERE scholar_id = ?
        LIMIT 1
    ");

    if (!$scholarStmt) {
        throw new Exception($conn->error);
    }

    $scholarStmt->bind_param(
        "s",
        $scholarId
    );

    $scholarStmt->execute();

    $scholarResult = $scholarStmt->get_result();

    if ($scholarResult->num_rows === 0) {
        throw new Exception("Scholar not found.");
    }

    $scholar = $scholarResult->fetch_assoc();

    $scholarStmt->close();


    /*
    |--------------------------------------------------------------------------
    | Get Allowance History
    |--------------------------------------------------------------------------
    */

    $stmt = $conn->prepare("
        SELECT
            id,
            scholar_id,
            frequency,
            amount,
            date_given,
            status,
            remarks,
            created_at,
            updated_at

        FROM allowance_records

        WHERE scholar_id = ?

        ORDER BY date_given DESC, id DESC
    ");

    if (!$stmt) {
        throw new Exception($conn->error);
    }

    $stmt->bind_param(
        "s",
        $scholarId
    );

    $stmt->execute();

    $result = $stmt->get_result();

    $records = [];

    while ($row = $result->fetch_assoc()) {

        $records[] = [
            "id" => (int)$row["id"],
            "scholar_id" => $row["scholar_id"],
            "frequency" => $row["frequency"],
            "amount" => (float)$row["amount"],
            "date_given" => $row["date_given"],
            "status" => $row["status"],
            "remarks" => $row["remarks"],
            "created_at" => $row["created_at"],
            "updated_at" => $row["updated_at"]
        ];
    }

    $stmt->close();


    /*
    |--------------------------------------------------------------------------
    | Scholar Name
    |--------------------------------------------------------------------------
    */

    $middleName = trim($scholar["middle_name"] ?? "");

    $fullName = trim(
        $scholar["first_name"] . " " .
        ($middleName !== "" ? $middleName . " " : "") .
        $scholar["last_name"]
    );


    /*
    |--------------------------------------------------------------------------
    | Response
    |--------------------------------------------------------------------------
    */

    echo json_encode([
        "success" => true,

        "scholar" => [
            "scholar_id" => $scholar["scholar_id"],
            "name" => $fullName,
            "photo" => $scholar["photo"]
        ],

        "records" => $records
    ]);

} catch (Exception $e) {

    http_response_code(400);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}