/* =========================================================
   JPIC.IDC
   STAFF VISITS & INTERVENTION
   SCHOLAR DATABASE CONNECTION
========================================================= */


/* =========================================================
   GLOBAL VARIABLES
========================================================= */

let scholars = [];
let filteredScholars = [];
let scholarInterventions = {};

let interventionCurrentPage = 1;
const rowsPerPage = 10;


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    loadScholars();

    setupSearch();
    setupFilters();
    setupPagination();
    setupModalEvents();
    setupSaveIntervention();

});


/* =========================================================
   LOAD SCHOLARS
========================================================= */

async function loadScholars() {

    const tableBody =
        document.getElementById("interventionTable");

    if (!tableBody) {
        console.error(
            "Intervention table not found."
        );

        return;
    }


    /*
    |---------------------------------------------------------
    | SHOW LOADING
    |---------------------------------------------------------
    */

    tableBody.innerHTML = `
        <tr>
            <td colspan="4" class="empty-state">
                <i class="fa-solid fa-spinner fa-spin"></i>
                <p>Loading scholars...</p>
            </td>
        </tr>
    `;


    try {

        /*
        |-----------------------------------------------------
        | GET SCHOLARS
        |-----------------------------------------------------
        */

        const response =
            await fetch(
                "../php/get-scholar.php"
            );


        if (!response.ok) {

            throw new Error(
                "Unable to connect to the scholar database."
            );

        }


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Unable to load scholars."
            );

        }


        /*
        |-----------------------------------------------------
        | STORE SCHOLARS
        |-----------------------------------------------------
        */

        scholars =
            Array.isArray(data.scholars)
                ? data.scholars
                : [];


        /*
        |-----------------------------------------------------
        | LOAD INTERVENTIONS FOR EACH SCHOLAR
        |-----------------------------------------------------
        */

        scholarInterventions = {};


        await Promise.all(

            scholars.map(
                async scholar => {

                    try {

                        const interventionResponse =
                            await fetch(
                                `../php/get-scholar.php?id=${encodeURIComponent(
                                    scholar.id
                                )}`
                            );


                        if (
                            !interventionResponse.ok
                        ) {

                            return;

                        }


                        const interventionData =
                            await interventionResponse.json();


                        if (
                            interventionData.success &&
                            interventionData.scholar
                        ) {

                            scholarInterventions[
                                scholar.id
                            ] =
                                Array.isArray(
                                    interventionData.scholar.interventions
                                )
                                    ? interventionData.scholar.interventions
                                    : [];

                        }

                    } catch (error) {

                        console.error(
                            "Intervention loading error:",
                            error
                        );

                        scholarInterventions[
                            scholar.id
                        ] = [];

                    }

                }
            )

        );


        /*
        |-----------------------------------------------------
        | RESET
        |-----------------------------------------------------
        */

        filteredScholars =
            [...scholars];


        interventionCurrentPage = 1;


        /*
        |-----------------------------------------------------
        | RENDER
        |-----------------------------------------------------
        */

        renderScholars();


        /*
        |-----------------------------------------------------
        | UPDATE STATISTICS
        |-----------------------------------------------------
        */

        updateStatistics();


    } catch (error) {

        console.error(
            "Scholar loading error:",
            error
        );


        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <p>
                        Unable to load scholars.
                    </p>

                    <small>
                        ${escapeHTML(error.message)}
                    </small>

                </td>
            </tr>
        `;

    }

}


/* =========================================================
   GET SCHOLAR INTERVENTIONS
========================================================= */

function getScholarInterventions(
    scholarId
) {

    return Array.isArray(
        scholarInterventions[scholarId]
    )
        ? scholarInterventions[scholarId]
        : [];

}


/* =========================================================
   GET LATEST INTERVENTION
========================================================= */

function getLatestIntervention(
    scholarId
) {

    const interventions =
        getScholarInterventions(
            scholarId
        );


    if (
        interventions.length === 0
    ) {

        return null;

    }


    return [
        ...interventions
    ].sort(
        (a, b) => {

            const dateA =
                new Date(
                    a.intervention_date ||
                    a.created_at ||
                    0
                ).getTime();


            const dateB =
                new Date(
                    b.intervention_date ||
                    b.created_at ||
                    0
                ).getTime();


            return dateB - dateA;

        }
    )[0];

}


/* =========================================================
   RENDER SCHOLARS
========================================================= */

function renderScholars() {

    const tableBody =
        document.getElementById(
            "interventionTable"
        );


    if (!tableBody) {
        return;
    }


    /*
    |---------------------------------------------------------
    | NO SCHOLARS
    |---------------------------------------------------------
    */

    if (
        filteredScholars.length === 0
    ) {

        tableBody.innerHTML = `
            <tr>
                <td colspan="4" class="empty-state">

                    <i class="fa-solid fa-user-graduate"></i>

                    <p>
                        No scholars found.
                    </p>

                    <small>
                        Scholars added from Scholar Management
                        will appear here.
                    </small>

                </td>
            </tr>
        `;


        updatePagination();

        return;

    }


    /*
    |---------------------------------------------------------
    | PAGINATION
    |---------------------------------------------------------
    */

    const startIndex =
        (interventionCurrentPage - 1) *
        rowsPerPage;


    const endIndex =
        startIndex +
        rowsPerPage;


    const pageScholars =
        filteredScholars.slice(
            startIndex,
            endIndex
        );


    /*
    |---------------------------------------------------------
    | BUILD TABLE
    |---------------------------------------------------------
    */

    tableBody.innerHTML =
        pageScholars
            .map(
                scholar =>
                    createScholarRow(
                        scholar
                    )
            )
            .join("");


    /*
    |---------------------------------------------------------
    | UPDATE PAGINATION
    |---------------------------------------------------------
    */

    updatePagination();

}


/* =========================================================
   CREATE SCHOLAR ROW
========================================================= */

function createScholarRow(
    scholar
) {

    const fullName =
        buildFullName(
            scholar
        );


    const scholarID =
        scholar.scholar_id ||
        `SCH-${scholar.id}`;


    const school =
        scholar.school_name ||
        "—";


    return `
        <tr>

            <!-- SCHOLAR ID -->

            <td>

                <span class="scholar-id">

                    ${escapeHTML(
                        scholarID
                    )}

                </span>

            </td>


            <!-- SCHOLAR -->

            <td>

                <div class="scholar-cell">

                    <div class="scholar-avatar">

                        ${getInitials(
                            fullName
                        )}

                    </div>

                    <div class="scholar-info">

                        <strong>

                            ${escapeHTML(
                                fullName
                            )}

                        </strong>

                        <small>

                            ${escapeHTML(
                                scholar.school_level ||
                                ""
                            )}

                        </small>

                    </div>

                </div>

            </td>


            <!-- SCHOOL -->

            <td>

                ${escapeHTML(
                    school
                )}

            </td>


            <!-- ACTION -->

            <td>

                <div class="intervention-actions">

                    <!-- HISTORY -->

                    <button
                        type="button"
                        class="history-action-btn"
                        onclick="loadInterventionHistory(${Number(
                            scholar.id
                        )})"
                        title="View Intervention History"
                    >

                        <i class="fa-solid fa-clock-rotate-left"></i>

                        <span>History</span>

                    </button>


                    <!-- ADD -->

                    <button
                        type="button"
                        class="add-action-btn"
                        onclick="openInterventionModal(
                            ${Number(scholar.id)},
                            '${escapeHTML(fullName).replace(/'/g, "\\'")}'
                        )"
                        title="Add Intervention"
                    >

                        <i class="fa-solid fa-plus"></i>

                        <span>Add</span>

                    </button>

                </div>

            </td>

        </tr>
    `;

}


/* =========================================================
   BUILD FULL NAME
========================================================= */

function buildFullName(
    scholar
) {

    const firstName =
        scholar.first_name ||
        "";


    const middleName =
        scholar.middle_name ||
        "";


    const lastName =
        scholar.last_name ||
        "";


    return [
        firstName,
        middleName,
        lastName
    ]
        .filter(Boolean)
        .join(" ")
        .trim() ||
        "Unnamed Scholar";

}


/* =========================================================
   INITIALS
========================================================= */

function getInitials(
    name
) {

    if (!name) {
        return "S";
    }


    const parts =
        name
            .trim()
            .split(/\s+/);


    if (
        parts.length === 1
    ) {

        return parts[0]
            .substring(
                0,
                2
            )
            .toUpperCase();

    }


    return (
        parts[0].charAt(0) +
        parts[
            parts.length - 1
        ].charAt(0)
    ).toUpperCase();

}


/* =========================================================
   STATUS BADGE
========================================================= */

function createStatusBadge(
    status
) {

    const normalized =
        String(
            status ||
            "Active"
        )
            .toLowerCase()
            .trim();


    let className =
        "status-badge";


    if (
        normalized === "active"
    ) {

        className +=
            " active";

    }
    else if (
        normalized === "inactive"
    ) {

        className +=
            " inactive";

    }
    else if (
        normalized === "closed"
    ) {

        className +=
            " closed";

    }
    else if (
        normalized === "scheduled"
    ) {

        className +=
            " scheduled";

    }
    else if (
        normalized ===
        "follow-up required"
    ) {

        className +=
            " follow-up";

    }
    else {

        className +=
            " pending";

    }


    return `
        <span class="${className}">
            ${escapeHTML(
                status ||
                "Active"
            )}
        </span>
    `;

}


/* =========================================================
   PRIORITY BADGE
========================================================= */

function createPriorityBadge(
    priority
) {

    const normalized =
        String(
            priority ||
            ""
        )
            .toLowerCase()
            .trim();


    let className =
        "priority-badge";


    if (
        normalized === "high"
    ) {

        className +=
            " high";

    }
    else if (
        normalized === "medium"
    ) {

        className +=
            " medium";

    }
    else if (
        normalized === "low"
    ) {

        className +=
            " low";

    }
    else {

        className +=
            " no-priority";

    }


    return `
        <span class="${className}">
            ${escapeHTML(
                priority ||
                "—"
            )}
        </span>
    `;

}


/* =========================================================
   SEARCH
========================================================= */

function setupSearch() {

    const searchInput =
        document.getElementById(
            "searchScholar"
        );


    if (!searchInput) {
        return;
    }


    searchInput.addEventListener(
        "input",
        function () {

            applyFilters();

        }
    );

}


/* =========================================================
   FILTERS
========================================================= */

function setupFilters() {

    const statusFilter =
        document.getElementById(
            "statusFilter"
        );


    const priorityFilter =
        document.getElementById(
            "priorityFilter"
        );


    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            applyFilters
        );

    }


    if (priorityFilter) {

        priorityFilter.addEventListener(
            "change",
            applyFilters
        );

    }

}


/* =========================================================
   APPLY SEARCH + FILTERS
========================================================= */

function applyFilters() {

    const searchInput =
        document.getElementById(
            "searchScholar"
        );


    const statusFilter =
        document.getElementById(
            "statusFilter"
        );


    const priorityFilter =
        document.getElementById(
            "priorityFilter"
        );


    const searchTerm =
        searchInput
            ? searchInput.value
                .toLowerCase()
                .trim()
            : "";


    const selectedStatus =
        statusFilter
            ? statusFilter.value
            : "";


    const selectedPriority =
        priorityFilter
            ? priorityFilter.value
            : "";


    filteredScholars =
        scholars.filter(
            scholar => {

                const fullName =
                    buildFullName(
                        scholar
                    )
                        .toLowerCase();


                const scholarID =
                    String(
                        scholar.scholar_id ||
                        ""
                    )
                        .toLowerCase();


                const school =
                    String(
                        scholar.school_name ||
                        ""
                    )
                        .toLowerCase();


                /*
                |---------------------------------------------
                | SEARCH
                |---------------------------------------------
                */

                const matchesSearch =
                    !searchTerm ||
                    fullName.includes(
                        searchTerm
                    ) ||
                    scholarID.includes(
                        searchTerm
                    ) ||
                    school.includes(
                        searchTerm
                    );


                /*
                |---------------------------------------------
                | LATEST INTERVENTION
                |---------------------------------------------
                */

                const latestIntervention =
                    getLatestIntervention(
                        scholar.id
                    );


                const scholarStatus =
                    String(
                        latestIntervention &&
                        latestIntervention.status
                            ? latestIntervention.status
                            : (
                                scholar.status ||
                                "Active"
                            )
                    )
                        .toLowerCase();


                const scholarPriority =
                    String(
                        latestIntervention &&
                        latestIntervention.priority
                            ? latestIntervention.priority
                            : ""
                    )
                        .toLowerCase();


                /*
                |---------------------------------------------
                | STATUS FILTER
                |---------------------------------------------
                */

                const matchesStatus =
                    !selectedStatus ||
                    selectedStatus === "all" ||
                    scholarStatus ===
                        selectedStatus.toLowerCase();


                /*
                |---------------------------------------------
                | PRIORITY FILTER
                |---------------------------------------------
                */

                const matchesPriority =
                    !selectedPriority ||
                    selectedPriority === "all" ||
                    scholarPriority ===
                        selectedPriority.toLowerCase();


                return (
                    matchesSearch &&
                    matchesStatus &&
                    matchesPriority
                );

            }
        );


    interventionCurrentPage = 1;

    renderScholars();

}


/* =========================================================
   PAGINATION SETUP
========================================================= */

function setupPagination() {

    const previousButton =
        document.getElementById(
            "previousPage"
        );


    const nextButton =
        document.getElementById(
            "nextPage"
        );


    if (previousButton) {

        previousButton.addEventListener(
            "click",
            function () {

                if (
                    interventionCurrentPage > 1
                ) {

                    interventionCurrentPage--;

                    renderScholars();

                }

            }
        );

    }


    if (nextButton) {

        nextButton.addEventListener(
            "click",
            function () {

                const totalPages =
                    Math.ceil(
                        filteredScholars.length /
                        rowsPerPage
                    );


                if (
                    interventionCurrentPage <
                    totalPages
                ) {

                    interventionCurrentPage++;

                    renderScholars();

                }

            }
        );

    }

}


/* =========================================================
   UPDATE PAGINATION
========================================================= */

function updatePagination() {

    const showingCount =
        document.getElementById(
            "showingCount"
        );


    const totalCount =
        document.getElementById(
            "totalCount"
        );


    const currentPageElement =
        document.getElementById(
            "currentPage"
        );


    const previousButton =
        document.getElementById(
            "previousPage"
        );


    const nextButton =
        document.getElementById(
            "nextPage"
        );


    const total =
        filteredScholars.length;


    const totalPages =
        Math.max(
            1,
            Math.ceil(
                total /
                rowsPerPage
            )
        );


    const start =
        total === 0
            ? 0
            : (
                (interventionCurrentPage - 1) *
                rowsPerPage
            ) + 1;


    const end =
        Math.min(
            interventionCurrentPage *
            rowsPerPage,
            total
        );


    if (showingCount) {

        showingCount.textContent =
            total === 0
                ? "0"
                : `${start}-${end}`;

    }


    if (totalCount) {

        totalCount.textContent =
            total;

    }


    if (currentPageElement) {

        currentPageElement.textContent =
            `${interventionCurrentPage} / ${totalPages}`;

    }


    if (previousButton) {

        previousButton.disabled =
            interventionCurrentPage <= 1;

    }


    if (nextButton) {

        nextButton.disabled =
            interventionCurrentPage >= totalPages;

    }

}


/* =========================================================
   UPDATE STATISTICS
========================================================= */

function updateStatistics() {

    const totalVisits =
        document.getElementById(
            "totalVisits"
        );


    const activeCases =
        document.getElementById(
            "activeCases"
        );


    const priorityCases =
        document.getElementById(
            "priorityCases"
        );


    const closedCases =
        document.getElementById(
            "closedCases"
        );


    /*
    |---------------------------------------------------------
    | COLLECT ALL INTERVENTIONS
    |---------------------------------------------------------
    */

    let allInterventions = [];


    Object.values(
        scholarInterventions
    )
        .forEach(
            interventions => {

                if (
                    Array.isArray(
                        interventions
                    )
                ) {

                    allInterventions =
                        allInterventions.concat(
                            interventions
                        );

                }

            }
        );


    /*
    |---------------------------------------------------------
    | HOME VISITS
    |---------------------------------------------------------
    */

    const homeVisits =
        allInterventions.filter(
            intervention =>
                String(
                    intervention.intervention ||
                    ""
                )
                    .toLowerCase()
                    .trim() ===
                "home visit"
        ).length;


    /*
    |---------------------------------------------------------
    | ACTIVE CASES
    |---------------------------------------------------------
    */

    const activeCasesCount =
        allInterventions.filter(
            intervention => {

                const status =
                    String(
                        intervention.status ||
                        ""
                    )
                        .toLowerCase()
                        .trim();


                return (
                    status === "active" ||
                    status ===
                        "scheduled" ||
                    status ===
                        "follow-up required"
                );

            }
        ).length;


    /*
    |---------------------------------------------------------
    | HIGH PRIORITY
    |---------------------------------------------------------
    */

    const highPriorityCount =
        allInterventions.filter(
            intervention =>
                String(
                    intervention.priority ||
                    ""
                )
                    .toLowerCase()
                    .trim() ===
                "high"
        ).length;


    /*
    |---------------------------------------------------------
    | CLOSED
    |---------------------------------------------------------
    */

    const closedCount =
        allInterventions.filter(
            intervention =>
                String(
                    intervention.status ||
                    ""
                )
                    .toLowerCase()
                    .trim() ===
                "closed"
        ).length;


    /*
    |---------------------------------------------------------
    | DISPLAY
    |---------------------------------------------------------
    */

    if (totalVisits) {

        totalVisits.textContent =
            homeVisits;

    }


    if (activeCases) {

        activeCases.textContent =
            activeCasesCount;

    }


    if (priorityCases) {

        priorityCases.textContent =
            highPriorityCount;

    }


    if (closedCases) {

        closedCases.textContent =
            closedCount;

    }

}


/* =========================================================
   VIEW SCHOLAR
========================================================= */

async function viewScholar(
    scholarId
) {

    try {

        const response =
            await fetch(
                `../php/get-scholar.php?id=${encodeURIComponent(
                    scholarId
                )}`
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load scholar information."
            );

        }


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Scholar not found."
            );

        }


        const scholar =
            data.scholar;


        /*
        |-----------------------------------------------------
        | UPDATE LOCAL INTERVENTIONS
        |-----------------------------------------------------
        */

        scholarInterventions[
            scholar.id
        ] =
            Array.isArray(
                scholar.interventions
            )
                ? scholar.interventions
                : [];


        populateScholarModal(
            scholar
        );


        openScholarModal();


    } catch (error) {

        console.error(
            "View scholar error:",
            error
        );


        alert(
            error.message ||
            "Unable to load scholar information."
        );

    }

}


/* =========================================================
   POPULATE SCHOLAR MODAL
========================================================= */

function populateScholarModal(
    scholar
) {

    const fullName =
        buildFullName(
            scholar
        );


    setText(
        "scholarName",
        fullName
    );


    setText(
        "scholarID",
        scholar.scholar_id ||
        "—"
    );


    setText(
        "profileSchool",
        scholar.school_name ||
        "—"
    );


    setText(
        "profileYear",
        scholar.grade_year ||
        "—"
    );


    setText(
        "profileGuardian",
        scholar.guardian_name ||
        "—"
    );


    setText(
        "profileContact",
        "—"
    );


    setText(
        "profileAddress",
        "—"
    );


    setText(
        "profileStatus",
        scholar.status ||
        "—"
    );


    /*
    |---------------------------------------------------------
    | SAVE CURRENT SCHOLAR
    |---------------------------------------------------------
    */

    const addInterventionButton =
        document.getElementById(
            "addInterventionBtn"
        );


    if (addInterventionButton) {

        addInterventionButton.dataset.scholarId =
            scholar.id;


        addInterventionButton.dataset.scholarName =
            fullName;

    }


    const viewInterventionButton =
        document.getElementById(
            "viewInterventionBtn"
        );


    if (viewInterventionButton) {

        viewInterventionButton.dataset.scholarId =
            scholar.id;

    }

}


/* =========================================================
   SCHOLAR PROFILE MODAL
========================================================= */

function openScholarModal() {

    const modal =
        document.getElementById(
            "scholarModal"
        );


    if (!modal) {
        return;
    }


    modal.classList.add(
        "active"
    );

}


function closeScholarModal() {

    const modal =
        document.getElementById(
            "scholarModal"
        );


    if (!modal) {
        return;
    }


    modal.classList.remove(
        "active"
    );

}


/* =========================================================
   INTERVENTION MODAL
========================================================= */

function openInterventionModal(
    scholarId = "",
    scholarName = ""
) {

    const modal =
        document.getElementById(
            "addInterventionModal"
        );


    if (!modal) {
        return;
    }


    const selectedScholar =
        document.getElementById(
            "selectedScholar"
        );


    if (selectedScholar) {

        selectedScholar.value =
            scholarName ||
            "";


        selectedScholar.dataset.scholarId =
            scholarId ||
            "";

    }


    /*
    |---------------------------------------------------------
    | DEFAULT DATE
    |---------------------------------------------------------
    */

    const interventionDate =
        document.getElementById(
            "interventionDate"
        );


    if (interventionDate) {

        const today =
            new Date();


        const year =
            today.getFullYear();


        const month =
            String(
                today.getMonth() + 1
            )
                .padStart(
                    2,
                    "0"
                );


        const day =
            String(
                today.getDate()
            )
                .padStart(
                    2,
                    "0"
                );


        interventionDate.value =
            `${year}-${month}-${day}`;

    }


    modal.classList.add(
        "active"
    );

}


/* =========================================================
   CLOSE INTERVENTION MODAL
========================================================= */

function closeInterventionModal() {

    const modal =
        document.getElementById(
            "addInterventionModal"
        );


    if (!modal) {
        return;
    }


    modal.classList.remove(
        "active"
    );

}


/* =========================================================
   SETUP SAVE INTERVENTION
========================================================= */

function setupSaveIntervention() {

    const saveButton =
        document.getElementById(
            "saveIntervention"
        );


    if (!saveButton) {
        return;
    }


    saveButton.addEventListener(
        "click",
        saveIntervention
    );

}


/* =========================================================
   SAVE INTERVENTION
========================================================= */

async function saveIntervention() {

    const saveButton =
        document.getElementById(
            "saveIntervention"
        );


    const selectedScholar =
        document.getElementById(
            "selectedScholar"
        );


    const interventionType =
        document.getElementById(
            "interventionType"
        );


    const interventionMode =
        document.getElementById(
            "interventionMode"
        );


    const interventionDate =
        document.getElementById(
            "interventionDate"
        );


    const concerns =
        document.getElementById(
            "concerns"
        );


    const remarks =
        document.getElementById(
            "remarks"
        );


    /*
    |---------------------------------------------------------
    | FOLLOW-UP DATE
    |---------------------------------------------------------
    */

    const followUpDate =
        document.getElementById(
            "followUpDate"
        );


    /*
    |---------------------------------------------------------
    | SCHOLAR ID
    |---------------------------------------------------------
    */

    const scholarId =
        selectedScholar
            ? selectedScholar.dataset.scholarId
            : "";


    if (!scholarId) {

        alert(
            "Please select a scholar first."
        );

        return;

    }


    /*
    |---------------------------------------------------------
    | VALIDATE INTERVENTION
    |---------------------------------------------------------
    */

    if (
        !interventionType ||
        !interventionType.value
    ) {

        alert(
            "Please select an intervention type."
        );

        return;

    }


    /*
    |---------------------------------------------------------
    | VALIDATE INTERVENTION MODE
    |---------------------------------------------------------
    */

    if (
        !interventionMode ||
        !interventionMode.value
    ) {

        alert(
            "Please select an intervention mode."
        );

        return;

    }


    /*
    |---------------------------------------------------------
    | PREVENT DOUBLE SAVE
    |---------------------------------------------------------
    */

    if (
        saveButton &&
        saveButton.disabled
    ) {

        return;

    }


    /*
    |---------------------------------------------------------
    | SAVE BUTTON STATE
    |---------------------------------------------------------
    */

    const originalButtonHTML =
        saveButton
            ? saveButton.innerHTML
            : "";


    if (saveButton) {

        saveButton.disabled =
            true;


        saveButton.innerHTML = `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Saving...
        `;

    }


    /*
    |---------------------------------------------------------
    | PREPARE DATA
    |---------------------------------------------------------
    */

    const interventionData = {

        scholar_id:
            Number(
                scholarId
            ),

        intervention:
            interventionType.value,

        intervention_mode:
            interventionMode
                ? interventionMode.value
                : "Home Visit",

        intervention_date:
            interventionDate
                ? interventionDate.value
                : "",

        concerns:
            concerns
                ? concerns.value.trim()
                : "",

        remarks:
            remarks
                ? remarks.value.trim()
                : "",

        follow_up_date:
            followUpDate
                ? followUpDate.value
                : ""

    };


    console.log(
        "Saving intervention:",
        interventionData
    );


    try {

        /*
        |-----------------------------------------------------
        | SEND TO PHP
        |-----------------------------------------------------
        */

        const response =
            await fetch(
                "../php/save-intervention.php",
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            interventionData
                        )
                }
            );


        /*
        |-----------------------------------------------------
        | READ RESPONSE
        |-----------------------------------------------------
        */

        const result =
            await response.json();


        console.log(
            "Save intervention response:",
            result
        );


        if (
            !response.ok ||
            !result.success
        ) {

            throw new Error(
                result.message ||
                "Unable to save intervention."
            );

        }


        /*
        |-----------------------------------------------------
        | UPDATE LOCAL DATA
        |-----------------------------------------------------
        */

        if (
            result.intervention
        ) {

            if (
                !Array.isArray(
                    scholarInterventions[
                        scholarId
                    ]
                )
            ) {

                scholarInterventions[
                    scholarId
                ] = [];

            }


            scholarInterventions[
                scholarId
            ].push(
                result.intervention
            );

        }


        /*
        |-----------------------------------------------------
        | CLOSE ADD MODAL
        |-----------------------------------------------------
        */

        closeInterventionModal();


        /*
        |-----------------------------------------------------
        | RESET FORM
        |-----------------------------------------------------
        */

        resetInterventionForm();


        /*
        |-----------------------------------------------------
        | REFRESH TABLE + STATISTICS
        |-----------------------------------------------------
        */

        applyFilters();

        updateStatistics();


        /*
        |-----------------------------------------------------
        | REFRESH DATABASE DATA
        |-----------------------------------------------------
        */

        await loadScholars();


        /*
        |-----------------------------------------------------
        | OPEN INTERVENTION HISTORY
        |-----------------------------------------------------
        */

        await loadInterventionHistory(
            scholarId
        );


        /*
        |-----------------------------------------------------
        | DATABASE UPDATE NOTIFICATION
        |-----------------------------------------------------
        */

        localStorage.setItem(
            "interventionDatabaseUpdated",
            Date.now().toString()
        );


    } catch (error) {

        console.error(
            "Save intervention error:",
            error
        );


        alert(
            error.message ||
            "Unable to save intervention."
        );


    } finally {

        /*
        |-----------------------------------------------------
        | RESTORE BUTTON
        |-----------------------------------------------------
        */

        if (saveButton) {

            saveButton.disabled =
                false;


            saveButton.innerHTML =
                originalButtonHTML;

        }

    }

}


/* =========================================================
   RESET INTERVENTION FORM
========================================================= */

function resetInterventionForm() {

    const interventionType =
        document.getElementById(
            "interventionType"
        );


    const interventionMode =
        document.getElementById(
            "interventionMode"
        );


    const interventionDate =
        document.getElementById(
            "interventionDate"
        );


    const concerns =
        document.getElementById(
            "concerns"
        );


    const remarks =
        document.getElementById(
            "remarks"
        );


    /*
    |---------------------------------------------------------
    | FOLLOW-UP DATE
    |---------------------------------------------------------
    */

    const followUpDate =
        document.getElementById(
            "followUpDate"
        );


    if (interventionType) {

        interventionType.selectedIndex =
            0;

    }


    if (interventionMode) {

        interventionMode.value =
            "Home Visit";

    }


    if (interventionDate) {

        interventionDate.value =
            "";

    }


    if (concerns) {

        concerns.value =
            "";

    }


    if (remarks) {

        remarks.value =
            "";

    }


    if (followUpDate) {

        followUpDate.value =
            "";

    }

}


/* =========================================================
   MODAL EVENTS
========================================================= */

function setupModalEvents() {

    /*
    |---------------------------------------------------------
    | SCHOLAR MODAL CLOSE
    |---------------------------------------------------------
    */

    const scholarModal =
        document.getElementById(
            "scholarModal"
        );


    if (scholarModal) {

        scholarModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    scholarModal
                ) {

                    closeScholarModal();

                }

            }
        );

    }


    /*
    |---------------------------------------------------------
    | CLOSE SCHOLAR MODAL BUTTON
    |---------------------------------------------------------
    */

    const closeScholarButton =
        document.getElementById(
            "closeScholarModal"
        );


    if (closeScholarButton) {

        closeScholarButton.addEventListener(
            "click",
            closeScholarModal
        );

    }


    /*
    |---------------------------------------------------------
    | ADD INTERVENTION BUTTON
    |---------------------------------------------------------
    */

    const addInterventionButton =
        document.getElementById(
            "addInterventionBtn"
        );


    if (addInterventionButton) {

        addInterventionButton.addEventListener(
            "click",
            function () {

                const scholarId =
                    this.dataset.scholarId ||
                    "";


                const scholarName =
                    this.dataset.scholarName ||
                    "";


                closeScholarModal();


                openInterventionModal(
                    scholarId,
                    scholarName
                );

            }
        );

    }


    /*
    |---------------------------------------------------------
    | CLOSE ADD INTERVENTION MODAL
    |---------------------------------------------------------
    */

    const closeAddButton =
        document.getElementById(
            "closeAddInterventionModal"
        );


    if (closeAddButton) {

        closeAddButton.addEventListener(
            "click",
            closeInterventionModal
        );

    }


    /*
    |---------------------------------------------------------
    | CANCEL INTERVENTION
    |---------------------------------------------------------
    */

    const cancelIntervention =
        document.getElementById(
            "cancelIntervention"
        );


    if (cancelIntervention) {

        cancelIntervention.addEventListener(
            "click",
            closeInterventionModal
        );

    }


    /*
    |---------------------------------------------------------
    | CLOSE WHEN CLICKING OUTSIDE
    |---------------------------------------------------------
    */

    const interventionModal =
        document.getElementById(
            "addInterventionModal"
        );


    if (interventionModal) {

        interventionModal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    interventionModal
                ) {

                    closeInterventionModal();

                }

            }
        );

    }


    /*
    |---------------------------------------------------------
    | VIEW INTERVENTION HISTORY
    |---------------------------------------------------------
    */

    const viewInterventionButton =
        document.getElementById(
            "viewInterventionBtn"
        );


    if (viewInterventionButton) {

        viewInterventionButton.addEventListener(
            "click",
            function () {

                const scholarId =
                    this.dataset.scholarId ||
                    "";


                if (scholarId) {

                    loadInterventionHistory(
                        scholarId
                    );

                }

            }
        );

    }


    /*
    |---------------------------------------------------------
    | CLOSE INTERVENTION HISTORY
    |---------------------------------------------------------
    */

    const closeHistoryButton =
        document.getElementById(
            "closeInterventionModal"
        );


    if (closeHistoryButton) {

        closeHistoryButton.addEventListener(
            "click",
            function () {

                const modal =
                    document.getElementById(
                        "interventionModal"
                    );


                if (modal) {

                    modal.classList.remove(
                        "active"
                    );

                }

            }
        );

    }

}


/* =========================================================
   LOAD INTERVENTION HISTORY
========================================================= */

async function loadInterventionHistory(
    scholarId
) {

    const modal =
        document.getElementById(
            "interventionModal"
        );


    const history =
        document.getElementById(
            "interventionHistory"
        );


    if (
        !modal ||
        !history
    ) {

        return;

    }


    /*
    |---------------------------------------------------------
    | SAVE CURRENT SCHOLAR ID
    |---------------------------------------------------------
    */

    modal.dataset.scholarId =
        scholarId;


    history.innerHTML = `
        <div class="empty-state">

            <i class="fa-solid fa-spinner fa-spin"></i>

            <p>
                Loading intervention history...
            </p>

        </div>
    `;


    modal.classList.add(
        "active"
    );


    try {

        /*
        |-----------------------------------------------------
        | GET SCHOLAR
        |-----------------------------------------------------
        */

        const response =
            await fetch(
                `../php/get-scholar.php?id=${encodeURIComponent(
                    scholarId
                )}`
            );


        if (!response.ok) {

            throw new Error(
                "Unable to load intervention history."
            );

        }


        const data =
            await response.json();


        if (
            !data.success ||
            !data.scholar
        ) {

            throw new Error(
                data.message ||
                "Unable to load intervention history."
            );

        }


        /*
        |-----------------------------------------------------
        | GET INTERVENTIONS
        |-----------------------------------------------------
        */

        const interventions =
            Array.isArray(
                data.scholar.interventions
            )
                ? data.scholar.interventions
                : [];


        /*
        |-----------------------------------------------------
        | UPDATE LOCAL CACHE
        |-----------------------------------------------------
        */

        scholarInterventions[
            scholarId
        ] =
            interventions;


        /*
        |-----------------------------------------------------
        | NO HISTORY
        |-----------------------------------------------------
        */

        if (
            interventions.length === 0
        ) {

            history.innerHTML = `
                <div class="empty-state">

                    <i class="fa-solid fa-clipboard-check"></i>

                    <p>
                        No intervention history.
                    </p>

                    <small>
                        No intervention records have
                        been recorded for this scholar yet.
                    </small>

                </div>
            `;

            return;

        }


        /*
        |-----------------------------------------------------
        | SORT NEWEST FIRST
        |-----------------------------------------------------
        */

        const sortedInterventions =
            [
                ...interventions
            ].sort(
                (a, b) => {

                    const dateA =
                        new Date(
                            a.intervention_date ||
                            a.created_at ||
                            0
                        ).getTime();


                    const dateB =
                        new Date(
                            b.intervention_date ||
                            b.created_at ||
                            0
                        ).getTime();


                    return dateB - dateA;

                }
            );


        /*
        |-----------------------------------------------------
        | BUILD HISTORY TABLE
        |-----------------------------------------------------
        */

        history.innerHTML = `

            <div class="intervention-history-table-wrapper">

                <table class="intervention-history-table">

                    <colgroup>

                        <col style="width:25%;">

                        <col style="width:50%;">

                        <col style="width:25%;">

                    </colgroup>


                    <thead>

                        <tr>

                            <th>
                                Date
                            </th>

                            <th>
                                Intervention Type
                            </th>

                            <th>
                                Action
                            </th>

                        </tr>

                    </thead>


                    <tbody>

                        ${sortedInterventions
                            .map(
                                (intervention, index) =>
                                    createInterventionHistoryItem(
                                        intervention,
                                        index
                                    )
                            )
                            .join("")}

                    </tbody>

                </table>

            </div>

        `;


    } catch (error) {

        console.error(
            "Intervention history error:",
            error
        );


        history.innerHTML = `
            <div class="empty-state">

                <i class="fa-solid fa-triangle-exclamation"></i>

                <p>
                    Unable to load intervention history.
                </p>

                <small>
                    ${escapeHTML(
                        error.message
                    )}
                </small>

            </div>
        `;

    }

}


/* =========================================================
   CREATE INTERVENTION HISTORY TABLE ROW
========================================================= */

function createInterventionHistoryItem(
    intervention,
    index
) {

    const interventionType =
        intervention.intervention ||
        "Intervention";


    const interventionDate =
        intervention.intervention_date ||
        intervention.created_at;


    return `
        <tr>

            <!-- DATE -->

            <td>

                <span class="history-date">

                    ${escapeHTML(
                        formatDate(
                            interventionDate
                        )
                    )}

                </span>

            </td>


            <!-- INTERVENTION TYPE -->

            <td>

                <div class="history-intervention-type">

                    <span class="history-type-icon">

                        <i class="fa-solid fa-hand-holding-heart"></i>

                    </span>


                    <strong>

                        ${escapeHTML(
                            interventionType
                        )}

                    </strong>

                </div>

            </td>


            <!-- ACTION -->

            <td>

                <button
                    type="button"
                    class="history-view-btn"
                    onclick="viewInterventionDetails(${index})"
                    title="View Intervention"
                >

                    View

                </button>

            </td>

        </tr>
    `;

}


/* =========================================================
   VIEW INTERVENTION DETAILS
========================================================= */

function viewInterventionDetails(
    interventionIndex
) {

    /*
    |---------------------------------------------------------
    | GET CURRENT HISTORY MODAL
    |---------------------------------------------------------
    */

    const historyModal =
        document.getElementById(
            "interventionModal"
        );


    if (!historyModal) {

        return;

    }


    /*
    |---------------------------------------------------------
    | GET CURRENT SCHOLAR
    |---------------------------------------------------------
    */

    const scholarId =
        historyModal.dataset.scholarId ||
        "";


    if (!scholarId) {

        return;

    }


    /*
    |---------------------------------------------------------
    | GET INTERVENTIONS
    |---------------------------------------------------------
    */

    const interventions =
        getScholarInterventions(
            scholarId
        );


    /*
    |---------------------------------------------------------
    | SORT SAME AS HISTORY
    |---------------------------------------------------------
    */

    const sortedInterventions =
        [
            ...interventions
        ].sort(
            (a, b) => {

                const dateA =
                    new Date(
                        a.intervention_date ||
                        a.created_at ||
                        0
                    ).getTime();


                const dateB =
                    new Date(
                        b.intervention_date ||
                        b.created_at ||
                        0
                    ).getTime();


                return dateB - dateA;

            }
        );


    /*
    |---------------------------------------------------------
    | GET SELECTED INTERVENTION
    |---------------------------------------------------------
    */

    const intervention =
        sortedInterventions[
            interventionIndex
        ];


    if (!intervention) {

        return;

    }


    /*
    |---------------------------------------------------------
    | DETAILS
    |---------------------------------------------------------
    */

    const interventionType =
        intervention.intervention ||
        "Intervention";


    const interventionMode =
        intervention.intervention_mode ||
        "—";


    const interventionDate =
        intervention.intervention_date ||
        intervention.created_at;


    const concerns =
        intervention.concerns ||
        "No concerns recorded.";


    const remarks =
        intervention.remarks ||
        "No remarks provided.";


    /*
    |---------------------------------------------------------
    | FOLLOW-UP DATE
    |---------------------------------------------------------
    */

    const followUpDate =
        intervention.follow_up_date ||
        "";


    /*
    |---------------------------------------------------------
    | CREATE DETAIL MODAL
    |---------------------------------------------------------
    */

    let detailModal =
        document.getElementById(
            "interventionDetailModal"
        );


    if (!detailModal) {

        detailModal =
            document.createElement(
                "div"
            );


        detailModal.id =
            "interventionDetailModal";


        detailModal.className =
            "modal intervention-detail-modal";


        document.body.appendChild(
            detailModal
        );

    }


    /*
    |---------------------------------------------------------
    | READ-ONLY CONTENT
    |---------------------------------------------------------
    */

    detailModal.innerHTML = `

        <div class="modal-content">

            <div class="modal-header">

                <div>

                    <h2>
                        Intervention Details
                    </h2>

                    <p>
                        View the complete intervention record.
                    </p>

                </div>


                <button
                    type="button"
                    class="close-modal"
                    onclick="closeInterventionDetails()"
                    title="Close"
                >

                    <i class="fa-solid fa-xmark"></i>

                </button>

            </div>


            <div class="modal-body">

                <div class="profile-grid">

                    <div class="form-group">

                        <label>
                            Intervention Type
                        </label>

                        <div class="readonly-detail">

                            ${escapeHTML(
                                interventionType
                            )}

                        </div>

                    </div>


                    <div class="form-group">

                        <label>
                            Intervention Mode
                        </label>

                        <div class="readonly-detail">

                            ${escapeHTML(
                                interventionMode
                            )}

                        </div>

                    </div>


                    <div class="form-group">

                        <label>
                            Date
                        </label>

                        <div class="readonly-detail">

                            ${escapeHTML(
                                formatDate(
                                    interventionDate
                                )
                            )}

                        </div>

                    </div>


                    <div class="form-group">

                        <label>
                            Follow-Up Schedule
                        </label>

                        <div class="readonly-detail">

                            ${escapeHTML(
                                followUpDate
                                    ? formatDate(
                                        followUpDate
                                    )
                                    : "No follow-up scheduled."
                            )}

                        </div>

                    </div>


                    <div class="form-group full-width">

                        <label>
                            Concerns
                        </label>

                        <div class="readonly-detail readonly-text">

                            ${escapeHTML(
                                concerns
                            )}

                        </div>

                    </div>


                    <div class="form-group full-width">

                        <label>
                            Remarks
                        </label>

                        <div class="readonly-detail readonly-text">

                            ${escapeHTML(
                                remarks
                            )}

                        </div>

                    </div>

                </div>

            </div>


            <div class="modal-footer">

                <button
                    type="button"
                    class="cancel-btn"
                    onclick="closeInterventionDetails()"
                >

                    Close

                </button>

            </div>

        </div>

    `;


    detailModal.classList.add(
        "active"
    );

}


/* =========================================================
   CLOSE INTERVENTION DETAILS
========================================================= */

function closeInterventionDetails() {

    const detailModal =
        document.getElementById(
            "interventionDetailModal"
        );


    if (!detailModal) {

        return;

    }


    detailModal.classList.remove(
        "active"
    );

}


/* =========================================================
   SET TEXT HELPER
========================================================= */

function setText(
    elementId,
    value
) {

    const element =
        document.getElementById(
            elementId
        );


    if (!element) {
        return;
    }


    element.textContent =
        value === null ||
        value === undefined ||
        value === ""
            ? "—"
            : value;

}


/* =========================================================
   DATE FORMAT
========================================================= */

function formatDate(
    dateValue
) {

    if (!dateValue) {
        return "—";
    }


    const date =
        new Date(
            dateValue
        );


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return dateValue;

    }


    return date.toLocaleDateString(
        "en-US",
        {
            year: "numeric",
            month: "short",
            day: "numeric"
        }
    );

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(
    value
) {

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
   REFRESH SCHOLARS
========================================================= */

function refreshScholars() {

    loadScholars();

}


/* =========================================================
   DATABASE UPDATE LISTENER
========================================================= */

window.addEventListener(
    "storage",
    function (event) {

        if (
            event.key ===
            "scholarDatabaseUpdated"
        ) {

            console.log(
                "Scholar database updated. Reloading Intervention scholars..."
            );


            loadScholars();

        }


        if (
            event.key ===
            "interventionDatabaseUpdated"
        ) {

            console.log(
                "Intervention database updated. Reloading Intervention data..."
            );


            loadScholars();

        }

    }
);


/* =========================================================
   ESC KEY
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key !== "Escape"
        ) {

            return;

        }


        closeScholarModal();
        closeInterventionModal();
        closeInterventionDetails();


        const interventionModal =
            document.getElementById(
                "interventionModal"
            );


        if (interventionModal) {

            interventionModal.classList.remove(
                "active"
            );

        }

    }
);