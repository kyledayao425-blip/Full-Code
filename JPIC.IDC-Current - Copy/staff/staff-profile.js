/* ==========================================
   PROFILE PAGE
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ==========================================
       SELECT ELEMENTS
    ========================================== */

    const profileImage = document.getElementById("profileImage");
    const imageUpload = document.getElementById("imageUpload");

    const viewButton = document.querySelector(".mode-switch button:first-child");
    const editButton = document.querySelector(".mode-switch button:last-child");

    const saveButton = document.querySelector(".save-btn");
    const cancelButton = document.querySelector(".cancel-btn");

    const backButton = document.querySelector(".back-btn");

    const toast = document.getElementById("toast");

    const inputs = document.querySelectorAll(
        ".profile-form input, .profile-form textarea"
    );



    /* ==========================================
       INITIAL STATE
    ========================================== */

    let originalData = [];

    saveOriginalValues();

    disableInputs();



    /* ==========================================
       SAVE ORIGINAL VALUES
    ========================================== */

    function saveOriginalValues() {

        originalData = [];

        inputs.forEach(input => {

            originalData.push(input.value);

        });

    }



    /* ==========================================
       ENABLE INPUTS
    ========================================== */

    function enableInputs() {

        inputs.forEach(input => {

            input.disabled = false;

        });

    }



    /* ==========================================
       DISABLE INPUTS
    ========================================== */

    function disableInputs() {

        inputs.forEach(input => {

            input.disabled = true;

        });

    }



    /* ==========================================
       EDIT MODE
    ========================================== */

    editButton.addEventListener("click", () => {

        enableInputs();

        editButton.classList.add("active");

        viewButton.classList.remove("active");

    });



    /* ==========================================
       VIEW MODE
    ========================================== */

    viewButton.addEventListener("click", () => {

        disableInputs();

        viewButton.classList.add("active");

        editButton.classList.remove("active");

    });



    /* ==========================================
       PROFILE IMAGE PREVIEW
    ========================================== */

    imageUpload.addEventListener("change", function () {

        const file = this.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = function (e) {

            profileImage.src = e.target.result;

        };

        reader.readAsDataURL(file);

    });



    /* ==========================================
       SAVE
    ========================================== */

    saveButton.addEventListener("click", function (e) {

        e.preventDefault();

        let valid = true;

        inputs.forEach(input => {

            if (input.hasAttribute("required")) {

                if (input.value.trim() === "") {

                    input.style.borderColor = "#d32f2f";

                    valid = false;

                } else {

                    input.style.borderColor = "#d9d9d9";

                }

            }

        });

        if (!valid) {

            showToast("Please complete all required fields.", "#d32f2f");

            return;

        }

        saveOriginalValues();

        disableInputs();

        viewButton.classList.add("active");

        editButton.classList.remove("active");

        showToast("Profile updated successfully!", "#184C36");

    });



    /* ==========================================
       CANCEL
    ========================================== */

    cancelButton.addEventListener("click", function () {

        inputs.forEach((input, index) => {

            input.value = originalData[index];

        });

        disableInputs();

        viewButton.classList.add("active");

        editButton.classList.remove("active");

        showToast("Changes cancelled.", "#666");

    });



    /* ==========================================
       TOAST
    ========================================== */

    function showToast(message, color) {

        toast.innerHTML = message;

        toast.style.background = color;

        toast.classList.add("show");

        setTimeout(() => {

            toast.classList.remove("show");

        }, 3000);

    }



    /* ==========================================
       BACK BUTTON
    ========================================== */

    backButton.addEventListener("click", () => {

        window.history.back();

    });



    /* ==========================================
       REMOVE ERROR WHILE TYPING
    ========================================== */

    inputs.forEach(input => {

        input.addEventListener("input", () => {

            input.style.borderColor = "#d9d9d9";

        });

    });



    /* ==========================================
       PAGE FADE IN
    ========================================== */

    document.body.style.opacity = "0";

    setTimeout(() => {

        document.body.style.transition = "opacity .5s ease";

        document.body.style.opacity = "1";

    }, 50);

});