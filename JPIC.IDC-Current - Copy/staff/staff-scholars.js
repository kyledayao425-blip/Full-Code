/*==========================================================
    JPIC.IDC SCHOLARSHIP MANAGEMENT SYSTEM
    STAFF SCHOLARS JAVASCRIPT
    VERSION 5
==========================================================*/

"use strict";


/*==========================================================
    APPLICATION STATE
==========================================================*/

const App = {

    wizard: {

        currentStep: 1,

        totalSteps: 4

    },

    scholar: {

        personal: {},

        familyInfo: {},

        school: {}

    },

    familyMembers: [],

    subjects: [],

    /*
    |----------------------------------------------------------------------
    | PHOTO FILE
    |----------------------------------------------------------------------
    | Stores the actual image File selected by the user.
    */

    photoFile: null,

    editingScholarId: null,

    editingMode: false,

    editingFamilyIndex: -1,

    editingSubjectIndex: -1,

    editingFromReview: false

};


/*==========================================================
    DOM CACHE
==========================================================*/

const UI = {};


/*==========================================================
    APPLICATION START
==========================================================*/

document.addEventListener(

    "DOMContentLoaded",

    initializeApplication

);


/*==========================================================
    INITIALIZE APPLICATION
==========================================================*/

function initializeApplication() {

    cacheDOM();

    initializeScholarInformation();

    initializeDashboard();

    initializeSearch();

    initializeScholarModal();

    initializeWizard();

    initializePhotoUpload();

    initializeAgeCalculator();

    if (typeof initializeFamilyModule === "function") {

        initializeFamilyModule();

    }

    if (typeof initializeSubjectModule === "function") {

        initializeSubjectModule();

    }

    if (typeof initializeReviewModule === "function") {

        initializeReviewModule();

    }

    if (typeof initializeSaveModule === "function") {

        initializeSaveModule();

    }


    /*
    |--------------------------------------------------------------------------
    | LOAD SCHOLARS FROM DATABASE
    |--------------------------------------------------------------------------
    */

    loadScholars();

}


/*==========================================================
    CACHE DOM
==========================================================*/

function cacheDOM() {

    /*------------------------------------
      DASHBOARD
    ------------------------------------*/

    UI.searchInput =
        document.getElementById("searchInput");

    UI.statusFilter =
        document.getElementById("statusFilter");

    UI.scholarTable =
        document.getElementById("scholarTable");


    /*------------------------------------
      SCHOLAR STATISTICS
    ------------------------------------*/

    UI.totalScholars =
        document.getElementById("totalScholars");

    UI.activeScholars =
        document.getElementById("activeScholars");

    UI.pendingScholars =
        document.getElementById("pendingScholars");

    UI.inactiveScholars =
        document.getElementById("inactiveScholars");

    UI.addScholarButton =
        document.getElementById("addScholarBtn");


    /*------------------------------------
      SCHOLAR MODAL
    ------------------------------------*/

    UI.scholarModal =
        document.getElementById("scholarModal");

    UI.closeScholarModal =
        document.getElementById("closeModal");

    UI.scholarForm =
        document.getElementById("scholarForm");


    /*------------------------------------
      WIZARD
    ------------------------------------*/

    UI.pages =
        [...document.querySelectorAll(".wizard-page")];

    UI.steps =
        [...document.querySelectorAll(".wizard-step")];

    UI.stepLines =
        [...document.querySelectorAll(".step-line")];

    UI.previousButton =
        document.getElementById("previousStep");

    UI.nextButton =
        document.getElementById("nextStep");

    UI.saveButton =
        document.getElementById("saveScholar");

    UI.progressBar =
        document.getElementById("wizardProgress");

    UI.progressText =
        document.getElementById("progressPercent");


    /*------------------------------------
      SIDEBAR
    ------------------------------------*/

    UI.photoInput =
        document.getElementById("scholarPhoto");

    UI.photoPreview =
        document.getElementById("photoPreview");

    UI.scholarID =
        document.getElementById("generatedScholarID");

    UI.currentDate =
        document.getElementById("currentDate");


    /*------------------------------------
      FAMILY MODAL
    ------------------------------------*/

    UI.familyModal =
        document.getElementById("familyMemberModal");

    UI.familyForm =
        document.getElementById("familyMemberForm");

    UI.openFamilyButton =
        document.getElementById("openFamilyModal");

    UI.closeFamilyButton =
        document.getElementById("closeFamilyModal");

    UI.cancelFamilyButton =
        document.getElementById("cancelFamilyModal");

    UI.familyTableBody =
        document.getElementById("familyTableBody");


    /*------------------------------------
      SUBJECT MODAL
    ------------------------------------*/

    UI.subjectModal =
        document.getElementById("subjectModal");

    UI.subjectForm =
        document.getElementById("subjectForm");

    UI.openSubjectButton =
        document.getElementById("addSubjectBtn");

    UI.closeSubjectButton =
        document.getElementById("closeSubjectModal");

    UI.cancelSubjectButton =
        document.getElementById("cancelSubjectModal");

    UI.subjectTableBody =
        document.getElementById("subjectTableBody");


    /*------------------------------------
      REVIEW
    ------------------------------------*/

    UI.reviewPersonal =
        document.getElementById("reviewPersonal");

    UI.reviewFamily =
        document.getElementById("reviewFamily");

    UI.reviewFamilyMembers =
        document.getElementById("reviewFamilyMembers");

    UI.reviewSchool =
        document.getElementById("reviewSchool");

    UI.reviewSubjects =
        document.getElementById("reviewSubjects");

    UI.reviewIntervention =
        document.getElementById("reviewIntervention");

    UI.reviewTargetGrade =
        document.getElementById("reviewTargetGrade");

}


/*==========================================================
    HELPER FUNCTIONS
==========================================================*/

function $(id) {

    return document.getElementById(id);

}


function getValue(id) {

    const element = $(id);

    return element
        ? element.value.trim()
        : "";

}


function setText(id, value) {

    const element = $(id);

    if (element) {

        element.textContent = value;

    }

}


function show(element) {

    if (element) {

        element.style.display = "";

    }

}


function hide(element) {

    if (element) {

        element.style.display = "none";

    }

}


function clear(element) {

    if (element) {

        element.innerHTML = "";

    }

}


/*==========================================================
    SCHOLAR INFORMATION
==========================================================*/

function initializeScholarInformation() {

    setText(

        "generatedScholarID",

        generateScholarID()

    );


    setText(

        "currentDate",

        formatCurrentDate()

    );

}


function generateScholarID() {

    return "SD-" +

        String(1).padStart(6, "0");

}


function formatCurrentDate() {

    return new Date()

        .toLocaleDateString(

            "en-PH",

            {

                year: "numeric",

                month: "long",

                day: "numeric"

            }

        );

}


/*==========================================================
    DASHBOARD MODULE
==========================================================*/

function initializeDashboard() {

    animateStatisticCards();

    animateScholarTable();

    initializeTableActions();

}


/*==========================================================
    CARD ANIMATION
==========================================================*/

function animateStatisticCards() {

    const cards = document.querySelectorAll(".card");

    cards.forEach((card, index) => {

        card.style.opacity = "0";

        card.style.transform = "translateY(25px)";

        setTimeout(() => {

            card.style.transition = "all .45s ease";

            card.style.opacity = "1";

            card.style.transform = "translateY(0)";

        }, index * 120);

    });

}


/*==========================================================
    TABLE ANIMATION
==========================================================*/

function animateScholarTable() {

    if (!UI.scholarTable) return;

    const rows =

        UI.scholarTable.querySelectorAll("tbody tr");

    rows.forEach((row, index) => {

        row.style.opacity = "0";

        row.style.transform = "translateY(15px)";

        setTimeout(() => {

            row.style.transition = ".35s ease";

            row.style.opacity = "1";

            row.style.transform = "translateY(0)";

        }, index * 80);

    });

}


/*==========================================================
    SEARCH MODULE
==========================================================*/

function initializeSearch() {

    if (UI.searchInput) {

        UI.searchInput.addEventListener(

            "input",

            filterScholarTable

        );

    }

    if (UI.statusFilter) {

        UI.statusFilter.addEventListener(

            "change",

            filterScholarTable

        );

    }

}


/*==========================================================
    FILTER TABLE
==========================================================*/

function filterScholarTable() {

    if (
        !UI.searchInput ||
        !UI.statusFilter ||
        !UI.scholarTable
    ) {

        return;

    }

    const keyword =

        UI.searchInput.value

        .toLowerCase()

        .trim();

    const selectedStatus =

        UI.statusFilter.value

        .toLowerCase()

        .trim();

    const rows =

        UI.scholarTable.querySelectorAll("tbody tr");

    rows.forEach(row => {

        const rowText =

            row.innerText.toLowerCase();

        const badge =

            row.querySelector(".badge");

        const rowStatus =

            badge

            ? badge.innerText.toLowerCase()

            : "";

        const searchMatch =

            rowText.includes(keyword);

        const statusMatch =

            selectedStatus === ""

            ||

            rowStatus === selectedStatus;

        row.style.display =

            searchMatch && statusMatch

            ? ""

            : "none";

    });

}


/*==========================================================
    TABLE ACTIONS
==========================================================*/

function initializeTableActions() {

    const actionButtons =

        document.querySelectorAll(".action");

    actionButtons.forEach(button => {

        button.addEventListener(

            "click",

            handleTableAction

        );

    });

}


/*==========================================================
    ACTION MENU
==========================================================*/

function handleTableAction(event) {

    const button = event.currentTarget;

    const row = button.closest("tr");

    if (!row) return;

    const scholar = {

        id: row.cells[0].textContent.trim(),

        name: row.cells[1].innerText.trim(),

        school: row.cells[2].textContent.trim(),

        grade: row.cells[3].textContent.trim(),

        status: row.cells[4].innerText.trim(),

        guardian: row.cells[5].textContent.trim(),

        lastUpdate: row.cells[6].textContent.trim()

    };

    console.log("Scholar Selected:", scholar);

}


/*==========================================================
    REFRESH TABLE
==========================================================*/

function refreshScholarTable() {

    filterScholarTable();

    animateScholarTable();

}


/*==========================================================
    SCHOLAR MODAL MODULE
==========================================================*/

function initializeScholarModal() {

    if (UI.addScholarButton) {

        UI.addScholarButton.addEventListener(

            "click",

            openScholarModal

        );

    }

    if (UI.closeScholarModal) {

        UI.closeScholarModal.addEventListener(

            "click",

            closeScholarModal

        );

    }

    if (UI.scholarModal) {

        UI.scholarModal.addEventListener(

            "click",

            function (event) {

                if (event.target === UI.scholarModal) {

                    closeScholarModal();

                }

            }

        );

    }

}


/*==========================================================
    OPEN SCHOLAR MODAL
==========================================================*/

function openScholarModal() {

    resetScholarForm();

    UI.scholarModal.classList.add("active");

    document.body.style.overflow = "hidden";

}


/*==========================================================
    CLOSE SCHOLAR MODAL
==========================================================*/

function closeScholarModal() {

    UI.scholarModal.classList.remove("active");

    document.body.style.overflow = "";

}


/*==========================================================
    RESET SCHOLAR FORM
==========================================================*/

function resetScholarForm() {

    if (UI.scholarForm) {

        UI.scholarForm.reset();

    }

    App.wizard.currentStep = 1;

    App.scholar.personal = {};

    App.scholar.familyInfo = {};

    App.scholar.school = {};

    App.familyMembers = [];

    App.subjects = [];

    App.photoFile = null;

    App.editingScholarId = null;

    App.editingMode = false;

    App.photoFile = null;

    App.editingFamilyIndex = -1;

    App.editingSubjectIndex = -1;

    App.editingFromReview = false;

    if (UI.photoPreview) {

        UI.photoPreview.removeAttribute("src");

    }

    if (UI.photoInput) {

        UI.photoInput.value = "";

    }

    initializeScholarInformation();

    clearFamilyTable();

    clearSubjectTable();

    goToStep(1);

}


/*==========================================================
    WIZARD INITIALIZATION
==========================================================*/

function initializeWizard() {

    if (UI.previousButton) {

        UI.previousButton.addEventListener(

            "click",

            previousStep

        );

    }

    if (UI.nextButton) {

        UI.nextButton.addEventListener(

            "click",

            nextStep

        );

    }

    if (UI.saveButton) {

        UI.saveButton.addEventListener(

            "click",

            function (event) {

                event.preventDefault();

            }

        );

    }

    goToStep(1);

}


/*==========================================================
    GO TO STEP
==========================================================*/

function goToStep(step) {

    App.wizard.currentStep = step;

    UI.pages.forEach((page, index) => {

        page.classList.toggle(

            "active",

            index + 1 === step

        );

    });

    UI.steps.forEach((item, index) => {

        item.classList.remove(

            "active",

            "completed"

        );

        if (index + 1 < step) {

            item.classList.add("completed");

        }

        if (index + 1 === step) {

            item.classList.add("active");

        }

    });

    UI.stepLines.forEach((line, index) => {

        line.classList.toggle(

            "active",

            index + 1 < step

        );

    });

    updateProgress();

    updateWizardButtons();

    if (step === 4) {

        renderReview();

    }

}


/*==========================================================
    PROGRESS BAR
==========================================================*/

function updateProgress() {

    if (!UI.progressBar || !UI.progressText) return;

    const percent =

        (App.wizard.currentStep /

            App.wizard.totalSteps) * 100;

    UI.progressBar.style.width =

        percent + "%";

    UI.progressText.textContent =

        Math.round(percent) + "%";

}


/*==========================================================
    BUTTON STATES
==========================================================*/

function updateWizardButtons() {

    if (
        !UI.previousButton ||
        !UI.nextButton ||
        !UI.saveButton
    ) {

        return;

    }

    UI.previousButton.disabled =
        App.wizard.currentStep === 1;


    if (App.wizard.currentStep === 1) {

        UI.previousButton.style.opacity = ".5";

    } else {

        UI.previousButton.style.opacity = "1";

    }


    if (
        App.wizard.currentStep ===
        App.wizard.totalSteps
    ) {

        hide(UI.nextButton);

        show(UI.saveButton);

        if (App.editingMode) {

            UI.saveButton.innerHTML = `

                <i class="fa-solid fa-pen-to-square"></i>

                Update Scholar

            `;

        } else {

            UI.saveButton.innerHTML = `

                <i class="fa-solid fa-floppy-disk"></i>

                Save Scholar

            `;

        }

    } else {

        show(UI.nextButton);

        hide(UI.saveButton);

    }

}


/*==========================================================
    NEXT STEP
==========================================================*/

function nextStep() {

    const currentStep =
        App.wizard.currentStep;

    if (!validateStep(currentStep)) {

        return;

    }

    if (

        App.editingFromReview &&

        currentStep < App.wizard.totalSteps

    ) {

        App.editingFromReview = false;

        goToStep(4);

        return;

    }

    if (

        currentStep <

        App.wizard.totalSteps

    ) {

        goToStep(

            currentStep + 1

        );

    }

}


/*==========================================================
    PREVIOUS STEP
==========================================================*/

function previousStep() {

    if (App.wizard.currentStep > 1) {

        goToStep(

            App.wizard.currentStep - 1

        );

    }

}


/*==========================================================
    CLEAR FAMILY TABLE
==========================================================*/

function clearFamilyTable() {

    if (!UI.familyTableBody) return;

    UI.familyTableBody.innerHTML = `
        <tr class="empty-row">
            <td colspan="10">
                No family members added yet.
            </td>
        </tr>
    `;

}


/*==========================================================
    CLEAR SUBJECT TABLE
==========================================================*/

function clearSubjectTable() {

    if (!UI.subjectTableBody) return;

    UI.subjectTableBody.innerHTML = `
        <tr class="empty-row">
            <td colspan="4">
                No subjects added yet.
            </td>
        </tr>
    `;

}


/*==========================================================
    PERSONAL INFORMATION MODULE
==========================================================*/

function initializePhotoUpload() {

    if (!UI.photoInput) return;

    UI.photoInput.addEventListener(

        "change",

        previewScholarPhoto

    );

}


/*==========================================================
    PHOTO PREVIEW + FILE STORAGE
==========================================================*/

function previewScholarPhoto(event) {

    const input =
        event.currentTarget;

    const file =
        input.files &&
        input.files.length > 0
            ? input.files[0]
            : null;


    /* -----------------------------------------------------
       NO FILE SELECTED
    ----------------------------------------------------- */

    if (!file) {

        App.photoFile = null;

        if (UI.photoPreview) {

            UI.photoPreview.removeAttribute(
                "src"
            );

            UI.photoPreview.style.display =
                "none";

        }

        return;

    }


    /* -----------------------------------------------------
       VALIDATE IMAGE
    ----------------------------------------------------- */

    if (!file.type.startsWith("image/")) {

        alert(
            "Please select a valid image file."
        );

        input.value = "";

        App.photoFile = null;

        if (UI.photoPreview) {

            UI.photoPreview.removeAttribute(
                "src"
            );

            UI.photoPreview.style.display =
                "none";

        }

        return;

    }


    /* -----------------------------------------------------
       OPTIONAL FILE SIZE VALIDATION
       Maximum: 5 MB
    ----------------------------------------------------- */

    const maxSize =
        5 * 1024 * 1024;

    if (file.size > maxSize) {

        alert(
            "Please select an image smaller than 5 MB."
        );

        input.value = "";

        App.photoFile = null;

        if (UI.photoPreview) {

            UI.photoPreview.removeAttribute(
                "src"
            );

            UI.photoPreview.style.display =
                "none";

        }

        return;

    }


    /* -----------------------------------------------------
       STORE ORIGINAL FILE
    ----------------------------------------------------- */

    App.photoFile =
        file;


    console.log(
        "PHOTO SELECTED:",
        {
            name: file.name,
            type: file.type,
            size: file.size
        }
    );


    /* -----------------------------------------------------
       CREATE LOCAL PREVIEW
    ----------------------------------------------------- */

    const reader =
        new FileReader();


    reader.onload =
        function (event) {

            if (!UI.photoPreview) {

                console.error(
                    "photoPreview element was not found."
                );

                return;

            }


            UI.photoPreview.src =
                event.target.result;


            UI.photoPreview.style.display =
                "block";


            console.log(
                "PHOTO PREVIEW LOADED"
            );

        };


    reader.onerror =
        function () {

            console.error(
                "Unable to preview selected image."
            );

            alert(
                "Unable to preview the selected image."
            );

        };


    reader.readAsDataURL(
        file
    );

}

/*==========================================================
    AGE CALCULATOR
==========================================================*/

function initializeAgeCalculator() {

    const birthDate = $("birthDate");

    const ageField = $("age");

    if (!birthDate || !ageField) return;

    const today = new Date();

    const todayISO =
        today.toISOString().split("T")[0];

    birthDate.max = todayISO;

    birthDate.addEventListener(
        "change",
        calculateAge
    );

    if (birthDate.value) {

        calculateAge();

    }

}


/*==========================================================
    CALCULATE AGE
==========================================================*/

function calculateAge() {

    const birthDate =
        $("birthDate");

    const ageField =
        $("age");

    if (!birthDate || !ageField) return;

    const value =
        birthDate.value;

    if (!value) {

        ageField.value = "";

        return;

    }

    const parts =
        value.split("-");

    if (parts.length !== 3) {

        ageField.value = "";

        return;

    }

    const birthYear =
        Number(parts[0]);

    const birthMonth =
        Number(parts[1]);

    const birthDay =
        Number(parts[2]);

    const today =
        new Date();

    const birthday =
        new Date(
            birthYear,
            birthMonth - 1,
            birthDay
        );

    if (
        isNaN(birthday.getTime()) ||
        birthday > today
    ) {

        ageField.value = "";

        return;

    }

    let age =
        today.getFullYear()
        -
        birthYear;

    const currentMonth =
        today.getMonth() + 1;

    const currentDay =
        today.getDate();

    if (
        currentMonth < birthMonth ||
        (
            currentMonth === birthMonth &&
            currentDay < birthDay
        )
    ) {

        age--;

    }

    if (age < 0) {

        ageField.value = "";

        return;

    }

    ageField.value =
        age.toString();

}


/*==========================================================
    COLLECT PERSONAL INFORMATION
==========================================================*/

function collectPersonalInformation() {

    const birthDate =
        $("birthDate");

    const age =
        $("age");

    App.scholar.personal = {

        scholarID:
            UI.scholarID
                ? UI.scholarID.textContent.trim()
                : "",

        dateRegistered:
            UI.currentDate
                ? UI.currentDate.textContent.trim()
                : "",

        areaCode:
            getValue("areaCode"),

        lrnNumber:
            getValue("lrnNumber"),

        barangayCity:
            getValue("barangayCity"),

        completeAddress:
            getValue("completeAddress"),

        firstName:
            getValue("firstName"),

        middleName:
            getValue("middleName"),

        lastName:
            getValue("lastName"),

        gender:
            getValue("gender"),

        birthDate:
            birthDate
                ? birthDate.value
                : "",

        age:
            age
                ? age.value
                : "",

        /*
        |----------------------------------------------------------------------
        | KEEP PHOTO PATH ONLY
        |----------------------------------------------------------------------
        |
        | The actual new image File is stored in App.photoFile.
        | Do not put the Base64 preview into scholarData.
        |
        */

        photo:
            App.scholar.personal.photo || ""

    };

    console.log(
        "Collected Personal Information:",
        App.scholar.personal
    );

}


/*==========================================================
    VALIDATION ROUTER
==========================================================*/

function validateStep(step) {

    switch (step) {

        case 1:

            return validatePersonalInformation();

        case 2:

            return validateFamilyInformation();

        case 3:

            return validateSchoolInformation();

        default:

            return true;

    }

}


/*==========================================================
    STEP 1 VALIDATION
==========================================================*/

function validatePersonalInformation() {

    const requiredFields = [

        "firstName",

        "lastName",

        "gender",

        "birthDate"

    ];

    for (const id of requiredFields) {

        const field = $(id);

        if (!field) continue;

        if (field.value.trim() === "") {

            field.focus();

            alert(

                "Please complete all required Personal Information."

            );

            return false;

        }

    }

    collectPersonalInformation();

    return true;

}


/*==========================================================
    FAMILY MODULE
==========================================================*/

function initializeFamilyModule() {

    if (UI.openFamilyButton) {

        UI.openFamilyButton.addEventListener(

            "click",

            openFamilyModal

        );

    }

    if (UI.closeFamilyButton) {

        UI.closeFamilyButton.addEventListener(

            "click",

            closeFamilyModal

        );

    }

    if (UI.cancelFamilyButton) {

        UI.cancelFamilyButton.addEventListener(

            "click",

            closeFamilyModal

        );

    }

    if (UI.familyModal) {

        UI.familyModal.addEventListener(

            "click",

            function(event){

                if(event.target===UI.familyModal){

                    closeFamilyModal();

                }

            }

        );

    }

    if (UI.familyForm) {

        UI.familyForm.addEventListener(

            "submit",

            saveFamilyMember

        );

    }

}


/*==========================================================
    OPEN FAMILY MODAL
==========================================================*/

function openFamilyModal(){

    resetFamilyModal();

    UI.familyModal.classList.add("active");

}


/*==========================================================
    CLOSE FAMILY MODAL
==========================================================*/

function closeFamilyModal(){

    UI.familyModal.classList.remove("active");

}


/*==========================================================
    RESET FAMILY MODAL
==========================================================*/

function resetFamilyModal(){

    UI.familyForm.reset();

    App.editingFamilyIndex = -1;

}


/*==========================================================
    COLLECT FAMILY INFORMATION
==========================================================*/

function collectFamilyInformation(){

    App.scholar.familyInfo = {

        fatherName:
            getValue("fatherName"),

        fatherOccupation:
            getValue("fatherOccupation"),

        motherName:
            getValue("motherName"),

        motherOccupation:
            getValue("motherOccupation"),

        guardianName:
            getValue("guardianName"),

        guardianRelation:
            getValue("guardianRelation"),

        guardianContact:
            getValue("guardianContact"),

        guardianOccupation:
            getValue("guardianOccupation"),

        yearsSponsored:
            getValue("yearsSponsored"),

        monthlyIncome:
            document.querySelector(
                'input[name="monthlyIncome"]:checked'
            )?.value || ""

    };

}


/*==========================================================
    STEP 2 VALIDATION
==========================================================*/

function validateFamilyInformation(){

    collectFamilyInformation();

    if(

        App.familyMembers.length===0

    ){

        alert(

            "Please add at least one family member."

        );

        return false;

    }

    return true;

}


/*==========================================================
    SAVE FAMILY MEMBER
==========================================================*/

function saveFamilyMember(event){

    event.preventDefault();

    const member = {

        name: getValue("memberName"),

        relationship: getValue("memberRelation"),

        age: getValue("memberAge"),

        civilStatus: getValue("memberCivilStatus"),

        gender: getValue("memberGender"),

        education: getValue("memberEducation"),

        occupation: getValue("memberOccupation"),

        income: getValue("memberIncome"),

        remarks: getValue("memberRemarks")

    };

    if(

        member.name === "" ||

        member.relationship === ""

    ){

        alert(

            "Please complete the required Family Member information."

        );

        return;

    }

    if(

        App.editingFamilyIndex > -1

    ){

        App.familyMembers[

            App.editingFamilyIndex

        ] = member;

    }

    else{

        App.familyMembers.push(

            member

        );

    }

    renderFamilyTable();

    closeFamilyModal();

}


/*==========================================================
    RENDER FAMILY TABLE
==========================================================*/

function renderFamilyTable(){

    clear(

        UI.familyTableBody

    );

    if(

        App.familyMembers.length===0

    ){

        clearFamilyTable();

        return;

    }

    App.familyMembers.forEach(

        (member,index)=>{

            const row=

            document.createElement("tr");

            row.innerHTML=`

                <td>${escapeHTML(member.name)}</td>

                <td>${escapeHTML(member.relationship)}</td>

                <td>${escapeHTML(member.age)}</td>

                <td>${escapeHTML(member.civilStatus)}</td>

                <td>${escapeHTML(member.gender)}</td>

                <td>${escapeHTML(member.education)}</td>

                <td>${escapeHTML(member.occupation)}</td>

                <td>${escapeHTML(member.income)}</td>

                <td>${escapeHTML(member.remarks)}</td>

                <td>

                    <button

                        type="button"

                        class="action edit-family"

                        data-index="${index}">

                        <i class="fas fa-pen"></i>

                    </button>

                    <button

                        type="button"

                        class="action delete-family"

                        data-index="${index}">

                        <i class="fas fa-trash"></i>

                    </button>

                </td>

            `;

            UI.familyTableBody.appendChild(

                row

            );

        }

    );

    initializeFamilyTableButtons();

}


/*==========================================================
    FAMILY TABLE BUTTONS
==========================================================*/

function initializeFamilyTableButtons(){

    document

    .querySelectorAll(

        ".edit-family"

    )

    .forEach(button=>{

        button.addEventListener(

            "click",

            editFamilyMember

        );

    });

    document

    .querySelectorAll(

        ".delete-family"

    )

    .forEach(button=>{

        button.addEventListener(

            "click",

            deleteFamilyMember

        );

    });

}


/*==========================================================
    EDIT FAMILY MEMBER
==========================================================*/

function editFamilyMember(event){

    const index=

    Number(

        event.currentTarget.dataset.index

    );

    const member=

    App.familyMembers[index];

    if(!member) return;

    $("memberName").value=

        member.name;

    $("memberRelation").value=

        member.relationship;

    $("memberAge").value=

        member.age;

    $("memberCivilStatus").value=

        member.civilStatus;

    $("memberGender").value=

        member.gender;

    $("memberEducation").value=

        member.education;

    $("memberOccupation").value=

        member.occupation;

    $("memberIncome").value=

        member.income;

    $("memberRemarks").value=

        member.remarks;

    App.editingFamilyIndex=index;

    UI.familyModal.classList.add(

        "active"

    );

}


/*==========================================================
    DELETE FAMILY MEMBER
==========================================================*/

function deleteFamilyMember(event){

    const index=

    Number(

        event.currentTarget.dataset.index

    );

    if(

        !confirm(

            "Delete this family member?"

        )

    ){

        return;

    }

    App.familyMembers.splice(

        index,

        1

    );

    renderFamilyTable();

}


/*==========================================================
    RENDER FAMILY REVIEW
==========================================================*/

function renderFamilyReview() {

    if (!UI.reviewFamily) return;

    const family = App.scholar.familyInfo;

    UI.reviewFamily.innerHTML = `
        <div><strong>Father</strong><span>${escapeHTML(family.fatherName || "-")}</span></div>
        <div><strong>Father Occupation</strong><span>${escapeHTML(family.fatherOccupation || "-")}</span></div>

        <div><strong>Mother</strong><span>${escapeHTML(family.motherName || "-")}</span></div>
        <div><strong>Mother Occupation</strong><span>${escapeHTML(family.motherOccupation || "-")}</span></div>

        <div><strong>Guardian</strong><span>${escapeHTML(family.guardianName || "-")}</span></div>
        <div><strong>Relationship</strong><span>${escapeHTML(family.guardianRelation || "-")}</span></div>

        <div><strong>Guardian Contact</strong><span>${escapeHTML(family.guardianContact || "-")}</span></div>
        <div><strong>Guardian Occupation</strong><span>${escapeHTML(family.guardianOccupation || "-")}</span></div>

        <div><strong>Years Sponsored</strong><span>${escapeHTML(family.yearsSponsored || "-")}</span></div>
        <div><strong>Monthly Income</strong><span>${escapeHTML(family.monthlyIncome || "-")}</span></div>
    `;

}


/*==========================================================
    RENDER FAMILY MEMBERS REVIEW
==========================================================*/

function renderFamilyMembersReview() {

    if (!UI.reviewFamilyMembers) return;

    clear(UI.reviewFamilyMembers);

    if (App.familyMembers.length === 0) {

        UI.reviewFamilyMembers.innerHTML = `
            <tr>
                <td colspan="5">
                    No family members added.
                </td>
            </tr>
        `;

        return;

    }

    App.familyMembers.forEach(member => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${escapeHTML(member.name)}</td>
            <td>${escapeHTML(member.relationship)}</td>
            <td>${escapeHTML(member.age)}</td>
            <td>${escapeHTML(member.gender)}</td>
            <td>${escapeHTML(member.occupation)}</td>
        `;

        UI.reviewFamilyMembers.appendChild(row);

    });

}


/*==========================================================
    UPDATE FAMILY MODULE
==========================================================*/

function updateFamilyModule() {

    collectFamilyInformation();

    renderFamilyReview();

    renderFamilyMembersReview();

}


/*==========================================================
    FAMILY STEP COMPLETE
==========================================================*/

function completeFamilyStep() {

    updateFamilyModule();

    return true;

}


/*==========================================================
    SCHOOL MODULE
==========================================================*/

function initializeSubjectModule() {

    if (UI.openSubjectButton) {

        UI.openSubjectButton.addEventListener(

            "click",

            openSubjectModal

        );

    }

    if (UI.closeSubjectButton) {

        UI.closeSubjectButton.addEventListener(

            "click",

            closeSubjectModal

        );

    }

    if (UI.cancelSubjectButton) {

        UI.cancelSubjectButton.addEventListener(

            "click",

            closeSubjectModal

        );

    }

    if (UI.subjectModal) {

        UI.subjectModal.addEventListener(

            "click",

            function(event){

                if(event.target===UI.subjectModal){

                    closeSubjectModal();

                }

            }

        );

    }

    if (UI.subjectForm) {

        UI.subjectForm.addEventListener(

            "submit",

            saveSubject

        );

    }

}


/*==========================================================
    OPEN SUBJECT MODAL
==========================================================*/

function openSubjectModal(){

    resetSubjectModal();

    UI.subjectModal.classList.add("active");

}


/*==========================================================
    CLOSE SUBJECT MODAL
==========================================================*/

function closeSubjectModal(){

    UI.subjectModal.classList.remove("active");

}


/*==========================================================
    RESET SUBJECT MODAL
==========================================================*/

function resetSubjectModal(){

    UI.subjectForm.reset();

    App.editingSubjectIndex = -1;

}


/*==========================================================
    COLLECT SCHOOL INFORMATION
==========================================================*/

function collectSchoolInformation(){

    const selectedProblem =

        document.querySelector(

            'input[name="studyProblem"]:checked'

        );

    const interventions =

        [];

    document

        .querySelectorAll(

            '.checkbox-grid input[type="checkbox"]:checked'

        )

        .forEach(item=>{

            interventions.push(

                item.value

            );

        });

    const targetGrade =

        document.querySelector(

            'input[name="targetGrade"]:checked'

        );

    App.scholar.school = {

        schoolName:

            getValue("schoolName"),

        schoolLevel:

            getValue("schoolLevel"),

        gradeYear:

            getValue("gradeYear"),

        schoolID:

            getValue("schoolID"),

        averageGrade:

            getValue("averageGrade"),

        academicStatus:

            getValue("academicStatus"),

        studyProblem:

            selectedProblem

                ? selectedProblem.value

                : "",

        studyReason:

            getValue("studyReason"),

        preschoolName:

            getValue("preschoolName"),

        interventions:

            interventions,

        targetGrade:

            targetGrade

                ? (

                    targetGrade.value ||

                    targetGrade.parentElement.textContent.trim()

                )

                : ""

    };

}


/*==========================================================
    STEP 3 VALIDATION
==========================================================*/

function validateSchoolInformation(){

    collectSchoolInformation();

    if(

        App.subjects.length===0

    ){

        alert(

            "Please add at least one subject."

        );

        return false;

    }

    return true;

}


/*==========================================================
    SAVE SUBJECT
==========================================================*/

function saveSubject(event){

    event.preventDefault();

    const subject={

        name:

            getValue("subjectName"),

        difficulty:

            getValue("subjectDifficulty"),

        remarks:

            getValue("subjectRemarks")

    };

    if(subject.name===""){

        alert(

            "Please enter the subject name."

        );

        return;

    }

    if(App.editingSubjectIndex>-1){

        App.subjects[

            App.editingSubjectIndex

        ]=subject;

    }

    else{

        App.subjects.push(subject);

    }

    renderSubjectTable();

    closeSubjectModal();

}


/*==========================================================
    SUBJECT TABLE
==========================================================*/

function renderSubjectTable(){

    clear(UI.subjectTableBody);

    if(App.subjects.length===0){

        clearSubjectTable();

        return;

    }

    App.subjects.forEach(

        (subject,index)=>{

            const row=document.createElement("tr");

            row.innerHTML=`

                <td>${escapeHTML(subject.name)}</td>

                <td>${escapeHTML(subject.difficulty)}</td>

                <td>${escapeHTML(subject.remarks)}</td>

                <td>

                    <button
                        type="button"
                        class="action edit-subject"
                        data-index="${index}">

                        <i class="fas fa-pen"></i>

                    </button>

                    <button
                        type="button"
                        class="action delete-subject"
                        data-index="${index}">

                        <i class="fas fa-trash"></i>

                    </button>

                </td>

            `;

            UI.subjectTableBody.appendChild(row);

        }

    );

    initializeSubjectButtons();

}


/*==========================================================
    SUBJECT BUTTONS
==========================================================*/

function initializeSubjectButtons(){

    document

    .querySelectorAll(".edit-subject")

    .forEach(button=>{

        button.addEventListener(

            "click",

            editSubject

        );

    });

    document

    .querySelectorAll(".delete-subject")

    .forEach(button=>{

        button.addEventListener(

            "click",

            deleteSubject

        );

    });

}


/*==========================================================
    EDIT SUBJECT
==========================================================*/

function editSubject(event){

    const index=

    Number(

        event.currentTarget.dataset.index

    );

    const subject=

    App.subjects[index];

    if(!subject) return;

    $("subjectName").value=

        subject.name;

    $("subjectDifficulty").value=

        subject.difficulty;

    $("subjectRemarks").value=

        subject.remarks;

    App.editingSubjectIndex=index;

    UI.subjectModal.classList.add(

        "active"

    );

}


/*==========================================================
    DELETE SUBJECT
==========================================================*/

function deleteSubject(event){

    const index=

    Number(

        event.currentTarget.dataset.index

    );

    if(

        !confirm(

            "Delete this subject?"

        )

    ){

        return;

    }

    App.subjects.splice(

        index,

        1

    );

    renderSubjectTable();

}


/*==========================================================
    SCHOOL REVIEW
==========================================================*/

function renderSchoolReview(){

    if(!UI.reviewSchool) return;

    const school=

    App.scholar.school;

    UI.reviewSchool.innerHTML=`

        <div>

            <strong>School</strong>

            <span>${escapeHTML(school.schoolName||"-")}</span>

        </div>

        <div>

            <strong>Level</strong>

            <span>${escapeHTML(school.schoolLevel||"-")}</span>

        </div>

        <div>

            <strong>Grade</strong>

            <span>${escapeHTML(school.gradeYear||"-")}</span>

        </div>

        <div>

            <strong>Average</strong>

            <span>${escapeHTML(school.averageGrade||"-")}</span>

        </div>

        <div>

            <strong>Status</strong>

            <span>${escapeHTML(school.academicStatus||"-")}</span>

        </div>

        <div>

            <strong>Study Problem</strong>

            <span>${escapeHTML(school.studyProblem||"-")}</span>

        </div>

        <div>

            <strong>Reason</strong>

            <span>${escapeHTML(school.studyReason||"-")}</span>

        </div>

        <div>

            <strong>Preschool</strong>

            <span>${escapeHTML(school.preschoolName||"-")}</span>

        </div>

    `;

}


/*==========================================================
    SUBJECT REVIEW
==========================================================*/

function renderSubjectReview(){

    if (!UI.reviewSubjects) return;

    clear(UI.reviewSubjects);

    if(App.subjects.length===0){

        UI.reviewSubjects.innerHTML=`

            <tr>

                <td colspan="3">

                    No subjects added.

                </td>

            </tr>

        `;

        return;

    }

    App.subjects.forEach(subject=>{

        const row=document.createElement("tr");

        row.innerHTML=`

            <td>${escapeHTML(subject.name)}</td>

            <td>${escapeHTML(subject.difficulty)}</td>

            <td>${escapeHTML(subject.remarks)}</td>

        `;

        UI.reviewSubjects.appendChild(row);

    });

}


/*==========================================================
    INTERVENTION REVIEW
==========================================================*/

function renderInterventionReview(){

    if (!UI.reviewIntervention) return;

    UI.reviewIntervention.innerHTML=

        App.scholar.school.interventions.length

        ?

        escapeHTML(
            App.scholar.school.interventions.join(", ")
        )

        :

        "-";

}


/*==========================================================
    TARGET GRADE REVIEW
==========================================================*/

function renderTargetGradeReview(){

    if (!UI.reviewTargetGrade) return;

    UI.reviewTargetGrade.textContent=

        App.scholar.school.targetGrade||"-";

}


/*==========================================================
    REVIEW MODULE
==========================================================*/

function initializeReviewModule() {

    initializeReviewEditButtons();

}


/*==========================================================
    RENDER COMPLETE REVIEW
==========================================================*/

function renderReview() {

    renderPersonalReview();

    renderFamilyReview();

    renderFamilyMembersReview();

    renderSchoolReview();

    renderSubjectReview();

    renderInterventionReview();

    renderTargetGradeReview();

}


/*==========================================================
    PERSONAL REVIEW
==========================================================*/

function renderPersonalReview() {

    if (!UI.reviewPersonal) return;

    const personal = App.scholar.personal;

    UI.reviewPersonal.innerHTML = `

        <div>

            <strong>Scholar ID</strong>

            <span>${escapeHTML(personal.scholarID || "-")}</span>

        </div>

        <div>

            <strong>Date Registered</strong>

            <span>${escapeHTML(personal.dateRegistered || "-")}</span>

        </div>

        <div>

            <strong>First Name</strong>

            <span>${escapeHTML(personal.firstName || "-")}</span>

        </div>

        <div>

            <strong>Middle Name</strong>

            <span>${escapeHTML(personal.middleName || "-")}</span>

        </div>

        <div>

            <strong>Last Name</strong>

            <span>${escapeHTML(personal.lastName || "-")}</span>

        </div>

        <div>

            <strong>Gender</strong>

            <span>${escapeHTML(personal.gender || "-")}</span>

        </div>

        <div>

            <strong>Birth Date</strong>

            <span>${escapeHTML(personal.birthDate || "-")}</span>

        </div>

        <div>

            <strong>Age</strong>

            <span>${escapeHTML(personal.age || "-")}</span>

        </div>

        <div>

            <strong>Area Code</strong>

            <span>${escapeHTML(personal.areaCode || "-")}</span>

        </div>

        <div>

            <strong>LRN Number</strong>

            <span>${escapeHTML(personal.lrnNumber || "-")}</span>

        </div>

        <div>

            <strong>Barangay / City</strong>

            <span>${escapeHTML(personal.barangayCity || "-")}</span>

        </div>

        <div>

            <strong>Complete Address</strong>

            <span>${escapeHTML(personal.completeAddress || "-")}</span>

        </div>

    `;

}


/*==========================================================
    REFRESH REVIEW
==========================================================*/

function refreshReview() {

    renderReview();

}


/*==========================================================
    REVIEW BEFORE SAVE
==========================================================*/

function prepareFinalReview() {

    collectPersonalInformation();

    collectFamilyInformation();

    collectSchoolInformation();

    refreshReview();

}


/*==========================================================
    GO TO REVIEW STEP
==========================================================*/

function openReviewStep() {

    prepareFinalReview();

    goToStep(4);

}


/*==========================================================
    REVIEW EDIT BUTTONS
==========================================================*/

function initializeReviewEditButtons() {

    const editButtons = document.querySelectorAll(
        ".review-edit-btn"
    );

    editButtons.forEach(button => {

        button.addEventListener(
            "click",
            handleReviewEdit
        );

    });

}


/*==========================================================
    HANDLE REVIEW EDIT
==========================================================*/

function handleReviewEdit(event) {

    const button = event.currentTarget;

    const step = Number(
        button.dataset.editStep
    );

    if (!step) return;

    App.editingFromReview = true;

    goToStep(step);

}


/*==========================================================
    SAVE SCHOLAR
==========================================================*/

function initializeSaveModule() {

    if (!UI.saveButton) return;

    UI.saveButton.addEventListener(

        "click",

        saveScholar

    );

}


/*==========================================================
    SAVE / UPDATE SCHOLAR
==========================================================*/

async function saveScholar(event) {

    event.preventDefault();

    prepareFinalReview();

    const editingID =
        App.editingScholarId ||
        null;

    const isEditing =
        editingID !== null &&
        Number(editingID) > 0;

    console.log(
        "Scholar Mode:",
        isEditing
            ? "UPDATE"
            : "CREATE"
    );

    console.log(
        "Editing Database ID:",
        editingID
    );

    const scholarRecord = {

        personal:
            App.scholar.personal,

        familyInfo:
            App.scholar.familyInfo,

        familyMembers:
            App.familyMembers,

        school:
            App.scholar.school,

        subjects:
            App.subjects

    };

    if (isEditing) {

        scholarRecord.database_id =
            Number(editingID);

    }

    console.log(
        "========== SCHOLAR DATA =========="
    );

    console.log(
        "Mode:",
        isEditing
            ? "UPDATE"
            : "CREATE"
    );

    console.log(
        "Database ID:",
        scholarRecord.database_id ||
        "New Scholar"
    );

    console.log(
        "Personal:",
        scholarRecord.personal
    );

    console.log(
        "Family Info:",
        scholarRecord.familyInfo
    );

    console.log(
        "Family Members:",
        scholarRecord.familyMembers
    );

    console.log(
        "School:",
        scholarRecord.school
    );

    console.log(
        "Subjects:",
        scholarRecord.subjects
    );

    console.log(
        "Photo File:",
        App.photoFile
    );

    console.log(
        "================================="
    );

    const saveButton =
        UI.saveButton ||
        document.querySelector(
            '[type="submit"]'
        );

    if (saveButton) {

        saveButton.disabled = true;

        saveButton.dataset.originalText =
            saveButton.innerHTML;

        saveButton.innerHTML = `

            <i
                class="fa-solid fa-spinner fa-spin">
            </i>

            ${
                isEditing
                    ? "Updating..."
                    : "Saving..."
            }

        `;

    }


    /*======================================================
        DATABASE ENDPOINT
    ======================================================*/

    const endpoint =
        isEditing

            ? "../php/update-scholar.php"

            : "../php/save-scholar.php";


    console.log(
        "Sending request to:",
        endpoint
    );


    try {

        /*
        |======================================================
            CREATE FORM DATA
        |======================================================
        */

        const formData =
            new FormData();


        /*
        |------------------------------------------------------
        | SCHOLAR DATA
        |------------------------------------------------------
        */

        formData.append(
            "scholarData",
            JSON.stringify(
                scholarRecord
            )
        );


        /*
        |------------------------------------------------------
        | PHOTO
        |------------------------------------------------------
        |
        | Only send a photo when a new image was selected.
        |
        */

        if (
            App.photoFile instanceof File
        ) {

            formData.append(
                "scholarPhoto",
                App.photoFile,
                App.photoFile.name
            );

            console.log(
                "Uploading new scholar photo:",
                App.photoFile.name
            );

        } else {

            console.log(
                "No new scholar photo selected."
            );

        }


        const response =
            await fetch(
                endpoint,
                {
                    method: "POST",
                    body: formData
                }
            );


        if (!response.ok) {

            throw new Error(
                `Server error: ${response.status}`
            );

        }


        const responseText =
            await response.text();


        console.log(
            "RAW PHP RESPONSE:",
            responseText
        );


        let result;

        try {

            result =
                JSON.parse(
                    responseText
                );

        } catch (jsonError) {

            throw new Error(
                "PHP returned invalid JSON.\n\n" +
                responseText
            );

        }


        console.log(
            "PHP RESPONSE:",
            result
        );


        if (!result.success) {

            throw new Error(
                result.message ||
                (
                    isEditing

                        ? "Unable to update scholar."

                        : "Unable to save scholar."
                )
            );

        }


        /*==================================================
            UPDATE EXISTING SCHOLAR
        ==================================================*/

        if (isEditing) {

            console.log(
                "SCHOLAR UPDATED SUCCESSFULLY"
            );


            App.editingScholarId =
                null;

            App.editingMode =
                false;

            App.photoFile =
                null;


            alert(
                "Scholar information updated successfully."
            );


            closeScholarModal();


            if (
                typeof loadScholars ===
                "function"
            ) {

                await loadScholars();

            }


            if (
                typeof reloadScholarMonitoring ===
                "function"
            ) {

                await reloadScholarMonitoring(
                    editingID
                );

            }


            return;

        }


        /*==================================================
            NEW SCHOLAR CREATED
        ==================================================*/

        console.log(
            "SCHOLAR CREATED SUCCESSFULLY"
        );


        console.log(
            "New Scholar ID:",
            result.scholar_id || "Not returned"
        );


        showSuccessMessage(
            result.scholar_id ||
            ""
        );


        App.editingScholarId =
            null;

        App.editingMode =
            false;

        App.photoFile =
            null;


        if (
            typeof loadScholars ===
            "function"
        ) {

            console.log(
                "Reloading scholar table after successful save..."
            );

            await loadScholars();

            console.log(
                "Scholar table refreshed."
            );

        }


        resetApplication();


    } catch (error) {

        console.error(
            "SAVE / UPDATE SCHOLAR ERROR:",
            error
        );


        alert(
            (
                isEditing

                    ? "UPDATE ERROR:\n\n"

                    : "SAVE ERROR:\n\n"
            ) +
            error.message
        );


    } finally {

        if (saveButton) {

            saveButton.disabled =
                false;

            saveButton.innerHTML =
                saveButton.dataset.originalText ||
                (
                    isEditing

                        ? "Update Scholar"

                        : "Save Scholar"
                );

        }

    }

}


/*==========================================================
    RELOAD SCHOLAR MONITORING
==========================================================*/

async function reloadScholarMonitoring(scholarId) {

    try {

        console.log("Reloading scholar:", scholarId);

        const response = await fetch(
            `../php/get-scholar.php?id=${encodeURIComponent(scholarId)}`,
            {
                method: "GET",
                cache: "no-store"
            }
        );

        if (!response.ok) {

            throw new Error(
                `Unable to reload scholar. HTTP ${response.status}`
            );

        }

        const result = await response.json();

        console.log(
            "UPDATED SCHOLAR RESPONSE:",
            result
        );

        if (!result.success) {

            throw new Error(
                result.message ||
                "Unable to load updated scholar."
            );

        }

        let scholar = result.scholar;

        if (
            !scholar &&
            Array.isArray(result.scholars)
        ) {

            scholar = result.scholars.find(
                item =>
                    Number(item.id) ===
                    Number(scholarId)
            );

        }

        if (!scholar) {

            throw new Error(
                "Updated scholar was not found."
            );

        }

        if (
            typeof populateScholarMonitoring ===
            "function"
        ) {

            populateScholarMonitoring(scholar);

        }

        const monitoringModal =
            document.getElementById(
                "scholarMonitorModal"
            );

        if (monitoringModal) {

            monitoringModal.classList.add("show");

        }

        document.body.classList.add(
            "modal-open"
        );

        console.log(
            "Monitoring refreshed successfully."
        );

    } catch (error) {

        console.error(
            "RELOAD MONITORING ERROR:",
            error
        );

        alert(
            "Scholar was updated, but the monitoring view could not be refreshed automatically.\n\n" +
            error.message
        );

    }

}


/*==========================================================
    SUCCESS MESSAGE
==========================================================*/

function showSuccessMessage(scholarID = "") {

    let message =
        "Scholar information has been saved successfully.";

    if (scholarID) {

        message +=
            "\n\nScholar ID: " +
            scholarID;

    }

    alert(message);

}


/*==========================================================
    EXPORT DATA
==========================================================*/

function getScholarData() {

    return {

        personal:
            App.scholar.personal,

        familyInfo:
            App.scholar.familyInfo,

        familyMembers:
            App.familyMembers,

        school:
            App.scholar.school,

        subjects:
            App.subjects

    };

}


/*==========================================================
    DEBUG
==========================================================*/

function debugApplication() {

    console.log(

        "===== JPIC.IDC SCHOLAR DATA ====="

    );

    console.log(

        getScholarData()

    );

}


/*==========================================================
    RESET APPLICATION
==========================================================*/

function resetApplication() {

    if (UI.scholarForm) {

        UI.scholarForm.reset();

    }

    App.scholar.personal = {};

    App.scholar.familyInfo = {};

    App.scholar.school = {};

    App.familyMembers = [];

    App.subjects = [];

    App.photoFile = null;

    App.editingScholarId = null;

    App.editingMode = false;

    App.editingFamilyIndex = -1;

    App.editingSubjectIndex = -1;

    App.editingFromReview = false;

    initializeScholarInformation();

    clearFamilyTable();

    clearSubjectTable();

    if (UI.photoPreview) {

        UI.photoPreview.removeAttribute("src");

    }

    if (UI.photoInput) {

        UI.photoInput.value = "";

    }

    goToStep(1);

    closeScholarModal();

}


/*==========================================================
    UPDATE SCHOLAR STATISTICS
==========================================================*/

function updateScholarStatistics(scholars) {

    console.log(
        "Updating scholar statistics...",
        scholars
    );

    const total = scholars.length;

    const active = scholars.filter(scholar => {

        const status = String(
            scholar.status || ""
        )
        .toLowerCase()
        .trim();

        return status === "active";

    }).length;

    const pending = scholars.filter(scholar => {

        const status = String(
            scholar.status || ""
        )
        .toLowerCase()
        .trim();

        return (
            status === "pending" ||
            status === "pending review" ||
            status === "for review"
        );

    }).length;

    const inactive = scholars.filter(scholar => {

        const status = String(
            scholar.status || ""
        )
        .toLowerCase()
        .trim();

        return (
            status === "inactive" ||
            status === "on hold"
        );

    }).length;

    const totalElement =
        document.getElementById("totalScholars");

    const activeElement =
        document.getElementById("activeScholars");

    const pendingElement =
        document.getElementById("pendingScholars");

    const inactiveElement =
        document.getElementById("inactiveScholars");

    if (totalElement) {

        totalElement.textContent = total;

    }

    if (activeElement) {

        activeElement.textContent = active;

    }

    if (pendingElement) {

        pendingElement.textContent = pending;

    }

    if (inactiveElement) {

        inactiveElement.textContent = inactive;

    }

    console.log(
        "Scholar Statistics:",
        {
            total,
            active,
            pending,
            inactive
        }
    );

}


/*==========================================================
    LOAD SCHOLARS FROM DATABASE
==========================================================*/

async function loadScholars() {

    console.log(
        "================================="
    );

    console.log(
        "LOAD SCHOLARS STARTED"
    );

    console.log(
        "================================="
    );

    const tableBody =
        document.getElementById(
            "scholarTableBody"
        );

    if (!tableBody) {

        console.error(
            "ERROR: scholarTableBody was not found."
        );

        return;

    }

    tableBody.innerHTML = `
        <tr>
            <td
                colspan="6"
                style="text-align:center;"
            >
                Loading scholars...
            </td>
        </tr>
    `;

    try {

        const apiURL =
            "../php/get-scholar.php";

        console.log(
            "Fetching:",
            apiURL
        );

        const response =
            await fetch(
                apiURL,
                {
                    method: "GET",
                    cache: "no-store"
                }
            );

        console.log(
            "HTTP Status:",
            response.status
        );

        if (!response.ok) {

            throw new Error(
                "PHP returned HTTP " +
                response.status
            );

        }

        const result =
            await response.json();

        console.log(
            "DATABASE RESPONSE:",
            result
        );

        if (
            !result.success ||
            !Array.isArray(result.scholars)
        ) {

            throw new Error(
                result.message ||
                "Invalid response from get-scholar.php"
            );

        }

        const scholars =
            result.scholars;

        console.log(
            "TOTAL SCHOLARS RECEIVED:",
            scholars.length
        );

        updateScholarStatistics(
            scholars
        );

        if (
            scholars.length === 0
        ) {

            tableBody.innerHTML = `
                <tr>
                    <td
                        colspan="6"
                        style="
                            text-align:center;
                            padding:30px;
                        "
                    >
                        No scholars found.
                    </td>
                </tr>
            `;

            return;

        }

        tableBody.innerHTML = "";

        scholars.forEach(
            scholar => {

                const row =
                    document.createElement(
                        "tr"
                    );

                const fullName = [

                    scholar.first_name,

                    scholar.middle_name,

                    scholar.last_name

                ]
                .filter(Boolean)
                .join(" ");

                const school =
                    scholar.school_name ||
                    "—";

                const grade =
                    scholar.grade_year ||
                    "—";

                let registeredDate =
                    "—";

                if (
                    scholar.date_registered
                ) {

                    const date =
                        new Date(
                            scholar.date_registered
                        );

                    if (
                        !isNaN(
                            date.getTime()
                        )
                    ) {

                        registeredDate =
                            date.toLocaleDateString(
                                "en-US",
                                {
                                    month: "numeric",
                                    day: "numeric",
                                    year: "2-digit"
                                }
                            );

                    }

                }

            

                row.innerHTML = `

                    <td>
                        ${escapeHTML(
                            scholar.scholar_id
                        )}
                    </td>

                    <td>

                        <div class="student">

                            <div class="avatar">

                                ${
                                    scholar.photo

                                        ? `
                                            <img
                                                src="${escapeHTML(
                                                    scholar.photo
                                                )}"
                                                alt="${escapeHTML(
                                                    fullName
                                                )}"
                                                class="scholar-table-photo"
                                                onerror="
                                                    this.style.display='none';
                                                    this.nextElementSibling.style.display='flex';
                                                "
                                            >

                                            <span
                                                class="scholar-table-initials"
                                                style="display:none;"
                                            >
                                                ${getInitials(fullName)}
                                            </span>
                                        `

                                        : `
                                            <span class="scholar-table-initials">
                                                ${getInitials(fullName)}
                                            </span>
                                        `
                                }

                            </div>

                            <span>
                                ${escapeHTML(
                                    fullName
                                )}
                            </span>

                        </div>

                    </td>

                    <td>
                        ${escapeHTML(
                            school
                        )}
                    </td>

                    <td>
                        ${escapeHTML(
                            grade
                        )}
                    </td>


                    <td>
                        ${registeredDate}
                    </td>

                    <td>

                        <button
                            class="monitor-btn"
                            type="button"
                            data-id="${escapeHTML(
                                scholar.id
                            )}"
                            title="Monitor Scholar"
                            onclick="openScholarMonitoring(${Number(scholar.id)})"
                        >

                            <i class="fas fa-ellipsis-v"></i>

                        </button>

                    </td>

                `;

                tableBody.appendChild(
                    row
                );

            }
        );

        initializeTableActions();

        updateScholarStatistics(
            scholars
        );

        console.log(
            "SCHOLAR TABLE LOADED SUCCESSFULLY"
        );

    } catch (error) {

        console.error(
            "LOAD SCHOLARS ERROR:",
            error
        );

        updateScholarStatistics([]);

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    style="
                        text-align:center;
                        color:#c62828;
                        padding:30px;
                    "
                >

                    Unable to load scholars.

                    <br>

                    <small>
                        ${escapeHTML(
                            error.message
                        )}
                    </small>

                </td>

            </tr>

        `;

    }

}


/*==========================================================
    INITIALS
==========================================================*/

function getInitials(name) {

    if (!name) {

        return "S";

    }

    return name

        .split(" ")

        .filter(Boolean)

        .slice(0, 2)

        .map(
            word =>
                word
                    .charAt(0)
                    .toUpperCase()
        )

        .join("");

}


/*==========================================================
    HTML ESCAPE
==========================================================*/

function escapeHTML(value) {

    if (
        value === null ||
        value === undefined
    ) {

        return "";

    }

    return String(value)

        .replace(
            /&/g,
            "&amp;"
        )

        .replace(
            /</g,
            "&lt;"
        )

        .replace(
            />/g,
            "&gt;"
        )

        .replace(
            /"/g,
            "&quot;"
        )

        .replace(
            /'/g,
            "&#039;"
        );

}


/* =========================================================
   SCHOLAR MONITORING
========================================================= */

let selectedScholar = null;


/* =========================================================
   OPEN MONITORING
========================================================= */

async function openScholarMonitoring(scholarId) {

    try {

        const response = await fetch(
            `../php/get-scholar.php?id=${encodeURIComponent(scholarId)}`
        );

        if (!response.ok) {

            throw new Error(
                "Unable to retrieve scholar."
            );

        }

        const result = await response.json();

        if (!result.success) {

            throw new Error(
                result.message ||
                "Scholar could not be found."
            );

        }

        let scholar = result.scholar;

        if (!scholar && Array.isArray(result.scholars)) {

            scholar = result.scholars.find(
                item => Number(item.id) === Number(scholarId)
            );

        }

        if (!scholar) {

            throw new Error(
                "Scholar information was not found."
            );

        }

        selectedScholar = scholar;

        populateScholarMonitoring(scholar);

        const modal = document.getElementById(
            "scholarMonitorModal"
        );

        if (modal) {

            modal.classList.add("show");

        }

        document.body.classList.add("modal-open");

    } catch (error) {

        console.error("Monitoring error:", error);

        alert(
            "Unable to load scholar information.\n\n" +
            error.message
        );

    }

}


/* =========================================================
   POPULATE MONITORING
========================================================= */

function populateScholarMonitoring(scholar) {

    /* -----------------------------------------------------
       BASIC SCHOLAR INFORMATION
    ----------------------------------------------------- */

    const firstName =
        scholar.first_name || "";

    const middleName =
        scholar.middle_name || "";

    const lastName =
        scholar.last_name || "";

    const fullName =
        `${firstName} ${middleName} ${lastName}`
            .replace(/\s+/g, " ")
            .trim();


    /* -----------------------------------------------------
       HEADER
    ----------------------------------------------------- */

    setText(
        "monitorScholarName",
        fullName || "Scholar Monitoring"
    );

    setText(
        "monitorScholarId",
        scholar.scholar_id || "—"
    );


    /* -----------------------------------------------------
       AVATAR
    ----------------------------------------------------- */

    const avatar =
        document.getElementById(
            "monitorAvatar"
        );

    if (avatar) {

        /*
        |-----------------------------------------------------
        | SHOW SCHOLAR PHOTO WHEN AVAILABLE
        |-----------------------------------------------------
        */

        if (scholar.photo) {

            avatar.innerHTML = `

                <img
                    src="${escapeHTML(
                        scholar.photo
                    )}"
                    alt="${escapeHTML(
                        fullName
                    )}"
                    class="scholar-monitor-photo"
                    onerror="
                        this.style.display='none';
                        this.nextElementSibling.style.display='flex';
                    "
                >

                <span
                    style="display:none;"
                >
                    ${
                        escapeHTML(
                            firstName
                                ? firstName
                                    .charAt(0)
                                    .toUpperCase()
                                : "S"
                        )
                    }
                </span>

            `;

        } else {

            const initial =
                firstName
                    ? firstName
                        .charAt(0)
                        .toUpperCase()
                    : "S";

            avatar.innerHTML =
                `<span>${escapeHTML(initial)}</span>`;

        }

    }


    /* -----------------------------------------------------
       STATUS
    ----------------------------------------------------- */

    const status =
        scholar.status || "Active";

    const statusElement =
        document.getElementById(
            "monitorStatus"
        );

    if (statusElement) {

        statusElement.textContent =
            status;

        statusElement.className =
            "monitor-status " +
            status
                .toLowerCase()
                .replace(/\s+/g, "-");

    }


    /* -----------------------------------------------------
       LAST UPDATE
    ----------------------------------------------------- */

    setText(
        "monitorLastUpdate",
        formatDate(
            scholar.date_registered
        )
    );


    /* -----------------------------------------------------
       PERSONAL INFORMATION
    ----------------------------------------------------- */

    setText(
        "monitorFullName",
        fullName || "—"
    );

    setText(
        "monitorGender",
        scholar.gender || "—"
    );

    setText(
        "monitorBirthDate",
        formatDate(
            scholar.birth_date
        )
    );

    setText(
        "monitorAge",
        scholar.age || "—"
    );


    /* -----------------------------------------------------
       LOCATION INFORMATION
    ----------------------------------------------------- */

    setText(
        "monitorAreaCode",
        scholar.area_code || "—"
    );

    setText(
        "monitorLRN",
        scholar.lrn_number || "—"
    );

    setText(
        "monitorBarangayCity",
        scholar.barangay_city || "—"
    );

    setText(
        "monitorCompleteAddress",
        scholar.complete_address || "—"
    );


    /* -----------------------------------------------------
       SCHOOL INFORMATION
    ----------------------------------------------------- */

    setText(
        "monitorSchool",
        scholar.school_name || "—"
    );

    setText(
        "monitorGrade",
        scholar.grade_year || "—"
    );

    setText(
        "monitorSchoolYear",
        scholar.grade_year || "—"
    );

    setText(
        "monitorTargetGrade",
        scholar.target_grade || "—"
    );


    /* -----------------------------------------------------
       GUARDIAN
    ----------------------------------------------------- */

    setText(
        "monitorGuardian",
        scholar.guardian_name || "—"
    );

    setText(
        "monitorRelationship",
        scholar.guardian_relation || "—"
    );


    /* -----------------------------------------------------
       INTERVENTIONS
    ----------------------------------------------------- */

    const interventions =
        Array.isArray(
            scholar.interventions
        )
            ? scholar.interventions
            : [];

    if (
        interventions.length > 0
    ) {

        const latestIntervention =
            interventions[0];

        setText(
            "monitorIntervention",
            latestIntervention.intervention ||
            "No intervention details."
        );

    } else {

        setText(
            "monitorIntervention",
            "No intervention recorded."
        );

    }


    /* -----------------------------------------------------
       FAMILY MEMBERS
    ----------------------------------------------------- */

    const familyContainer =
        document.getElementById(
            "monitorFamilyMembers"
        );

    if (familyContainer) {

        let familyMembers =
            scholar.family_members || [];

        if (typeof familyMembers === "string") {

            try {

                familyMembers =
                    JSON.parse(
                        familyMembers
                    );

            } catch (error) {

                console.error(
                    "Unable to parse family_members:",
                    error
                );

                familyMembers = [];

            }

        }

        if (!Array.isArray(familyMembers)) {

            familyMembers = [];

        }

        console.log(
            "MONITORING FAMILY MEMBERS:",
            familyMembers
        );

        if (familyMembers.length === 0) {

            familyContainer.innerHTML = `
                <div class="monitor-empty">
                    No family members recorded.
                </div>
            `;

        } else {

            familyContainer.innerHTML =
                familyMembers.map(member => {

                    const name =
                        member.member_name ||
                        member.name ||
                        "—";

                    const relationship =
                        member.relationship ||
                        member.member_relation ||
                        "—";

                    const age =
                        member.age ||
                        "—";

                    const gender =
                        member.gender ||
                        "—";

                    const civilStatus =
                        member.civil_status ||
                        member.civilStatus ||
                        "—";

                    const education =
                        member.education ||
                        member.educational_attainment ||
                        "—";

                    const occupation =
                        member.occupation ||
                        "—";

                    const income =
                        member.income ||
                        member.source_of_income ||
                        "—";

                    const remarks =
                        member.remarks ||
                        "";

                    return `
                        <div class="family-member-card">

                            <div class="family-member-main">

                                <div class="family-member-avatar">
                                    ${escapeHTML(
                                        name.charAt(0).toUpperCase()
                                    )}
                                </div>

                                <div>

                                    <strong>
                                        ${escapeHTML(name)}
                                    </strong>

                                    <span>
                                        ${escapeHTML(relationship)}
                                    </span>

                                </div>

                            </div>

                            <div class="family-member-details">

                                <div>
                                    <small>Age</small>
                                    <strong>
                                        ${escapeHTML(age)}
                                    </strong>
                                </div>

                                <div>
                                    <small>Gender</small>
                                    <strong>
                                        ${escapeHTML(gender)}
                                    </strong>
                                </div>

                                <div>
                                    <small>Civil Status</small>
                                    <strong>
                                        ${escapeHTML(civilStatus)}
                                    </strong>
                                </div>

                                <div>
                                    <small>Education</small>
                                    <strong>
                                        ${escapeHTML(education)}
                                    </strong>
                                </div>

                                <div>
                                    <small>Occupation</small>
                                    <strong>
                                        ${escapeHTML(occupation)}
                                    </strong>
                                </div>

                                <div>
                                    <small>Income</small>
                                    <strong>
                                        ${escapeHTML(income)}
                                    </strong>
                                </div>

                            </div>

                            ${
                                remarks
                                    ? `
                                        <div class="family-member-remarks">

                                            <small>
                                                Remarks
                                            </small>

                                            <p>
                                                ${escapeHTML(remarks)}
                                            </p>

                                        </div>
                                    `
                                    : ""
                            }

                        </div>
                    `;

                }).join("");

        }

    }


    /* -----------------------------------------------------
       SUBJECTS
    ----------------------------------------------------- */

    const subjectsContainer =
        document.getElementById(
            "monitorSubjects"
        );

    if (subjectsContainer) {

        let subjects =
            scholar.subjects || [];

        if (typeof subjects === "string") {

            try {

                subjects =
                    JSON.parse(
                        subjects
                    );

            } catch (error) {

                console.error(
                    "Unable to parse subjects:",
                    error
                );

                subjects = [];

            }

        }

        if (!Array.isArray(subjects)) {

            subjects = [];

        }

        console.log(
            "MONITORING SUBJECTS:",
            subjects
        );

        if (subjects.length === 0) {

            subjectsContainer.innerHTML = `
                <div class="monitor-empty">
                    No subjects recorded.
                </div>
            `;

        } else {

            subjectsContainer.innerHTML =
                subjects.map(subject => {

                    const subjectName =
                        subject.subject_name ||
                        subject.name ||
                        "—";

                    const difficulty =
                        subject.difficulty ||
                        "Not specified";

                    const remarks =
                        subject.remarks ||
                        "";

                    const difficultyClass =
                        String(difficulty)
                            .toLowerCase()
                            .replace(/\s+/g, "-");

                    return `
                        <div class="subject-monitor-card">

                            <div class="subject-monitor-main">

                                <div class="subject-icon">

                                    <i class="fas fa-book"></i>

                                </div>

                                <div>

                                    <strong>
                                        ${escapeHTML(subjectName)}
                                    </strong>

                                    <span>
                                        Academic Subject
                                    </span>

                                </div>

                            </div>

                            <div class="subject-difficulty">

                                <small>
                                    Difficulty
                                </small>

                                <span
                                    class="
                                        difficulty-badge
                                        ${escapeHTML(difficultyClass)}
                                    "
                                >
                                    ${escapeHTML(difficulty)}
                                </span>

                            </div>

                            ${
                                remarks
                                    ? `
                                        <div class="subject-remarks">

                                            <small>
                                                Remarks
                                            </small>

                                            <p>
                                                ${escapeHTML(remarks)}
                                            </p>

                                        </div>
                                    `
                                    : ""
                            }

                        </div>
                    `;

                }).join("");

        }

    }


    /* -----------------------------------------------------
       NOTES
    ----------------------------------------------------- */

    setText(
        "monitorNotes",
        "No monitoring notes available."
    );


    /* -----------------------------------------------------
       ACADEMIC PROGRESS
    ----------------------------------------------------- */

    const progress =
        calculateProgress(
            scholar
        );

    setText(
        "monitorProgress",
        `${progress}%`
    );

    const progressBar =
        document.getElementById(
            "monitorProgressBar"
        );

    if (progressBar) {

        progressBar.style.width =
            `${progress}%`;

    }


    /* -----------------------------------------------------
       EDIT BUTTON
    ----------------------------------------------------- */

    const editButton =
        document.getElementById(
            "editScholarBtn"
        );

    if (editButton) {

        editButton.onclick = function () {

            closeScholarMonitoring();

            openScholarEdit(scholar);

        };

    }


    /* -----------------------------------------------------
       LOAD MONITORING HISTORY
    ----------------------------------------------------- */

    if (
        typeof loadMonitoringHistory ===
        "function"
    ) {

        loadMonitoringHistory(
            scholar.id
        );

    } else {

        console.warn(
            "loadMonitoringHistory() is not available."
        );

    }


    /* -----------------------------------------------------
       DEBUG
    ----------------------------------------------------- */

    console.log(
        "Scholar Monitoring Data:",
        scholar
    );

    console.log(
        "Family Members:",
        scholar.family_members || []
    );

    console.log(
        "Subjects:",
        scholar.subjects || []
    );

    console.log(
        "Interventions:",
        scholar.interventions || []
    );

}


/* =========================================================
   OPEN SCHOLAR EDIT
========================================================= */

function openScholarEdit(scholar) {

    console.log(
        "Opening scholar edit:",
        scholar
    );


    /*
    |----------------------------------------------------------------------
    | LOCATION DEBUG
    |----------------------------------------------------------------------
    */

    console.log(
        "LOCATION DATA:",
        {
            area_code:
                scholar?.area_code,

            lrn_number:
                scholar?.lrn_number,

            barangay_city:
                scholar?.barangay_city,

            complete_address:
                scholar?.complete_address
        }
    );


    if (!scholar) {

        console.error(
            "No scholar data received."
        );

        alert(
            "Unable to open scholar editor."
        );

        return;

    }


    /* -----------------------------------------------------
       STORE EDIT MODE
    ----------------------------------------------------- */

    App.editingScholarId =
        scholar.id;

    App.editingMode =
        true;


    /* -----------------------------------------------------
       GET SCHOLAR MODAL
    ----------------------------------------------------- */

    const modal =
        document.getElementById(
            "scholarModal"
        );

    if (!modal) {

        console.error(
            "Scholar edit modal not found."
        );

        return;

    }


    /* -----------------------------------------------------
       STORE SCHOLAR ID
    ----------------------------------------------------- */

    modal.dataset.scholarId =
        scholar.id || "";

    modal.dataset.scholarCode =
        scholar.scholar_id || "";


    /* -----------------------------------------------------
       LOAD PERSONAL INFORMATION
    ----------------------------------------------------- */

    setValue(
        "firstName",
        scholar.first_name
    );

    setValue(
        "middleName",
        scholar.middle_name
    );

    setValue(
        "lastName",
        scholar.last_name
    );

    setValue(
        "gender",
        scholar.gender
    );

    setValue(
        "birthDate",
        scholar.birth_date
    );

    setValue(
        "age",
        scholar.age
    );


    /* -----------------------------------------------------
       LOAD LOCATION INFORMATION
    ----------------------------------------------------- */

    setValue(
        "areaCode",
        scholar.area_code
    );

    setValue(
        "lrnNumber",
        scholar.lrn_number
    );

    setValue(
        "barangayCity",
        scholar.barangay_city
    );

    setValue(
        "completeAddress",
        scholar.complete_address
    );


    /* -----------------------------------------------------
       LOAD FAMILY INFORMATION
    ----------------------------------------------------- */

    setValue(
        "fatherName",
        scholar.father_name
    );

    setValue(
        "fatherOccupation",
        scholar.father_occupation
    );

    setValue(
        "motherName",
        scholar.mother_name
    );

    setValue(
        "motherOccupation",
        scholar.mother_occupation
    );

    setValue(
        "guardianName",
        scholar.guardian_name
    );

    setValue(
        "guardianRelation",
        scholar.guardian_relation
    );

    setValue(
        "guardianContact",
        scholar.guardian_contact
    );

    setValue(
        "guardianOccupation",
        scholar.guardian_occupation
    );

    setValue(
        "yearsSponsored",
        scholar.years_sponsored
    );


    /* -----------------------------------------------------
       MONTHLY INCOME
    ----------------------------------------------------- */

    const monthlyIncome =
        document.querySelectorAll(
            'input[name="monthlyIncome"]'
        );

    monthlyIncome.forEach(input => {

        input.checked =
            input.value ===
            String(
                scholar.monthly_income || ""
            );

    });


    /* -----------------------------------------------------
       LOAD SCHOOL INFORMATION
    ----------------------------------------------------- */

    setValue(
        "schoolName",
        scholar.school_name
    );

    setValue(
        "schoolLevel",
        scholar.school_level
    );

    setValue(
        "gradeYear",
        scholar.grade_year
    );

    setValue(
        "schoolID",
        scholar.school_id
    );

    setValue(
        "averageGrade",
        scholar.average_grade
    );

    setValue(
        "academicStatus",
        scholar.academic_status
    );

    setValue(
        "studyReason",
        scholar.study_reason
    );

    setValue(
        "preschoolName",
        scholar.preschool_name
    );


    /* -----------------------------------------------------
       STUDY PROBLEM
    ----------------------------------------------------- */

    const studyProblems =
        document.querySelectorAll(
            'input[name="studyProblem"]'
        );

    studyProblems.forEach(input => {

        input.checked =
            input.value ===
            String(
                scholar.study_problem || ""
            );

    });


    /* -----------------------------------------------------
       TARGET GRADE
    ----------------------------------------------------- */

    const targetGrades =
        document.querySelectorAll(
            'input[name="targetGrade"]'
        );

    targetGrades.forEach(input => {

        const inputValue =
            input.value ||
            input.parentElement?.textContent.trim() ||
            "";

        input.checked =
            inputValue ===
            String(
                scholar.target_grade || ""
            );

    });


    /* -----------------------------------------------------
       LOAD EXISTING PHOTO
    ----------------------------------------------------- */

    /*
    |----------------------------------------------------------------------
    | IMPORTANT
    |----------------------------------------------------------------------
    |
    | Existing database photo is displayed in the preview.
    |
    | App.photoFile stays null until the user selects a NEW image.
    |
    */

    App.photoFile = null;

    if (UI.photoPreview) {

        if (scholar.photo) {

            UI.photoPreview.src =
                scholar.photo;

        } else {

            UI.photoPreview.removeAttribute(
                "src"
            );

        }

    }

    if (UI.photoInput) {

        UI.photoInput.value = "";

    }


    /* -----------------------------------------------------
       LOAD FAMILY MEMBERS
    ----------------------------------------------------- */

    let familyMembers =
        scholar.family_members || [];

    if (typeof familyMembers === "string") {

        try {

            familyMembers =
                JSON.parse(
                    familyMembers
                );

        } catch (error) {

            console.error(
                "Unable to parse family members:",
                error
            );

            familyMembers = [];

        }

    }

    if (Array.isArray(familyMembers)) {

        App.familyMembers =
            familyMembers.map(member => ({

                name:
                    member.member_name ||
                    member.name ||
                    "",

                relationship:
                    member.relationship ||
                    member.member_relation ||
                    "",

                age:
                    member.age ||
                    "",

                civilStatus:
                    member.civil_status ||
                    member.civilStatus ||
                    "",

                gender:
                    member.gender ||
                    "",

                education:
                    member.education ||
                    member.educational_attainment ||
                    "",

                occupation:
                    member.occupation ||
                    "",

                income:
                    member.income ||
                    member.source_of_income ||
                    "",

                remarks:
                    member.remarks ||
                    ""

            }));

    } else {

        App.familyMembers = [];

    }


    renderFamilyTable();


    /* -----------------------------------------------------
       LOAD SUBJECTS
    ----------------------------------------------------- */

    let subjects =
        scholar.subjects || [];

    if (typeof subjects === "string") {

        try {

            subjects =
                JSON.parse(
                    subjects
                );

        } catch (error) {

            console.error(
                "Unable to parse subjects:",
                error
            );

            subjects = [];

        }

    }

    if (Array.isArray(subjects)) {

        App.subjects =
            subjects.map(subject => ({

                name:
                    subject.subject_name ||
                    subject.name ||
                    "",

                difficulty:
                    subject.difficulty ||
                    "",

                remarks:
                    subject.remarks ||
                    ""

            }));

    } else {

        App.subjects = [];

    }


    renderSubjectTable();


    /* -----------------------------------------------------
       BUILD APPLICATION STATE
    ----------------------------------------------------- */

    App.scholar.personal = {

        scholarID:
            scholar.scholar_id || "",

        dateRegistered:
            scholar.date_registered || "",

        areaCode:
            scholar.area_code || "",

        lrnNumber:
            scholar.lrn_number || "",

        barangayCity:
            scholar.barangay_city || "",

        completeAddress:
            scholar.complete_address || "",

        firstName:
            scholar.first_name || "",

        middleName:
            scholar.middle_name || "",

        lastName:
            scholar.last_name || "",

        gender:
            scholar.gender || "",

        birthDate:
            scholar.birth_date || "",

        age:
            scholar.age || "",

        photo:
            scholar.photo || ""

    };


    App.scholar.familyInfo = {

        fatherName:
            scholar.father_name || "",

        fatherOccupation:
            scholar.father_occupation || "",

        motherName:
            scholar.mother_name || "",

        motherOccupation:
            scholar.mother_occupation || "",

        guardianName:
            scholar.guardian_name || "",

        guardianRelation:
            scholar.guardian_relation || "",

        guardianContact:
            scholar.guardian_contact || "",

        guardianOccupation:
            scholar.guardian_occupation || "",

        yearsSponsored:
            scholar.years_sponsored || "",

        monthlyIncome:
            scholar.monthly_income || ""

    };


    App.scholar.school = {

        schoolName:
            scholar.school_name || "",

        schoolLevel:
            scholar.school_level || "",

        gradeYear:
            scholar.grade_year || "",

        schoolID:
            scholar.school_id || "",

        averageGrade:
            scholar.average_grade || "",

        academicStatus:
            scholar.academic_status || "",

        studyProblem:
            scholar.study_problem || "",

        studyReason:
            scholar.study_reason || "",

        preschoolName:
            scholar.preschool_name || "",

        interventions:
            [],

        targetGrade:
            scholar.target_grade || ""

    };


    /* -----------------------------------------------------
       DISPLAY EXISTING SCHOLAR ID
    ----------------------------------------------------- */

    const displayScholarID =
        document.getElementById(
            "displayScholarID"
        );

    if (displayScholarID) {

        displayScholarID.textContent =
            scholar.scholar_id || "—";

    }


    /* -----------------------------------------------------
       DISPLAY REGISTERED DATE
    ----------------------------------------------------- */

    const displayDate =
        document.getElementById(
            "displayDate"
        );

    if (displayDate) {

        displayDate.textContent =
            formatDate(
                scholar.date_registered
            );

    }


    /* -----------------------------------------------------
       CHANGE MODAL TITLE
    ----------------------------------------------------- */

    const modalTitle =
        document.getElementById(
            "modalTitle"
        );

    if (modalTitle) {

        modalTitle.textContent =
            "Edit Scholar";

    }


    /* -----------------------------------------------------
       OPEN MODAL
    ----------------------------------------------------- */

    modal.classList.add(
        "active"
    );

    document.body.classList.add(
        "modal-open"
    );


    /* -----------------------------------------------------
       START AT STEP 1
    ----------------------------------------------------- */

    goToStep(1);


    /* -----------------------------------------------------
       DEBUG
    ----------------------------------------------------- */

    console.log(
        "Scholar loaded for editing:",
        {
            databaseId: scholar.id,
            scholarId: scholar.scholar_id,
            photo: scholar.photo,
            name:
                `${scholar.first_name || ""} ` +
                `${scholar.last_name || ""}`,

            location: {
                areaCode:
                    scholar.area_code,

                lrnNumber:
                    scholar.lrn_number,

                barangayCity:
                    scholar.barangay_city,

                completeAddress:
                    scholar.complete_address
            }
        }
    );

}


/* =========================================================
   SET FORM VALUE
   FIXED
========================================================= */

function setValue(id, value) {

    const element =
        document.getElementById(id);

    if (!element) {

        console.warn(
            `Element #${id} was not found.`
        );

        return;

    }

    element.value =
        value !== null &&
        value !== undefined
            ? value
            : "";

}


/* =========================================================
   CLOSE MONITORING
========================================================= */

function closeScholarMonitoring() {

    const modal =
        document.getElementById(
            "scholarMonitorModal"
        );

    if (modal) {

        modal.classList.remove("show");

    }

    document.body.classList.remove(
        "modal-open"
    );

    selectedScholar = null;

}


/* =========================================================
   HELPER
========================================================= */

function setText(id, value) {

    const element =
        document.getElementById(id);

    if (element) {

        element.textContent =
            value ?? "—";

    }

}


/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(dateValue) {

    if (!dateValue) {

        return "—";

    }

    const date =
        new Date(dateValue);

    if (Number.isNaN(date.getTime())) {

        return dateValue;

    }

    return date.toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    );

}


/* =========================================================
   PROGRESS CALCULATION
========================================================= */

function calculateProgress(scholar) {

    if (scholar.progress !== undefined) {

        const value =
            Number(scholar.progress);

        if (!Number.isNaN(value)) {

            return Math.min(
                100,
                Math.max(0, value)
            );

        }

    }

    return 0;

}