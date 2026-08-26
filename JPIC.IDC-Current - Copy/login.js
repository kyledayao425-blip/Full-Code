// =========================================================
// JPIC.IDC
// LOGIN AUTHENTICATION
// DATABASE CONNECTED
// =========================================================


// =========================================================
// SHOW / HIDE PASSWORD
// =========================================================

const togglePassword =
    document.getElementById("togglePassword");

const password =
    document.getElementById("password");


if (togglePassword && password) {

    togglePassword.addEventListener("click", () => {

        const type =
            password.getAttribute("type") === "password"
                ? "text"
                : "password";

        password.setAttribute("type", type);

        togglePassword.innerHTML =
            type === "password"
                ? '<i class="fa-solid fa-eye"></i>'
                : '<i class="fa-solid fa-eye-slash"></i>';

    });

}


// =========================================================
// LOGIN FORM
// =========================================================

const form =
    document.getElementById("loginForm");


if (form) {

    form.addEventListener("submit", function (e) {

        e.preventDefault();

        login();

    });

}


// =========================================================
// PRESS ENTER
// =========================================================

document.addEventListener("keydown", function (e) {

    if (
        e.key === "Enter" &&
        document.activeElement.tagName !== "BUTTON"
    ) {

        e.preventDefault();

        login();

    }

});


// =========================================================
// LOGIN FUNCTION
// =========================================================

async function login() {

    const username =
        document.getElementById("username")
            .value
            .trim();


    const userPassword =
        document.getElementById("password")
            .value;


    const errorMessage =
        document.getElementById("errorMessage");


    // =====================================================
    // CLEAR ERROR
    // =====================================================

    errorMessage.innerHTML = "";


    // =====================================================
    // VALIDATE EMPTY FIELDS
    // =====================================================

    if (
        username === "" ||
        userPassword === ""
    ) {

        errorMessage.innerHTML =
            "Please enter your username and password.";

        return;

    }


    // =====================================================
    // LOGIN BUTTON
    // =====================================================

    const button =
        document.querySelector(".login-btn");


    button.disabled = true;

    button.innerHTML =
        '<i class="fa-solid fa-spinner fa-spin"></i> Logging in...';


    // =====================================================
    // PREPARE LOGIN DATA
    // =====================================================

    const formData =
        new FormData();


    formData.append(
        "username",
        username
    );


    formData.append(
        "password",
        userPassword
    );


    try {

        // =================================================
        // SEND LOGIN TO PHP
        // =================================================

        const response =
            await fetch(
                "php/login.php",
                {
                    method: "POST",
                    body: formData
                }
            );


        // =================================================
        // READ RESPONSE
        // =================================================

        const data =
            await response.json();


        // =================================================
        // LOGIN FAILED
        // =================================================

        if (!data.success) {

            errorMessage.innerHTML =
                data.message ||
                "Invalid username or password.";

            button.disabled = false;

            button.innerHTML =
                "Confirm";

            return;

        }


        // =================================================
        // LOGIN SUCCESSFUL
        // =================================================

        if (data.success) {


            // =============================================
            // ADMINISTRATOR
            // =============================================

            if (
                data.user.role.toLowerCase() ===
                "administrator"
            ) {

                window.location.href =
                    "admin/admin-dashboard.html";

                return;

            }


            // =============================================
            // STAFF
            // =============================================

            if (
                data.user.role.toLowerCase() ===
                "staff"
            ) {

                window.location.href =
                    "staff/staff-dashboard.html";

                return;

            }


            // =============================================
            // UNKNOWN ROLE
            // =============================================

            errorMessage.innerHTML =
                "Your account role is not recognized.";

            button.disabled = false;

            button.innerHTML =
                "Confirm";

        }

    }

    catch (loginError) {

        console.error(
            "Login error:",
            loginError
        );


        errorMessage.innerHTML =
            "Unable to connect to the server. Please try again.";


        button.disabled = false;

        button.innerHTML =
            "Confirm";

    }

}