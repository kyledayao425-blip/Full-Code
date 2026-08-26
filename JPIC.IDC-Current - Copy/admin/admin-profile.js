/* =========================================================
   JPIC.IDC
   ADMIN PROFILE JAVASCRIPT
========================================================= */


document.addEventListener("DOMContentLoaded", () => {

    initializeProfile();

});


/* =========================================================
   INITIALIZE
========================================================= */

function initializeProfile(){

    setupProfileModal();

    setupPasswordButton();

    setupEscapeKey();

}


/* =========================================================
   PROFILE MODAL
========================================================= */

function setupProfileModal(){

    const modal =
        document.getElementById("profileModal");

    const openButton =
        document.getElementById("editProfileBtn");

    const closeButton =
        document.getElementById("closeModalBtn");

    const cancelButton =
        document.getElementById("cancelModalBtn");

    const form =
        document.getElementById("profileForm");


    if(!modal || !openButton) return;


    /* OPEN */

    openButton.addEventListener("click", () => {

        openProfileModal();

    });


    /* CLOSE */

    closeButton.addEventListener("click", () => {

        closeProfileModal();

    });


    cancelButton.addEventListener("click", () => {

        closeProfileModal();

    });


    /* CLICK OUTSIDE */

    modal.addEventListener("click", (event) => {

        if(event.target === modal){

            closeProfileModal();

        }

    });


    /* FORM */

    if(form){

        form.addEventListener("submit", (event) => {

            event.preventDefault();

            saveProfile();

        });

    }

}


/* =========================================================
   OPEN MODAL
========================================================= */

function openProfileModal(){

    const modal =
        document.getElementById("profileModal");

    if(!modal) return;


    modal.classList.add("show");

    document.body.style.overflow = "hidden";


    setTimeout(() => {

        const firstInput =
            document.querySelector(
                "#profileForm input"
            );

        if(firstInput){

            firstInput.focus();

        }

    },200);

}


/* =========================================================
   CLOSE MODAL
========================================================= */

function closeProfileModal(){

    const modal =
        document.getElementById("profileModal");

    if(!modal) return;


    modal.classList.remove("show");

    document.body.style.overflow = "";

}


/* =========================================================
   SAVE PROFILE
========================================================= */

function saveProfile(){

    const name =
        document.getElementById("editFullName").value.trim();

    const email =
        document.getElementById("editEmail").value.trim();


    if(name === ""){

        alert("Please enter your full name.");

        return;

    }


    if(email === ""){

        alert("Please enter your email address.");

        return;

    }


    /*
        TEMPORARY FRONT-END UPDATE

        Later this can be replaced with:

        fetch()
        PHP
        MySQL
        API
    */


    const profileName =
        document.querySelector(
            ".name-line h2"
        );

    const profileEmail =
        document.querySelector(
            ".profile-email span"
        );


    if(profileName){

        profileName.textContent = name;

    }


    if(profileEmail){

        profileEmail.textContent = email;

    }


    closeProfileModal();


    showSaveMessage();

}


/* =========================================================
   SAVE MESSAGE
========================================================= */

function showSaveMessage(){

    const message =
        document.createElement("div");


    message.className =
        "profile-save-message";


    message.innerHTML = `

        <i class="fa-solid fa-circle-check"></i>

        <span>Profile updated successfully.</span>

    `;


    document.body.appendChild(message);


    setTimeout(() => {

        message.classList.add("show");

    },10);


    setTimeout(() => {

        message.classList.remove("show");

    },2500);


    setTimeout(() => {

        message.remove();

    },2900);

}


/* =========================================================
   CHANGE PASSWORD
========================================================= */

function setupPasswordButton(){

    const button =
        document.getElementById("changePasswordBtn");


    if(!button) return;


    button.addEventListener("click", () => {

        /*
            Future implementation:

            Open Change Password modal
        */

        alert(
            "Change Password functionality will be connected to the account security system."
        );

    });

}


/* =========================================================
   ESCAPE KEY
========================================================= */

function setupEscapeKey(){

    document.addEventListener("keydown", (event) => {

        if(event.key === "Escape"){

            closeProfileModal();

        }

    });

}


/* =========================================================
   BACK BUTTON
========================================================= */

function goBack(){

    window.history.back();

}