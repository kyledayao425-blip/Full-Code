<?php

header("Content-Type: application/json");

require_once "db-connect.php";

try {

    $sql = "
        SELECT
            ar.id,
            ar.scholar_id,
            ar.frequency,
            ar.amount,
            ar.date_given,
            ar.status,
            ar.remarks,
            ar.created_at,
            ar.updated_at,

            s.first_name,
            s.middle_name,
            s.last_name,
            s.photo

        FROM allowance_records ar

        LEFT JOIN scholars s
            ON ar.scholar_id = s.scholar_id

        ORDER BY ar.date_given DESC, ar.id DESC
    ";

    $result = $conn->query($sql);

    if (!$result) {
        throw new Exception($conn->error);
    }

    $records = [];

    while ($row = $result->fetch_assoc()) {

        $middleName = trim($row["middle_name"] ?? "");

        $fullName = trim(
            $row["first_name"] . " " .
            ($middleName !== "" ? $middleName . " " : "") .
            $row["last_name"]
        );

        $records[] = [
            "id" => (int)$row["id"],
            "scholar_id" => $row["scholar_id"],
            "scholar_name" => $fullName,

            "first_name" => $row["first_name"],
            "middle_name" => $row["middle_name"],
            "last_name" => $row["last_name"],

            "photo" => $row["photo"],

            "frequency" => $row["frequency"],
            "amount" => (float)$row["amount"],
            "date_given" => $row["date_given"],
            "status" => $row["status"],
            "remarks" => $row["remarks"],

            "created_at" => $row["created_at"],
            "updated_at" => $row["updated_at"]
        ];
    }

    echo json_encode([
        "success" => true,
        "records" => $records
    ]);

} catch (Exception $e) {

    http_response_code(500);

    echo json_encode([
        "success" => false,
        "message" => $e->getMessage()
    ]);
}