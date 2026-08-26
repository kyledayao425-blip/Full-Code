<?php

/*==========================================================
    JPIC.IDC SCHOLARSHIP MANAGEMENT SYSTEM
    DATABASE CONNECTION
==========================================================*/

$host = "localhost";
$user = "root";
$password = "";
$database = "jpic_scholarship";


/*==========================================================
    CONNECT TO DATABASE
==========================================================*/

$conn = mysqli_connect(
    $host,
    $user,
    $password,
    $database
);


/*==========================================================
    CHECK CONNECTION
==========================================================*/

if (!$conn) {

    die(
        "Database Connection Failed: "
        . mysqli_connect_error()
    );

}


/*==========================================================
    CHARACTER SET
==========================================================*/

mysqli_set_charset($conn, "utf8mb4");

?>