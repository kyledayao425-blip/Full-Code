"use strict";

/* =========================================================
   JPIC.IDC
   STAFF ACADEMICS JAVASCRIPT
   CLEAN + DATABASE CONNECTED VERSION
========================================================= */


/* =========================================================
   CONFIGURATION
========================================================= */

const ACADEMIC_ENDPOINT =
    "../php/academic-monitoring.php";

const HISTORY_ENDPOINT =
    "../php/monitoring-history.php";

const UPDATE_ENDPOINT =
    "../php/update-academic.php";

const GET_SCHOLAR_ENDPOINT =
    "../php/get-scholar.php";

const ACADEMIC_PER_PAGE = 5;


/* =========================================================
   STATE
========================================================= */

let academicRecords = [];

let academicFilteredRecords = [];

let academicPage = 1;

let selectedAcademicScholar = null;

let academicHistoryCache = [];

let originalAcademicModalBody = "";

let originalAcademicModalFooter = "";

let academicModalInitialized = false;


/* =========================================================
   PAGE START
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    async function () {

        console.log(
            "========================================"
        );

        console.log(
            "JPIC.IDC STAFF ACADEMICS STARTED"
        );

        console.log(
            "========================================"
        );

        injectAcademicHistoryStyles();

        await initializeAcademicPage();

    }
);


/* =========================================================
   INITIALIZE PAGE
========================================================= */

async function initializeAcademicPage() {

    setupAcademicDate();

    setupAcademicSearch();

    setupAcademicFilters();

    setupAcademicPagination();

    setupAcademicRefresh();

    setupAcademicFilterButton();

    setupAcademicAcknowledge();

    setupAcademicTableClick();

    setupAcademicModalControls();

    await loadAcademicRecords();

    console.log(
        "Academic Page Initialization Complete"
    );

}


/* =========================================================
   DATE
========================================================= */

function setupAcademicDate() {

    const dateElement =
        document.getElementById(
            "academicDate"
        );

    if (!dateElement) {
        return;
    }

    const now =
        new Date();

    const formattedDate =
        now.toLocaleDateString(
            "en-PH",
            {
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        );

    dateElement.innerHTML = `
        <option>
            ${escapeHTML(formattedDate)}
        </option>
    `;

}


/* =========================================================
   LOAD ACADEMIC RECORDS
========================================================= */

async function loadAcademicRecords() {

    const tableBody =
        document.getElementById(
            "academicTableBody"
        );

    if (!tableBody) {

        console.error(
            "#academicTableBody NOT FOUND"
        );

        return;

    }


    tableBody.innerHTML = `
        <tr>
            <td
                colspan="6"
                class="loading-row"
            >
                <i class="fa-solid fa-spinner fa-spin"></i>
                Loading academic records...
            </td>
        </tr>
    `;


    try {

        const response =
            await fetch(
                `${ACADEMIC_ENDPOINT}?_=${Date.now()}`,
                {
                    method: "GET",
                    cache: "no-store",
                    headers: {
                        "Accept":
                            "application/json"
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }


        const data =
            await response.json();


        console.log(
            "ACADEMIC API RESPONSE:",
            data
        );


        if (
            data.success !== true
        ) {

            throw new Error(
                data.message ||
                "Unable to load academic records."
            );

        }


        academicRecords =
            Array.isArray(
                data.scholars
            )
                ? data.scholars
                : [];


        academicFilteredRecords =
            [
                ...academicRecords
            ];


        academicPage = 1;


        updateAcademicStatistics();

        renderAcademicTable();


    }

    catch (error) {

        console.error(
            "ACADEMIC LOAD ERROR:",
            error
        );


        tableBody.innerHTML = `
            <tr>
                <td
                    colspan="6"
                    class="empty-row"
                >

                    <i
                        class="fa-solid fa-triangle-exclamation"
                    ></i>

                    <strong>
                        Unable to load academic records.
                    </strong>

                    <span>
                        ${escapeHTML(
                            error.message
                        )}
                    </span>

                    <button
                        type="button"
                        onclick="loadAcademicRecords()"
                    >
                        Try Again
                    </button>

                </td>
            </tr>
        `;


        updateAcademicStatistics();

    }

}


/* =========================================================
   RENDER TABLE
========================================================= */

function renderAcademicTable() {

    const tableBody =
        document.getElementById(
            "academicTableBody"
        );

    if (!tableBody) {
        return;
    }


    const total =
        academicFilteredRecords.length;


    const totalPages =
        Math.max(
            1,
            Math.ceil(
                total /
                ACADEMIC_PER_PAGE
            )
        );


    if (
        academicPage >
        totalPages
    ) {

        academicPage =
            totalPages;

    }


    const start =
        (
            academicPage - 1
        ) *
        ACADEMIC_PER_PAGE;


    const end =
        start +
        ACADEMIC_PER_PAGE;


    const pageRecords =
        academicFilteredRecords.slice(
            start,
            end
        );


    if (
        pageRecords.length === 0
    ) {

        tableBody.innerHTML = `
            <tr>
                <td
                    colspan="6"
                    class="empty-row"
                >

                    <i
                        class="fa-solid fa-user-graduate"
                    ></i>

                    No academic records found.

                </td>
            </tr>
        `;

    }

    else {

        tableBody.innerHTML =
            pageRecords
                .map(
                    function (scholar) {

                        return createAcademicRow(
                            scholar
                        );

                    }
                )
                .join("");

    }


    updateAcademicPagination(
        total,
        totalPages
    );

}


/* =========================================================
   CREATE TABLE ROW
========================================================= */

function createAcademicRow(
    scholar
) {

    const fullName =
        [
            scholar.first_name,
            scholar.middle_name,
            scholar.last_name
        ]
        .filter(Boolean)
        .join(" ");


    const name =
        fullName ||
        "Unnamed Scholar";


    const scholarID =
        scholar.scholar_id ||
        "No ID";


    const school =
        scholar.school_name ||
        "Not provided";


    const grade =
        scholar.grade_year ||
        "Not provided";


    const average =
        scholar.average_grade ||
        "—";


    const status =
        scholar.academic_status ||
        "Pending";


    const photo =
        getAcademicPhoto(
            scholar.photo
        );


    const statusClass =
        getStatusClass(
            status
        );


    return `
        <tr>

            <td>

                <div class="scholar">

                    <img
                        src="${escapeAttribute(photo)}"
                        alt="Scholar"
                        onerror="this.src='../image/JPIC.IDC LOGO.png'"
                    >

                    <div>

                        <h4>
                            ${escapeHTML(name)}
                        </h4>

                        <span>
                            ${escapeHTML(scholarID)}
                        </span>

                    </div>

                </div>

            </td>


            <td>
                ${escapeHTML(school)}
            </td>


            <td>
                ${escapeHTML(grade)}
            </td>


            <td>
                <span class="${statusClass} academic-gpa-value">
                    ${escapeHTML(average)}
                </span>
            </td>


            <td>

                <span class="status">
                    ${escapeHTML(status)}
                </span>

            </td>


            <td>

                <button
                    type="button"
                    class="academic-action"
                    data-id="${Number(
                        scholar.id
                    )}"
                    aria-label="View academic record"
                    title="View Academic Record"
                >

                    <i
                        class="fa-solid fa-ellipsis-vertical"
                    ></i>

                </button>

            </td>

        </tr>
    `;

}


/* =========================================================
   SEARCH
========================================================= */

function setupAcademicSearch() {

    const searchInput =
        document.getElementById(
            "academicSearch"
        );

    if (!searchInput) {
        return;
    }


    searchInput.addEventListener(
        "input",
        applyAcademicFilters
    );

}


/* =========================================================
   FILTERS
========================================================= */

function setupAcademicFilters() {

    const statusFilter =
        document.getElementById(
            "academicStatusFilter"
        );


    const levelFilter =
        document.getElementById(
            "academicLevelFilter"
        );


    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            applyAcademicFilters
        );

    }


    if (levelFilter) {

        levelFilter.addEventListener(
            "change",
            applyAcademicFilters
        );

    }

}


/* =========================================================
   APPLY FILTERS
========================================================= */

function applyAcademicFilters() {

    const searchInput =
        document.getElementById(
            "academicSearch"
        );


    const statusFilter =
        document.getElementById(
            "academicStatusFilter"
        );


    const levelFilter =
        document.getElementById(
            "academicLevelFilter"
        );


    const keyword =
        String(
            searchInput?.value ||
            ""
        )
        .trim()
        .toLowerCase();


    const selectedStatus =
        String(
            statusFilter?.value ||
            ""
        )
        .trim()
        .toLowerCase();


    const selectedLevel =
        String(
            levelFilter?.value ||
            ""
        )
        .trim()
        .toLowerCase();


    academicFilteredRecords =
        academicRecords.filter(
            function (scholar) {

                const name =
                    [
                        scholar.first_name,
                        scholar.middle_name,
                        scholar.last_name
                    ]
                    .filter(Boolean)
                    .join(" ")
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


                const scholarStatus =
                    String(
                        scholar.academic_status ||
                        ""
                    )
                    .toLowerCase();


                const scholarLevel =
                    String(
                        scholar.school_level ||
                        ""
                    )
                    .toLowerCase();


                const searchMatch =
                    !keyword ||
                    name.includes(keyword) ||
                    scholarID.includes(keyword) ||
                    school.includes(keyword);


                const statusMatch =
                    !selectedStatus ||
                    scholarStatus === selectedStatus;


                const levelMatch =
                    !selectedLevel ||
                    scholarLevel === selectedLevel;


                return (
                    searchMatch &&
                    statusMatch &&
                    levelMatch
                );

            }
        );


    academicPage = 1;


    renderAcademicTable();

}


/* =========================================================
   REFRESH
========================================================= */

function setupAcademicRefresh() {

    const refreshButton =
        document.getElementById(
            "refreshAcademics"
        );


    if (!refreshButton) {
        return;
    }


    refreshButton.addEventListener(
        "click",
        async function () {

            const originalHTML =
                refreshButton.innerHTML;


            refreshButton.disabled =
                true;


            refreshButton.innerHTML = `
                <i
                    class="fa-solid fa-spinner fa-spin"
                ></i>

                Refreshing
            `;


            try {

                await loadAcademicRecords();

            }

            finally {

                refreshButton.disabled =
                    false;

                refreshButton.innerHTML =
                    originalHTML;

            }

        }
    );

}


/* =========================================================
   FILTER BUTTON
========================================================= */

function setupAcademicFilterButton() {

    const button =
        document.getElementById(
            "filterButton"
        );


    if (!button) {
        return;
    }


    button.addEventListener(
        "click",
        function () {

            const statusFilter =
                document.getElementById(
                    "academicStatusFilter"
                );


            if (statusFilter) {

                statusFilter.focus();

            }

        }
    );

}


/* =========================================================
   PAGINATION
========================================================= */

function setupAcademicPagination() {

    const previous =
        document.getElementById(
            "previousPage"
        );


    const next =
        document.getElementById(
            "nextPage"
        );


    if (previous) {

        previous.addEventListener(
            "click",
            function () {

                if (
                    academicPage > 1
                ) {

                    academicPage--;

                    renderAcademicTable();

                }

            }
        );

    }


    if (next) {

        next.addEventListener(
            "click",
            function () {

                const totalPages =
                    Math.max(
                        1,
                        Math.ceil(
                            academicFilteredRecords.length /
                            ACADEMIC_PER_PAGE
                        )
                    );


                if (
                    academicPage <
                    totalPages
                ) {

                    academicPage++;

                    renderAcademicTable();

                }

            }
        );

    }

}


/* =========================================================
   PAGINATION UI
========================================================= */

function updateAcademicPagination(
    total,
    totalPages
) {

    const info =
        document.getElementById(
            "academicTableInfo"
        );


    const pageNumber =
        document.getElementById(
            "academicPageNumber"
        );


    const previous =
        document.getElementById(
            "previousPage"
        );


    const next =
        document.getElementById(
            "nextPage"
        );


    if (info) {

        if (
            total === 0
        ) {

            info.textContent =
                "No records";

        }

        else {

            const start =
                (
                    (academicPage - 1) *
                    ACADEMIC_PER_PAGE
                ) + 1;


            const end =
                Math.min(
                    academicPage *
                    ACADEMIC_PER_PAGE,
                    total
                );


            info.textContent =
                `Showing ${start} to ${end} of ${total} records`;

        }

    }


    if (pageNumber) {

        pageNumber.textContent =
            `${academicPage} / ${totalPages}`;

    }


    if (previous) {

        previous.disabled =
            academicPage <= 1;

    }


    if (next) {

        next.disabled =
            academicPage >= totalPages;

    }

}


/* =========================================================
   STATISTICS
========================================================= */

function updateAcademicStatistics() {

    const totalEvaluated =
        document.getElementById(
            "totalEvaluated"
        );


    const academicWarning =
        document.getElementById(
            "academicWarning"
        );


    const pendingGrade =
        document.getElementById(
            "pendingGrade"
        );


    const total =
        academicRecords.length;


    const warnings =
        academicRecords.filter(
            function (scholar) {

                const status =
                    String(
                        scholar.academic_status ||
                        ""
                    )
                    .toLowerCase();


                return (
                    status.includes("review") ||
                    status.includes("warning") ||
                    status.includes("probation") ||
                    status.includes("hold")
                );

            }
        ).length;


    const pending =
        academicRecords.filter(
            function (scholar) {

                const average =
                    String(
                        scholar.average_grade ||
                        ""
                    )
                    .trim();


                return (
                    average === ""
                );

            }
        ).length;


    if (totalEvaluated) {

        totalEvaluated.textContent =
            total;

    }


    if (academicWarning) {

        academicWarning.textContent =
            warnings;

    }


    if (pendingGrade) {

        pendingGrade.textContent =
            pending;

    }

}


/* =========================================================
   TABLE ACTION
========================================================= */

function setupAcademicTableClick() {

    const tableBody =
        document.getElementById(
            "academicTableBody"
        );


    if (!tableBody) {
        return;
    }


    /*
     * Event delegation is intentional.
     *
     * The table rows are recreated every time
     * the user searches, filters or changes page.
     */

    tableBody.addEventListener(
        "click",
        function (event) {

            const button =
                event.target.closest(
                    ".academic-action"
                );


            if (!button) {
                return;
            }


            const databaseID =
                Number(
                    button.dataset.id
                );


            if (!databaseID) {

                console.error(
                    "Invalid scholar database ID."
                );

                return;

            }


            openAcademicRecord(
                databaseID
            );

        }
    );

}


/* =========================================================
   OPEN ACADEMIC RECORD
========================================================= */

async function openAcademicRecord(
    databaseID
) {

    try {

        showAcademicModal();

        showAcademicModalLoading();


        const response =
            await fetch(
                `${GET_SCHOLAR_ENDPOINT}?id=${encodeURIComponent(
                    databaseID
                )}&_=${Date.now()}`,
                {
                    method: "GET",
                    cache: "no-store",
                    headers: {
                        "Accept":
                            "application/json"
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }


        const data =
            await response.json();


        console.log(
            "GET SCHOLAR RESPONSE:",
            data
        );


        if (
            data.success !== true
        ) {

            throw new Error(
                data.message ||
                "Unable to load scholar."
            );

        }


        if (
            !data.scholar
        ) {

            throw new Error(
                "Scholar information was not returned."
            );

        }


        selectedAcademicScholar =
            data.scholar;


        restoreAcademicModalBase();


        fillAcademicModal(
            selectedAcademicScholar
        );


        await loadAcademicHistory(
            Number(
                selectedAcademicScholar.id ||
                databaseID
            )
        );

    }

    catch (error) {

        console.error(
            "OPEN ACADEMIC RECORD ERROR:",
            error
        );


        hideAcademicModal();


        alert(
            error.message
        );

    }

}


/* =========================================================
   SHOW MODAL
========================================================= */

function showAcademicModal() {

    const modal =
        document.getElementById(
            "academicModal"
        );


    if (!modal) {
        return;
    }


    modal.classList.add(
        "active"
    );


    document.body.classList.add(
        "academic-modal-open"
    );

}


/* =========================================================
   HIDE MODAL
========================================================= */

function hideAcademicModal() {

    const modal =
        document.getElementById(
            "academicModal"
        );


    if (!modal) {
        return;
    }


    modal.classList.remove(
        "active"
    );


    document.body.classList.remove(
        "academic-modal-open"
    );


    selectedAcademicScholar =
        null;


    academicHistoryCache =
        [];

}


/* =========================================================
   MODAL LOADING
========================================================= */

function showAcademicModalLoading() {

    const body =
        document.querySelector(
            "#academicModal .academic-modal-body"
        );


    if (!body) {
        return;
    }


    body.innerHTML = `
        <div
            class="academic-history-loading"
        >

            <i
                class="fa-solid fa-spinner fa-spin"
            ></i>

            Loading academic record...

        </div>
    `;

}


/* =========================================================
   SAVE ORIGINAL MODAL
========================================================= */

function saveOriginalAcademicModal() {

    const modal =
        document.getElementById(
            "academicModal"
        );


    if (!modal) {
        return;
    }


    const body =
        modal.querySelector(
            ".academic-modal-body"
        );


    const footer =
        modal.querySelector(
            ".academic-modal-footer"
        );


    if (
        body &&
        originalAcademicModalBody === ""
    ) {

        originalAcademicModalBody =
            body.innerHTML;

    }


    if (
        footer &&
        originalAcademicModalFooter === ""
    ) {

        originalAcademicModalFooter =
            footer.innerHTML;

    }

}


/* =========================================================
   RESTORE BASE MODAL
========================================================= */

function restoreAcademicModalBase() {

    const modal =
        document.getElementById(
            "academicModal"
        );


    if (!modal) {
        return;
    }


    saveOriginalAcademicModal();


    const body =
        modal.querySelector(
            ".academic-modal-body"
        );


    const footer =
        modal.querySelector(
            ".academic-modal-footer"
        );


    if (
        body &&
        originalAcademicModalBody !== ""
    ) {

        body.innerHTML =
            originalAcademicModalBody;

    }


    if (
        footer &&
        originalAcademicModalFooter !== ""
    ) {

        footer.innerHTML =
            originalAcademicModalFooter;

    }


    /*
     * Because body/footer may have been replaced,
     * the buttons need their listeners attached again.
     */

    setupAcademicModalControls();

}


/* =========================================================
   MODAL CONTROLS
========================================================= */

function setupAcademicModalControls() {

    const modal =
        document.getElementById(
            "academicModal"
        );


    if (!modal) {

        console.warn(
            "#academicModal NOT FOUND"
        );

        return;

    }


    saveOriginalAcademicModal();


    const closeButton =
        document.getElementById(
            "academicModalClose"
        );


    const cancelButton =
        document.getElementById(
            "academicModalCancel"
        );


    const editButton =
        document.getElementById(
            "academicEditButton"
        );


    /*
     * Use onclick instead of addEventListener here.
     *
     * This prevents duplicate listeners when the
     * modal HTML is restored.
     */

    if (closeButton) {

        closeButton.onclick =
            function (event) {

                event.preventDefault();

                hideAcademicModal();

            };

    }


    if (cancelButton) {

        cancelButton.onclick =
            function (event) {

                event.preventDefault();

                hideAcademicModal();

            };

    }


    if (editButton) {

        editButton.onclick =
            function (event) {

                event.preventDefault();


                if (
                    !selectedAcademicScholar
                ) {

                    console.error(
                        "No scholar selected for editing."
                    );

                    return;

                }


                openAcademicEditMode(
                    selectedAcademicScholar
                );

            };

    }


    /*
     * Do not attach the outside-click listener
     * repeatedly.
     */

    if (
        !academicModalInitialized
    ) {

        modal.addEventListener(
            "click",
            function (event) {

                if (
                    event.target === modal
                ) {

                    hideAcademicModal();

                }

            }
        );


        document.addEventListener(
            "keydown",
            function (event) {

                if (
                    event.key === "Escape"
                ) {

                    const activeModal =
                        document.getElementById(
                            "academicModal"
                        );


                    if (
                        activeModal &&
                        activeModal.classList.contains(
                            "active"
                        )
                    ) {

                        hideAcademicModal();

                    }

                }

            }
        );


        academicModalInitialized =
            true;

    }

}


/* =========================================================
   FILL CURRENT ACADEMIC MODAL
========================================================= */

function fillAcademicModal(
    scholar
) {

    if (!scholar) {
        return;
    }


    const fullName =
        getScholarFullName(
            scholar
        );


    setText(
        "academicModalName",
        fullName ||
        "Unnamed Scholar"
    );


    setText(
        "academicModalScholarID",
        scholar.scholar_id ||
        "No Scholar ID"
    );


    setText(
        "academicModalSchool",
        scholar.school_name ||
        "Not provided"
    );


    setText(
        "academicModalLevel",
        scholar.school_level ||
        "Not provided"
    );


    setText(
        "academicModalGrade",
        scholar.grade_year ||
        "Not provided"
    );


    setText(
        "academicModalAverage",
        scholar.average_grade ||
        "Pending"
    );


    setText(
        "academicModalStatus",
        scholar.academic_status ||
        "Pending"
    );


    setText(
        "academicModalTarget",
        scholar.target_grade ||
        "Not provided"
    );


    setText(
        "academicModalProblem",
        scholar.study_problem ||
        "No study problem recorded."
    );


    setText(
        "academicModalReason",
        scholar.study_reason ||
        "No study reason recorded."
    );


    const photo =
        document.getElementById(
            "academicModalPhoto"
        );


    if (photo) {

        photo.src =
            getAcademicPhoto(
                scholar.photo
            );

        photo.onerror =
            function () {

                this.src =
                    "../image/JPIC.IDC LOGO.png";

            };

    }


    const editButton =
        document.getElementById(
            "academicEditButton"
        );


    if (editButton) {

        editButton.dataset.scholarId =
            Number(
                scholar.id
            );

    }

}


/* =========================================================
   OPEN EDIT MODE
========================================================= */

function openAcademicEditMode(
    scholar
) {

    if (!scholar) {

        console.error(
            "Cannot enter edit mode: no scholar."
        );

        return;

    }


    selectedAcademicScholar =
        scholar;


    const modal =
        document.getElementById(
            "academicModal"
        );


    if (!modal) {
        return;
    }


    const body =
        modal.querySelector(
            ".academic-modal-body"
        );


    const footer =
        modal.querySelector(
            ".academic-modal-footer"
        );


    if (!body || !footer) {

        console.error(
            "Academic modal body/footer missing."
        );

        return;

    }


    const fullName =
        getScholarFullName(
            scholar
        );


    body.innerHTML = `

        <form
            id="academicEditForm"
            class="academic-edit-form"
        >

            <input
                type="hidden"
                name="database_id"
                value="${Number(
                    scholar.id
                )}"
            >


            <div
                class="academic-edit-section"
            >

                <div
                    class="academic-edit-heading"
                >

                    <div>

                        <span>
                            Scholar Information
                        </span>

                        <h3>
                            ${escapeHTML(
                                fullName ||
                                "Unnamed Scholar"
                            )}
                        </h3>

                        <p>
                            Update the scholar's current academic information.
                        </p>

                    </div>


                    <span
                        class="academic-edit-id"
                    >
                        ${escapeHTML(
                            scholar.scholar_id ||
                            "No ID"
                        )}
                    </span>

                </div>


                <div
                    class="academic-edit-grid"
                >


                    <div
                        class="academic-form-group"
                    >

                        <label>
                            School
                        </label>

                        <input
                            type="text"
                            name="school_name"
                            value="${escapeAttribute(
                                scholar.school_name
                            )}"
                            placeholder="Enter school name"
                        >

                    </div>


                    <div
                        class="academic-form-group"
                    >

                        <label>
                            School Level
                        </label>

                        <select
                            name="school_level"
                        >

                            <option
                                value=""
                            >
                                Select school level
                            </option>


                            <option
                                value="Elementary"
                                ${selectedOption(
                                    scholar.school_level,
                                    "Elementary"
                                )}
                            >
                                Elementary
                            </option>


                            <option
                                value="Junior High School"
                                ${selectedOption(
                                    scholar.school_level,
                                    "Junior High School"
                                )}
                            >
                                Junior High School
                            </option>


                            <option
                                value="Senior High School"
                                ${selectedOption(
                                    scholar.school_level,
                                    "Senior High School"
                                )}
                            >
                                Senior High School
                            </option>


                            <option
                                value="College"
                                ${selectedOption(
                                    scholar.school_level,
                                    "College"
                                )}
                            >
                                College
                            </option>

                        </select>

                    </div>


                    <div
                        class="academic-form-group"
                    >

                        <label>
                            Grade / Year Level
                        </label>

                        <input
                            type="text"
                            name="grade_year"
                            value="${escapeAttribute(
                                scholar.grade_year
                            )}"
                            placeholder="Example: Grade 5 / 4th Year"
                        >

                    </div>


                    <div
                        class="academic-form-group"
                    >

                        <label>
                            Average Grade
                        </label>

                        <input
                            type="text"
                            name="average_grade"
                            value="${escapeAttribute(
                                scholar.average_grade
                            )}"
                            placeholder="Example: 87 or 1.25"
                        >

                        <small>
                            Enter the scholar's current academic average.
                        </small>

                    </div>


                    <div
                        class="academic-form-group"
                    >

                        <label>
                            Academic Status
                        </label>

                        <select
                            name="academic_status"
                        >

                            <option
                                value="Active"
                                ${selectedOption(
                                    scholar.academic_status,
                                    "Active"
                                )}
                            >
                                Active
                            </option>


                            <option
                                value="For Review"
                                ${selectedOption(
                                    scholar.academic_status,
                                    "For Review"
                                )}
                            >
                                For Review
                            </option>


                            <option
                                value="On Hold"
                                ${selectedOption(
                                    scholar.academic_status,
                                    "On Hold"
                                )}
                            >
                                On Hold
                            </option>


                            <option
                                value="Pending"
                                ${selectedOption(
                                    scholar.academic_status,
                                    "Pending"
                                )}
                            >
                                Pending
                            </option>


                            <option
                                value="Inactive"
                                ${selectedOption(
                                    scholar.academic_status,
                                    "Inactive"
                                )}
                            >
                                Inactive
                            </option>

                        </select>

                    </div>


                    <div
                        class="academic-form-group"
                    >

                        <label>
                            Target Grade
                        </label>

                        <input
                            type="text"
                            name="target_grade"
                            value="${escapeAttribute(
                                scholar.target_grade
                            )}"
                            placeholder="Example: 91 and Above"
                        >

                    </div>


                    <div
                        class="academic-form-group academic-full"
                    >

                        <label>
                            Study Problem
                        </label>

                        <textarea
                            name="study_problem"
                            placeholder="Describe the academic problem..."
                        >${escapeHTML(
                            scholar.study_problem
                        )}</textarea>

                    </div>


                    <div
                        class="academic-form-group academic-full"
                    >

                        <label>
                            Study Reason / Intervention
                        </label>

                        <textarea
                            name="study_reason"
                            placeholder="Describe the reason or intervention..."
                        >${escapeHTML(
                            scholar.study_reason
                        )}</textarea>

                    </div>

                </div>

            </div>


            <div
                class="academic-edit-notice"
            >

                <i
                    class="fa-solid fa-clock-rotate-left"
                ></i>

                <div>

                    <strong>
                        Academic history is preserved.
                    </strong>

                    <br>

                    Saving this record updates the current
                    academic information and records the
                    change in monitoring history.

                </div>

            </div>

        </form>

    `;


    footer.innerHTML = `

        <button
            type="button"
            class="academic-secondary-button"
            id="academicEditCancel"
        >
            Cancel
        </button>


        <button
            type="submit"
            class="academic-primary-button"
            id="academicSaveChanges"
            form="academicEditForm"
        >

            <i
                class="fa-solid fa-floppy-disk"
            ></i>

            Save Changes

        </button>

    `;


    const cancelButton =
        document.getElementById(
            "academicEditCancel"
        );


    const form =
        document.getElementById(
            "academicEditForm"
        );


    if (cancelButton) {

        cancelButton.onclick =
            function () {

                restoreAcademicView();

            };

    }


    if (form) {

        form.addEventListener(
            "submit",
            saveAcademicRecord
        );

    }

}


/* =========================================================
   SAVE ACADEMIC RECORD
========================================================= */

async function saveAcademicRecord(
    event
) {

    event.preventDefault();


    if (!selectedAcademicScholar) {

        alert(
            "No scholar selected."
        );

        return;

    }


    const form =
        event.currentTarget;


    if (!form) {
        return;
    }


    const formData =
        new FormData(
            form
        );


    const payload = {

        database_id:
            Number(
                selectedAcademicScholar.id
            ),


        school_name:
            String(
                formData.get(
                    "school_name"
                ) || ""
            )
            .trim(),


        school_level:
            String(
                formData.get(
                    "school_level"
                ) || ""
            )
            .trim(),


        grade_year:
            String(
                formData.get(
                    "grade_year"
                ) || ""
            )
            .trim(),


        average_grade:
            String(
                formData.get(
                    "average_grade"
                ) || ""
            )
            .trim(),


        academic_status:
            String(
                formData.get(
                    "academic_status"
                ) ||
                "Pending"
            )
            .trim(),


        target_grade:
            String(
                formData.get(
                    "target_grade"
                ) || ""
            )
            .trim(),


        study_problem:
            String(
                formData.get(
                    "study_problem"
                ) || ""
            )
            .trim(),


        study_reason:
            String(
                formData.get(
                    "study_reason"
                ) || ""
            )
            .trim()

    };


    if (
        !payload.database_id
    ) {

        alert(
            "Invalid scholar database ID."
        );

        return;

    }


    const saveButton =
        document.getElementById(
            "academicSaveChanges"
        );


    const originalButtonHTML =
        saveButton
            ? saveButton.innerHTML
            : "";


    if (saveButton) {

        saveButton.disabled =
            true;


        saveButton.innerHTML = `
            <i
                class="fa-solid fa-spinner fa-spin"
            ></i>

            Saving...
        `;

    }


    try {

        console.log(
            "SAVING ACADEMIC RECORD:",
            payload
        );


        const response =
            await fetch(
                UPDATE_ENDPOINT,
                {
                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json",

                        "Accept":
                            "application/json"
                    },

                    body:
                        JSON.stringify(
                            payload
                        )
                }
            );


        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }


        const data =
            await response.json();


        console.log(
            "UPDATE ACADEMIC RESPONSE:",
            data
        );


        if (
            data.success !== true
        ) {

            throw new Error(
                data.message ||
                "Unable to update academic record."
            );

        }


        /*
         * Prefer the scholar returned by PHP.
         * This keeps the modal synchronized with
         * the actual database record.
         */

        if (
            data.scholar
        ) {

            selectedAcademicScholar =
                data.scholar;

        }

        else {

            /*
             * If the PHP endpoint does not return
             * the updated scholar, update the local
             * object using the submitted values.
             */

            selectedAcademicScholar = {

                ...selectedAcademicScholar,

                ...payload

            };

        }


        /*
         * Refresh table from database.
         */

        await loadAcademicRecords();


        /*
         * Restore the normal scholar modal.
         */

        restoreAcademicModalBase();


        fillAcademicModal(
            selectedAcademicScholar
        );


        /*
         * IMPORTANT:
         *
         * Reload history after saving so the
         * newest monitoring record immediately
         * appears.
         */

        await loadAcademicHistory(
            Number(
                selectedAcademicScholar.id
            )
        );


        alert(
            data.message ||
            "Academic record updated successfully."
        );

    }

    catch (error) {

        console.error(
            "SAVE ACADEMIC RECORD ERROR:",
            error
        );


        alert(
            error.message ||
            "Unable to save academic record."
        );

    }

    finally {

        if (saveButton) {

            saveButton.disabled =
                false;

            saveButton.innerHTML =
                originalButtonHTML;

        }

    }

}


/* =========================================================
   RELOAD SCHOLAR FROM DATABASE
========================================================= */

async function reloadAcademicScholar(
    scholarId
) {

    if (!scholarId) {

        throw new Error(
            "Invalid scholar ID."
        );

    }


    const response =
        await fetch(
            `${GET_SCHOLAR_ENDPOINT}?id=${encodeURIComponent(
                scholarId
            )}&_=${Date.now()}`,
            {
                method: "GET",
                cache: "no-store",
                headers: {
                    "Accept":
                        "application/json"
                }
            }
        );


    if (!response.ok) {

        throw new Error(
            `HTTP ${response.status}`
        );

    }


    const data =
        await response.json();


    if (
        data.success !== true ||
        !data.scholar
    ) {

        throw new Error(
            data.message ||
            "Unable to retrieve updated scholar."
        );

    }


    return data.scholar;

}


/* =========================================================
   RESTORE ACADEMIC VIEW
========================================================= */

function restoreAcademicView() {

    restoreAcademicModalBase();


    if (
        selectedAcademicScholar
    ) {

        fillAcademicModal(
            selectedAcademicScholar
        );


        loadAcademicHistory(
            selectedAcademicScholar.id
        );

    }

}


/* =========================================================
   ACKNOWLEDGE
========================================================= */

function setupAcademicAcknowledge() {

    const button =
        document.querySelector(
            ".announcement-card button"
        ) ||
        document.querySelector(
            ".acknowledge"
        );


    if (!button) {
        return;
    }


    button.addEventListener(
        "click",
        function () {

            button.textContent =
                "ACKNOWLEDGED";


            button.disabled =
                true;

        }
    );

}


/* =========================================================
   LOAD MONITORING HISTORY
========================================================= */

async function loadAcademicHistory(
    scholarId
) {

    const container =
        document.getElementById(
            "academicHistory"
        );


    const latestUpdate =
        document.getElementById(
            "academicLatestUpdate"
        );


    const latestDate =
        document.getElementById(
            "academicLatestUpdateDate"
        );


    const latestTitle =
        document.getElementById(
            "academicLatestUpdateTitle"
        );


    if (!container) {

        console.warn(
            "#academicHistory NOT FOUND"
        );

        return;

    }


    if (latestDate) {

        latestDate.textContent =
            "Loading latest update...";

    }


    if (latestTitle) {

        latestTitle.textContent =
            "Checking monitoring history...";

    }


    container.innerHTML = `
        <div
            class="academic-history-loading"
        >

            <i
                class="fa-solid fa-spinner fa-spin"
            ></i>

            Loading monitoring history...

        </div>
    `;


    try {

        const response =
            await fetch(
                `${HISTORY_ENDPOINT}?id=${encodeURIComponent(
                    scholarId
                )}&_=${Date.now()}`,
                {
                    method: "GET",
                    cache: "no-store",
                    headers: {
                        "Accept":
                            "application/json"
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                `HTTP ${response.status}`
            );

        }


        const data =
            await response.json();


        console.log(
            "ACADEMIC HISTORY:",
            data
        );


        if (
            data.success === false
        ) {

            throw new Error(
                data.message ||
                "Unable to load monitoring history."
            );

        }


        let history =
            Array.isArray(
                data.history
            )
                ? data.history
                : [];


        /*
         * Newest first.
         */

        history =
            history.sort(
                function (a, b) {

                    const dateA =
                        new Date(
                            a.created_at ||
                            a.date_created ||
                            a.created ||
                            0
                        );


                    const dateB =
                        new Date(
                            b.created_at ||
                            b.date_created ||
                            b.created ||
                            0
                        );


                    return dateB - dateA;

                }
            );


        academicHistoryCache =
            history;


        /*
         * Latest update.
         */

        updateAcademicLatestUpdate(
            history
        );


        if (
            latestUpdate
        ) {

            if (
                history.length > 0
            ) {

                latestUpdate.classList.add(
                    "has-update"
                );

            }

            else {

                latestUpdate.classList.remove(
                    "has-update"
                );

            }

        }


        /*
         * No history.
         */

        if (
            history.length === 0
        ) {

            container.innerHTML = `
                <div
                    class="academic-history-empty"
                >

                    <i
                        class="fa-solid fa-clock-rotate-left"
                    ></i>

                    <div>
                        No monitoring history recorded yet.
                    </div>

                </div>
            `;

            return;

        }


        /*
         * Render history.
         */

        container.innerHTML =
            history
                .map(
                    function (item, index) {

                        return createAcademicHistoryItem(
                            item,
                            index
                        );

                    }
                )
                .join("");


        setupHistoryViewButtons(
            container
        );

    }

    catch (error) {

        console.error(
            "HISTORY ERROR:",
            error
        );


        if (latestDate) {

            latestDate.textContent =
                "Unable to determine";

        }


        if (latestTitle) {

            latestTitle.textContent =
                "Monitoring history could not be loaded.";

        }


        container.innerHTML = `
            <div
                class="academic-history-error"
            >

                <i
                    class="fa-solid fa-triangle-exclamation"
                ></i>

                <div>

                    Unable to load monitoring history.

                    <small>
                        ${escapeHTML(
                            error.message
                        )}
                    </small>

                </div>

            </div>
        `;

    }

}


/* =========================================================
   LATEST UPDATE
========================================================= */

function updateAcademicLatestUpdate(
    history
) {

    const dateElement =
        document.getElementById(
            "academicLatestUpdateDate"
        );


    const titleElement =
        document.getElementById(
            "academicLatestUpdateTitle"
        );


    if (
        !dateElement ||
        !titleElement
    ) {

        return;

    }


    if (
        !Array.isArray(history) ||
        history.length === 0
    ) {

        dateElement.textContent =
            "No update recorded";


        titleElement.textContent =
            "No academic update recorded yet.";


        return;

    }


    const latest =
        history[0];


    dateElement.textContent =
        formatAcademicDate(
            latest.created_at ||
            latest.date_created ||
            latest.created
        );


    titleElement.textContent =
        latest.title ||
        latest.activity_type ||
        "Academic record updated.";

}


/* =========================================================
   CREATE HISTORY ITEM
========================================================= */

function createAcademicHistoryItem(
    item,
    index
) {

    const title =
        item.title ||
        "Academic Record Updated";


    const description =
        item.description ||
        "Academic record was updated.";


    const date =
        item.created_at ||
        item.date_created ||
        item.created;


    const formattedDate =
        date
            ? formatAcademicDate(date)
            : "Date not available";


    const hasPreviousRecord =
        parseHistoricalRecord(
            item.old_record
        ) !== null;


    return `
        <div
            class="academic-history-item"
        >

            <div
                class="academic-history-dot"
            >

                <i
                    class="fa-solid fa-check"
                ></i>

            </div>


            <div
                class="academic-history-content"
            >

                <div
                    class="academic-history-main"
                >

                    <strong>
                        ${escapeHTML(title)}
                    </strong>


                    <p>
                        ${escapeHTML(description)}
                    </p>


                    <small>

                        <i
                            class="fa-regular fa-clock"
                        ></i>

                        ${escapeHTML(
                            formattedDate
                        )}

                    </small>

                </div>


                <button
                    type="button"
                    class="academic-history-view"
                    data-history-index="${index}"
                    title="View previous academic record"
                >

                    <i
                        class="fa-solid fa-eye"
                    ></i>

                    View Record

                </button>

            </div>

        </div>
    `;

}


/* =========================================================
   ACADEMIC HISTORY — VIEW RECORD
   CLEAN SINGLE IMPLEMENTATION
========================================================= */

/*
 * IMPORTANT:
 * The history buttons are generated dynamically by
 * createAcademicHistoryItem(). Therefore we use ONE
 * delegated click listener on #academicHistory.
 *
 * Do NOT create another modal here. The HTML already
 * contains #academicHistoryModal.
 */

function setupHistoryViewButtons(container) {

    if (!container) {
        console.error(
            "View Record: #academicHistory was not found."
        );
        return;
    }

    /*
     * onclick is deliberately used here.
     * This replaces any previous handler instead of
     * stacking duplicate handlers.
     */
    container.onclick = function (event) {

        const button =
            event.target.closest(
                ".academic-history-view"
            );

        if (!button || !container.contains(button)) {
            return;
        }

        event.preventDefault();
        event.stopPropagation();

        const index =
            Number(
                button.getAttribute(
                    "data-history-index"
                )
            );

        console.log(
            "JPIC.IDC VIEW RECORD CLICK:",
            index
        );

        if (
            !Number.isInteger(index) ||
            index < 0
        ) {
            console.error(
                "View Record: invalid history index.",
                button.getAttribute(
                    "data-history-index"
                )
            );
            return;
        }

        if (
            !Array.isArray(
                academicHistoryCache
            )
        ) {
            console.error(
                "View Record: academicHistoryCache is not an array."
            );
            return;
        }

        const historyItem =
            academicHistoryCache[index];

        if (!historyItem) {
            console.error(
                "View Record: history item was not found.",
                {
                    index: index,
                    cache: academicHistoryCache
                }
            );
            return;
        }

        openAcademicHistoryRecord(
            historyItem
        );

    };

}


/*
 * Keep compatibility with any existing code that calls
 * setupAcademicHistoryClick().
 */
function setupAcademicHistoryClick() {

    setupHistoryViewButtons(
        document.getElementById(
            "academicHistory"
        )
    );

}


/* =========================================================
   OPEN HISTORY RECORD
========================================================= */

function openAcademicHistoryRecord(
    historyItem
) {

    console.log(
        "JPIC.IDC OPEN HISTORY RECORD:",
        historyItem
    );

    if (!historyItem) {
        console.error(
            "View Record: history item is missing."
        );
        return;
    }

    const modal =
        document.getElementById(
            "academicHistoryModal"
        );

    if (!modal) {
        console.error(
            "View Record: #academicHistoryModal is missing from HTML."
        );
        return;
    }

    const title =
        document.getElementById(
            "academicHistoryModalRecordTitle"
        );

    const date =
        document.getElementById(
            "academicHistoryModalDate"
        );

    const content =
        document.getElementById(
            "academicHistoryModalContent"
        );

    const description =
        document.getElementById(
            "academicHistoryModalDescription"
        );

    /*
     * HEADER
     */

    if (title) {
        title.textContent =
            historyItem.title ||
            "Previous Academic Record";
    }

    if (date) {
        date.textContent =
            formatAcademicHistoryDate(
                historyItem.created_at ||
                historyItem.date_created ||
                historyItem.created
            );
    }

    if (description) {
        description.textContent =
            historyItem.description ||
            "No change description available.";
    }


    /*
     * OLD RECORD
     *
     * monitoring-history.php returns old_record as
     * JSON text. parseHistoricalRecord() is declared
     * later in this file and is hoisted by JavaScript.
     */

    const oldRecord =
        parseHistoricalRecord(
            historyItem.old_record
        );


    /*
     * RENDER CONTENT
     */

    if (content) {

        if (
            !oldRecord ||
            typeof oldRecord !== "object"
        ) {

            content.innerHTML = `

                <div class="academic-history-empty-card">

                    <div class="academic-history-empty-icon">

                        <i class="fa-solid fa-clock-rotate-left"></i>

                    </div>

                    <div class="academic-history-empty-text">

                        <strong>
                            No Previous Academic Record
                        </strong>

                        <span>
                            This monitoring entry does not contain
                            a saved previous academic snapshot.
                        </span>

                    </div>

                </div>

            `;

        } else {

            const value =
                function (data) {

                    if (
                        data === null ||
                        data === undefined ||
                        String(data).trim() === ""
                    ) {
                        return "Not provided";
                    }

                    return escapeAcademicHistoryValue(
                        data
                    );

                };


            content.innerHTML = `

                <div class="academic-history-record-view">

                    <div class="academic-history-section-heading">

                        <div class="academic-history-section-icon">

                            <i class="fa-solid fa-graduation-cap"></i>

                        </div>

                        <div>

                            <h3>
                                Previous Academic Record
                            </h3>

                            <span>
                                Information before this update
                            </span>

                        </div>

                    </div>


                    <div class="academic-history-record-grid">


                        <div class="academic-history-record-card">

                            <span>
                                School
                            </span>

                            <strong>
                                ${value(
                                    oldRecord.school_name
                                )}
                            </strong>

                        </div>


                        <div class="academic-history-record-card">

                            <span>
                                School Level
                            </span>

                            <strong>
                                ${value(
                                    oldRecord.school_level
                                )}
                            </strong>

                        </div>


                        <div class="academic-history-record-card">

                            <span>
                                Grade / Year
                            </span>

                            <strong>
                                ${value(
                                    oldRecord.grade_year
                                )}
                            </strong>

                        </div>


                        <div class="academic-history-record-card">

                            <span>
                                Average Grade / GPA
                            </span>

                            <strong>
                                ${value(
                                    oldRecord.average_grade
                                )}
                            </strong>

                        </div>


                        <div class="academic-history-record-card">

                            <span>
                                Academic Status
                            </span>

                            <strong>
                                ${value(
                                    oldRecord.academic_status
                                )}
                            </strong>

                        </div>


                        <div class="academic-history-record-card">

                            <span>
                                Target Grade
                            </span>

                            <strong>
                                ${value(
                                    oldRecord.target_grade
                                )}
                            </strong>

                        </div>

                    </div>


                    <div class="academic-history-study-section">

                        <div class="academic-history-section-heading compact">

                            <div class="academic-history-section-icon">

                                <i class="fa-solid fa-notes-medical"></i>

                            </div>

                            <div>

                                <h3>
                                    Study &amp; Intervention
                                </h3>

                                <span>
                                    Previous concerns and notes
                                </span>

                            </div>

                        </div>


                        <div class="academic-history-study-grid">

                            <div class="academic-history-text-field">

                                <span>
                                    <i class="fa-solid fa-triangle-exclamation"></i>
                                    Study Problem
                                </span>

                                <p>
                                    ${value(
                                        oldRecord.study_problem
                                    )}
                                </p>

                            </div>


                            <div class="academic-history-text-field">

                                <span>
                                    <i class="fa-solid fa-lightbulb"></i>
                                    Study Reason / Intervention
                                </span>

                                <p>
                                    ${value(
                                        oldRecord.study_reason
                                    )}
                                </p>

                            </div>

                        </div>

                    </div>


                    <div class="academic-history-change-description">

                        <span>
                            <i class="fa-solid fa-clock-rotate-left"></i>
                            Monitoring Activity
                        </span>

                        <p>
                            ${value(
                                historyItem.description
                            )}
                        </p>

                    </div>

                </div>

            `;

        }

    }


    /*
     * SHOW THE EXISTING HTML MODAL
     */

    modal.style.display =
        "flex";

    modal.classList.add(
        "active"
    );

    modal.setAttribute(
        "aria-hidden",
        "false"
    );

    document.body.classList.add(
        "academic-modal-open"
    );


    /*
     * Put the history modal above the academic modal.
     */

    modal.style.zIndex =
        "10001";


    /*
     * Reset modal scroll.
     */

    const modalBody =
        modal.querySelector(
            ".academic-modal-body"
        );

    if (modalBody) {
        modalBody.scrollTop = 0;
    }


    /*
     * Focus the close button after opening.
     */

    const closeButton =
        document.getElementById(
            "academicHistoryModalClose"
        );

    if (closeButton) {

        setTimeout(
            function () {
                closeButton.focus();
            },
            30
        );

    }

}


/* =========================================================
   CLOSE HISTORY RECORD
========================================================= */

function closeAcademicHistoryModal() {

    const modal =
        document.getElementById(
            "academicHistoryModal"
        );

    if (!modal) {
        return;
    }

    modal.classList.remove(
        "active"
    );

    modal.setAttribute(
        "aria-hidden",
        "true"
    );

    modal.style.display =
        "none";

    modal.style.zIndex =
        "";

    document.body.classList.remove(
        "academic-modal-open"
    );

}


/* =========================================================
   HISTORY MODAL CONTROLS
========================================================= */

function setupAcademicHistoryModalControls() {

    const modal =
        document.getElementById(
            "academicHistoryModal"
        );

    if (!modal) {
        console.error(
            "History modal #academicHistoryModal was not found."
        );
        return;
    }

    /*
     * One modal listener only.
     */

    if (
        modal.dataset.historyControlsBound === "true"
    ) {
        return;
    }

    modal.dataset.historyControlsBound =
        "true";


    modal.addEventListener(
        "click",
        function (event) {

            /*
             * Overlay click
             */

            if (
                event.target === modal
            ) {

                closeAcademicHistoryModal();

                return;

            }


            /*
             * Close button
             */

            const closeButton =
                event.target.closest(
                    "#academicHistoryModalClose"
                );

            if (closeButton) {

                event.preventDefault();
                event.stopPropagation();

                closeAcademicHistoryModal();

                return;

            }


            /*
             * Footer close button
             */

            const footerButton =
                event.target.closest(
                    "#academicHistoryModalCloseButton"
                );

            if (footerButton) {

                event.preventDefault();
                event.stopPropagation();

                closeAcademicHistoryModal();

            }

        }
    );

}


/* =========================================================
   HISTORY DATE
========================================================= */

function formatAcademicHistoryDate(
    value
) {

    return formatAcademicDate(
        value
    );

}


/* =========================================================
   INITIALIZE HISTORY CONTROLS
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        /*
         * The main initialization also calls
         * setupAcademicModalControls(), but history
         * controls are separate.
         */

        setupAcademicHistoryModalControls();

    }
);


/* =========================================================
   ESCAPE KEY
========================================================= */

document.addEventListener(
    "keydown",
    function (event) {

        if (
            event.key !== "Escape"
        ) {
            return;
        }

        const modal =
            document.getElementById(
                "academicHistoryModal"
            );

        if (
            modal &&
            modal.classList.contains(
                "active"
            )
        ) {

            closeAcademicHistoryModal();

        }

    }
);


/* =========================================================
   HISTORY VIEW RECORD GLOBAL ACCESS
========================================================= */

window.openAcademicHistoryRecord =
    openAcademicHistoryRecord;

window.closeAcademicHistoryModal =
    closeAcademicHistoryModal;


/* =========================================================
   VIEW RECORD STYLES
========================================================= */

(function injectAcademicHistoryViewStyles() {

    if (
        document.getElementById(
            "academicHistoryViewStyles"
        )
    ) {
        return;
    }

    const style =
        document.createElement(
            "style"
        );

    style.id =
        "academicHistoryViewStyles";

    style.textContent = `

        #academicHistoryModal {
            z-index: 10001 !important;
        }


        #academicHistoryModal.active {
            display: flex !important;
        }


        #academicHistoryModal
        .academic-history-record-view {
            width: 100%;
        }


        #academicHistoryModal
        .academic-history-section-heading {
            display: flex;
            align-items: center;
            gap: 11px;
            margin-bottom: 18px;
        }


        #academicHistoryModal
        .academic-history-section-heading.compact {
            margin-top: 24px;
        }


        #academicHistoryModal
        .academic-history-section-heading h3 {
            margin: 0 0 3px;
            color: #173b27;
            font-size: 15px;
        }


        #academicHistoryModal
        .academic-history-section-heading span {
            color: #748178;
            font-size: 11px;
        }


        #academicHistoryModal
        .academic-history-section-icon {
            width: 36px;
            height: 36px;
            flex: 0 0 36px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #edf7f0;
            color: #1f7a3f;
        }


        #academicHistoryModal
        .academic-history-record-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
        }


        #academicHistoryModal
        .academic-history-record-card {
            min-width: 0;
            padding: 14px;
            border: 1px solid #e5ebe7;
            border-radius: 10px;
            background: #f8faf9;
        }


        #academicHistoryModal
        .academic-history-record-card span {
            display: block;
            margin-bottom: 6px;
            color: #7a877f;
            font-size: 10px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: .04em;
        }


        #academicHistoryModal
        .academic-history-record-card strong {
            display: block;
            color: #24382c;
            font-size: 13px;
            line-height: 1.45;
            word-break: break-word;
        }


        #academicHistoryModal
        .academic-history-study-section {
            margin-top: 4px;
        }


        #academicHistoryModal
        .academic-history-study-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
        }


        #academicHistoryModal
        .academic-history-text-field {
            padding: 14px;
            border: 1px solid #e5ebe7;
            border-radius: 10px;
            background: #ffffff;
        }


        #academicHistoryModal
        .academic-history-text-field > span {
            display: block;
            margin-bottom: 7px;
            color: #637168;
            font-size: 11px;
            font-weight: 700;
        }


        #academicHistoryModal
        .academic-history-text-field > span i {
            margin-right: 5px;
            color: #2b7a45;
        }


        #academicHistoryModal
        .academic-history-text-field p {
            margin: 0;
            color: #34453a;
            font-size: 12px;
            line-height: 1.55;
            white-space: pre-wrap;
            word-break: break-word;
        }


        #academicHistoryModal
        .academic-history-change-description {
            margin-top: 12px;
            padding: 14px;
            border: 1px solid #e5ebe7;
            border-radius: 10px;
            background: #f7faf8;
        }


        #academicHistoryModal
        .academic-history-change-description span {
            display: block;
            margin-bottom: 6px;
            color: #2b7040;
            font-size: 11px;
            font-weight: 700;
        }


        #academicHistoryModal
        .academic-history-change-description p {
            margin: 0;
            color: #5d6b62;
            font-size: 12px;
            line-height: 1.55;
            white-space: pre-wrap;
        }


        #academicHistoryModal
        .academic-history-empty-card {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 18px;
            border: 1px solid #e7ece9;
            border-radius: 12px;
            background: #f8faf9;
        }


        #academicHistoryModal
        .academic-history-empty-icon {
            width: 42px;
            height: 42px;
            flex: 0 0 42px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #fff5df;
            color: #a36a13;
        }


        #academicHistoryModal
        .academic-history-empty-text strong {
            display: block;
            margin-bottom: 4px;
            color: #34483a;
            font-size: 12px;
        }


        #academicHistoryModal
        .academic-history-empty-text span {
            display: block;
            color: #748178;
            font-size: 10px;
            line-height: 1.5;
        }


        @media (max-width: 700px) {

            #academicHistoryModal
            .academic-history-record-grid,
            #academicHistoryModal
            .academic-history-study-grid {
                grid-template-columns: 1fr;
            }

            #academicHistoryModal
            .academic-history-empty-card {
                align-items: flex-start;
            }

        }

    `;

    document.head.appendChild(
        style
    );

})();
/* =========================================================
   HISTORICAL VALUE HELPER
========================================================= */

function getHistoricalValue(
    record,
    keys,
    fallback
) {

    if (
        !record ||
        typeof record !== "object"
    ) {

        return fallback;

    }


    for (
        let i = 0;
        i < keys.length;
        i++
    ) {

        const key =
            keys[i];


        const value =
            record[key];


        if (
            value !== undefined &&
            value !== null &&
            String(value).trim() !== ""
        ) {

            return value;

        }

    }


    return fallback;

}


/* =========================================================
   PARSE HISTORICAL RECORD
========================================================= */

function parseHistoricalRecord(
    oldRecord
) {

    if (
        oldRecord === null ||
        oldRecord === undefined ||
        oldRecord === ""
    ) {

        return null;

    }


    /*
     * Already an object.
     */

    if (
        typeof oldRecord === "object"
    ) {

        return oldRecord;

    }


    /*
     * JSON string.
     */

    if (
        typeof oldRecord === "string"
    ) {

        const trimmed =
            oldRecord.trim();


        if (!trimmed) {
            return null;
        }


        try {

            const parsed =
                JSON.parse(
                    trimmed
                );


            if (
                parsed &&
                typeof parsed === "object"
            ) {

                return parsed;

            }

        }

        catch (error) {

            console.warn(
                "old_record is not valid JSON:",
                oldRecord
            );

        }


        /*
         * Preserve plain text instead of
         * throwing an error.
         */

        return {
            raw_record:
                trimmed
        };

    }


    return null;

}


/* =========================================================
   SELECT OPTION
========================================================= */

function selectedOption(
    current,
    expected
) {

    return String(
        current || ""
    )
    .trim()
    .toLowerCase() ===
    String(
        expected || ""
    )
    .trim()
    .toLowerCase()
        ? "selected"
        : "";

}


/* =========================================================
   SET TEXT
========================================================= */

function setText(
    id,
    value
) {

    const element =
        document.getElementById(
            id
        );


    if (element) {

        element.textContent =
            value;

    }

}


/* =========================================================
   GET SCHOLAR FULL NAME
========================================================= */

function getScholarFullName(
    scholar
) {

    if (!scholar) {
        return "";
    }


    return [
        scholar.first_name,
        scholar.middle_name,
        scholar.last_name
    ]
    .filter(
        function (value) {

            return (
                value !== null &&
                value !== undefined &&
                String(value).trim() !== ""
            );

        }
    )
    .join(" ")
    .trim();

}


/* =========================================================
   GET PHOTO
========================================================= */

function getAcademicPhoto(
    photo
) {

    if (!photo) {

        return "../image/JPIC.IDC LOGO.png";

    }


    const value =
        String(
            photo
        )
        .trim();


    if (!value) {

        return "../image/JPIC.IDC LOGO.png";

    }


    if (
        value.startsWith(
            "data:image"
        )
    ) {

        return value;

    }


    if (
        value.startsWith("/")
    ) {

        return value;

    }


    if (
        value.startsWith("../")
    ) {

        return value;

    }


    return "../" +
        value.replace(
            /^(\.\.\/)+/,
            ""
        );

}


/* =========================================================
   GPA CLASS
========================================================= */

function getGradeClass(
    grade
) {

    if (
        grade === null ||
        grade === undefined ||
        String(grade).trim() === ""
    ) {

        return "gpa-pending";

    }


    const value =
        String(
            grade
        )
        .trim();


    if (
        value.toLowerCase() ===
        "pending"
    ) {

        return "gpa-pending";

    }


    const number =
        parseFloat(
            value
        );


    if (
        Number.isNaN(number)
    ) {

        return "gpa-pending";

    }


    /*
     * 1.00 - 1.75
     */

    if (
        number >= 1 &&
        number <= 1.75
    ) {

        return "gpa-good";

    }


    /*
     * 1.76 - 2.50
     */

    if (
        number > 1.75 &&
        number <= 2.5
    ) {

        return "gpa-average";

    }


    /*
     * 2.51 - 5.00
     */

    if (
        number > 2.5 &&
        number <= 5
    ) {

        return "gpa-low";

    }


    /*
     * Percentage grading.
     */

    if (
        number >= 90
    ) {

        return "gpa-good";

    }


    if (
        number >= 85
    ) {

        return "gpa-average";

    }


    return "gpa-low";

}


/* =========================================================
   STATUS CLASS
========================================================= */

function getStatusClass(
    status
) {

    const value =
        String(
            status || ""
        )
        .toLowerCase();


    if (
        value.includes("review") ||
        value.includes("warning") ||
        value.includes("probation")
    ) {

        return "status-warning";

    }


    if (
        value.includes("hold") ||
        value.includes("inactive")
    ) {

        return "status-hold";

    }


    if (
        value.includes("pending")
    ) {

        return "status-pending";

    }


    return "status-active";

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(
    value
) {

    return String(
        value ?? ""
    )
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
   ESCAPE ATTRIBUTE
========================================================= */

function escapeAttribute(
    value
) {

    return escapeHTML(
        value
    );

}


/* =========================================================
   FORMAT DATE
========================================================= */

function formatAcademicDate(
    value
) {

    if (!value) {

        return "Date unavailable";

    }


    let dateString =
        String(
            value
        );


    /*
     * MySQL:
     *
     * 2026-08-17 20:15:32
     *
     * JavaScript:
     *
     * 2026-08-17T20:15:32
     */

    if (
        dateString.includes(" ") &&
        !dateString.includes("T")
    ) {

        dateString =
            dateString.replace(
                " ",
                "T"
            );

    }


    const date =
        new Date(
            dateString
        );


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return String(
            value
        );

    }


    return date.toLocaleString(
        "en-PH",
        {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit"
        }
    );

}


/* =========================================================
   FORMAT DATE ALIAS
========================================================= */

function formatDate(
    value
) {

    return formatAcademicDate(
        value
    );

}


/* =========================================================
   ESCAPE HISTORY VALUE
========================================================= */

function escapeAcademicHistoryValue(
    value
) {

    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {

        return "Not provided";

    }


    return escapeHTML(
        value
    );

}


/* =========================================================
   INJECT HISTORY STYLES
   No HTML changes required.
========================================================= */

function injectAcademicHistoryStyles() {

    if (
        document.getElementById(
            "academicHistoryInjectedStyles"
        )
    ) {

        return;

    }


    const style =
        document.createElement(
            "style"
        );


    style.id =
        "academicHistoryInjectedStyles";


    style.textContent = `

        /* =========================================
           HISTORY ITEM
        ========================================= */

        .academic-history-item {
            position: relative;
            display: flex;
            gap: 14px;
            padding: 0 4px 18px 0;
        }


        .academic-history-dot {
            position: relative;
            z-index: 2;
            flex: 0 0 28px;
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: #ffffff;
            border: 2px solid #218044;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #218044;
            margin-top: 2px;
        }


        .academic-history-dot i {
            font-size: 11px;
        }


        .academic-history-content {
            flex: 1;
            min-width: 0;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 22px;
            padding: 14px 16px;
            background: #f7faf8;
            border-radius: 10px;
            border: 1px solid #edf2ee;
        }


        .academic-history-main {
            flex: 1;
            min-width: 0;
        }


        .academic-history-main strong {
            display: block;
            margin: 0 0 4px;
            color: #0b4026;
            font-size: 15px;
            font-weight: 700;
        }


        .academic-history-main p {
            margin: 0 0 7px;
            color: #203b2b;
            font-size: 13px;
            line-height: 1.45;
        }


        .academic-history-main small {
            display: flex;
            align-items: center;
            gap: 5px;
            color: #78877d;
            font-size: 11px;
        }


        .academic-history-view {
            flex: 0 0 auto;
            border: 1px solid #cfe0d4;
            background: #ffffff;
            color: #185d35;
            border-radius: 8px;
            padding: 8px 12px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 7px;
            transition: .2s ease;
        }


        .academic-history-view:hover {
            background: #185d35;
            color: #ffffff;
            border-color: #185d35;
        }


        .academic-history-loading,
        .academic-history-empty,
        .academic-history-error {
            min-height: 100px;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 10px;
            color: #718078;
            font-size: 13px;
            text-align: center;
        }


        .academic-history-error {
            color: #b42318;
            flex-direction: column;
        }


        .academic-history-error small {
            color: #7f1d1d;
        }


        /* =========================================
           HISTORY RECORD VIEW
        ========================================= */

        .academic-history-record-view {
            width: 100%;
        }


        .academic-history-record-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 20px;
            margin-bottom: 20px;
        }


        .academic-history-record-label {
            display: block;
            color: #6c7c72;
            font-size: 11px;
            font-weight: 700;
            letter-spacing: .7px;
            margin-bottom: 5px;
        }


        .academic-history-record-header h3,
        .academic-history-record-header h2 {
            margin: 0;
            color: #173e27;
            font-size: 20px;
        }


        .academic-history-record-header p {
            margin: 5px 0 0;
            color: #7a877f;
            font-size: 13px;
        }


        .academic-history-date-badge {
            flex: 0 0 auto;
            display: flex;
            align-items: center;
            gap: 7px;
            padding: 8px 11px;
            border-radius: 20px;
            background: #edf7f0;
            color: #28643d;
            font-size: 11px;
        }


        .academic-history-notice {
            display: flex;
            gap: 12px;
            padding: 14px 16px;
            background: #f2f8f4;
            border: 1px solid #dcebe0;
            border-radius: 10px;
            margin-bottom: 20px;
        }


        .academic-history-notice > i {
            color: #218044;
            margin-top: 2px;
        }


        .academic-history-notice strong {
            display: block;
            color: #1d5633;
            font-size: 13px;
            margin-bottom: 3px;
        }


        .academic-history-notice span {
            display: block;
            color: #68776e;
            font-size: 12px;
            line-height: 1.5;
        }


        .academic-history-record-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 12px;
            margin-bottom: 20px;
        }


        .academic-history-record-card {
            padding: 14px;
            border: 1px solid #e1e9e3;
            border-radius: 10px;
            background: #ffffff;
        }


        .academic-history-record-card span {
            display: block;
            color: #7a887f;
            font-size: 11px;
            margin-bottom: 5px;
        }


        .academic-history-record-card strong {
            display: block;
            color: #234d32;
            font-size: 13px;
            word-break: break-word;
        }


        .academic-history-study-section {
            border-top: 1px solid #e6ece8;
            padding-top: 18px;
        }


        .academic-history-section-title {
            display: flex;
            align-items: center;
            gap: 10px;
            margin-bottom: 14px;
        }


        .academic-history-section-title > div:first-child {
            width: 34px;
            height: 34px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 9px;
            background: #edf7f0;
            color: #1d6c3c;
        }


        .academic-history-section-title h4 {
            margin: 0;
            color: #234d32;
            font-size: 14px;
        }


        .academic-history-section-title span {
            display: block;
            margin-top: 2px;
            color: #7b887f;
            font-size: 11px;
        }


        .academic-history-study-grid {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 14px;
        }


        .academic-history-text-field {
            padding: 14px;
            background: #f8faf9;
            border: 1px solid #e5ebe7;
            border-radius: 10px;
        }


        .academic-history-text-field > span {
            display: block;
            margin-bottom: 7px;
            color: #6d7b72;
            font-size: 11px;
            font-weight: 600;
        }


        .academic-history-text-field p {
            margin: 0;
            color: #2e3e34;
            font-size: 12px;
            line-height: 1.6;
            white-space: pre-wrap;
            word-break: break-word;
        }


        .academic-history-change-description {
            margin-top: 18px;
            padding: 14px 16px;
            border-radius: 10px;
            background: #f7faf8;
            border: 1px solid #e5ebe7;
        }


        .academic-history-change-description span {
            display: flex;
            align-items: center;
            gap: 7px;
            color: #28643d;
            font-size: 11px;
            font-weight: 700;
            margin-bottom: 6px;
        }


        .academic-history-change-description p {
            margin: 0;
            color: #58675e;
            font-size: 12px;
            line-height: 1.5;
        }


        /* =========================================
           NO PREVIOUS SNAPSHOT
        ========================================= */

        .academic-history-record-icon {
            width: 40px;
            height: 40px;
            border-radius: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: #fff6e5;
            color: #b7791f;
            margin-bottom: 12px;
        }


        /* =========================================
           RESPONSIVE
        ========================================= */

        @media (max-width: 700px) {

            .academic-history-content {
                flex-direction: column;
                align-items: stretch;
            }


            .academic-history-view {
                justify-content: center;
            }


            .academic-history-record-header {
                flex-direction: column;
            }


            .academic-history-record-grid,
            .academic-history-study-grid {
                grid-template-columns: 1fr;
            }

        }

    `;


    document.head.appendChild(
        style
    );

}


/* =========================================================
   GLOBAL FUNCTIONS
   Required by inline HTML / retry buttons.
========================================================= */

window.loadAcademicRecords =
    loadAcademicRecords;


window.openAcademicRecord =
    openAcademicRecord;


window.closeAcademicModal =
    hideAcademicModal;


window.applyAcademicFilters =
    applyAcademicFilters;


console.log(
    "JPIC.IDC STAFF ACADEMICS JS LOADED"
);

/* =========================================================
   RECENT ACADEMIC UPDATES — GLOBAL ACTIVITY TRACKER
   ---------------------------------------------------------
   This block is intentionally isolated in an IIFE so it
   cannot conflict with existing academic variables/functions.
========================================================= */

(function setupRecentAcademicUpdatesTracker() {

    const RECENT_HISTORY_ENDPOINT =
        "../php/academic-recent-history.php";


    let recentAcademicUpdatesCache = [];


    /* =====================================================
       FIND VIEW ALL RECORDS BUTTON
    ===================================================== */

    function findRecentUpdatesButton() {

        const directButton =
            document.getElementById(
                "viewAllAcademicRecords"
            );

        if (directButton) {
            return directButton;
        }


        const buttons =
            Array.from(
                document.querySelectorAll(
                    "button"
                )
            );


        return buttons.find(
            function(button) {

                const text =
                    String(
                        button.textContent || ""
                    )
                    .replace(
                        /\s+/g,
                        " "
                    )
                    .trim()
                    .toLowerCase();


                return (
                    text === "view all records" ||
                    text.includes("view all records")
                );

            }
        ) || null;

    }


    /* =====================================================
       CREATE MODAL
    ===================================================== */

    function ensureRecentUpdatesModal() {

        let modal =
            document.getElementById(
                "recentAcademicUpdatesModal"
            );


        if (modal) {
            return modal;
        }


        modal =
            document.createElement(
                "div"
            );


        modal.id =
            "recentAcademicUpdatesModal";

        modal.className =
            "recent-academic-updates-modal";


        modal.setAttribute(
            "aria-hidden",
            "true"
        );


        modal.innerHTML = `

            <div
                class="recent-academic-updates-card"
                role="dialog"
                aria-modal="true"
                aria-labelledby="recentAcademicUpdatesTitle"
            >

                <div class="recent-academic-updates-header">

                    <div>

                        <span class="recent-academic-updates-label">
                            ACADEMIC MONITORING
                        </span>

                        <h2 id="recentAcademicUpdatesTitle">
                            Recent Academic Updates
                        </h2>

                        <p>
                            View all recently updated academic monitoring activities.
                        </p>

                    </div>


                    <button
                        type="button"
                        class="recent-academic-updates-close"
                        id="recentAcademicUpdatesClose"
                        aria-label="Close recent academic updates"
                    >

                        <i class="fa-solid fa-xmark"></i>

                    </button>

                </div>


                <div class="recent-academic-updates-body">

                    <section class="recent-academic-updates-panel">

                        <div class="recent-academic-updates-panel-header">

                            <div>

                                <h3>
                                    Academic Monitoring History
                                </h3>

                                <p>
                                    Recent scholar academic activities arranged from newest to oldest.
                                </p>

                            </div>


                            <span
                                id="recentAcademicUpdatesCount"
                                class="recent-academic-updates-count"
                            >
                                0 Updates
                            </span>

                        </div>


                        <div
                            class="recent-academic-updates-table-wrap"
                            id="recentAcademicUpdatesTableWrap"
                        >

                            <div
                                class="recent-academic-updates-loading"
                                id="recentAcademicUpdatesLoading"
                            >

                                <i class="fa-solid fa-spinner fa-spin"></i>

                                Loading recent academic updates...

                            </div>

                        </div>

                    </section>

                </div>


                <div class="recent-academic-updates-footer">

                    <button
                        type="button"
                        class="academic-secondary-button"
                        id="recentAcademicUpdatesCloseButton"
                    >
                        Close
                    </button>

                </div>

            </div>

        `;


        document.body.appendChild(
            modal
        );


        const closeButton =
            document.getElementById(
                "recentAcademicUpdatesClose"
            );


        const footerButton =
            document.getElementById(
                "recentAcademicUpdatesCloseButton"
            );


        if (closeButton) {

            closeButton.onclick =
                closeRecentAcademicUpdates;

        }


        if (footerButton) {

            footerButton.onclick =
                closeRecentAcademicUpdates;

        }


        modal.addEventListener(
            "click",
            function(event) {

                if (
                    event.target === modal
                ) {

                    closeRecentAcademicUpdates();

                }

            }
        );


        return modal;

    }


    /* =====================================================
       OPEN MODAL
    ===================================================== */

    async function openRecentAcademicUpdates() {

        const modal =
            ensureRecentUpdatesModal();


        modal.classList.add(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.classList.add(
            "academic-modal-open"
        );


        await loadRecentAcademicUpdates();

    }


    /* =====================================================
       CLOSE MODAL
    ===================================================== */

    function closeRecentAcademicUpdates() {

        const modal =
            document.getElementById(
                "recentAcademicUpdatesModal"
            );


        if (!modal) {
            return;
        }


        modal.classList.remove(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.classList.remove(
            "academic-modal-open"
        );

    }


    /* =====================================================
       LOAD GLOBAL HISTORY
    ===================================================== */

    async function loadRecentAcademicUpdates() {

        const wrap =
            document.getElementById(
                "recentAcademicUpdatesTableWrap"
            );


        const count =
            document.getElementById(
                "recentAcademicUpdatesCount"
            );


        if (!wrap) {
            return;
        }


        wrap.innerHTML = `

            <div class="recent-academic-updates-loading">

                <i class="fa-solid fa-spinner fa-spin"></i>

                Loading recent academic updates...

            </div>

        `;


        try {

            const response =
                await fetch(
                    `${RECENT_HISTORY_ENDPOINT}?_=${Date.now()}`,
                    {
                        method: "GET",
                        cache: "no-store",
                        headers: {
                            "Accept":
                                "application/json"
                        }
                    }
                );


            if (!response.ok) {

                throw new Error(
                    `HTTP ${response.status}`
                );

            }


            const data =
                await response.json();


            if (
                data.success !== true
            ) {

                throw new Error(
                    data.message ||
                    "Unable to load recent academic updates."
                );

            }


            recentAcademicUpdatesCache =
                Array.isArray(
                    data.history
                )
                    ? data.history
                    : [];


            if (count) {

                count.textContent =
                    `${recentAcademicUpdatesCache.length} ${
                        recentAcademicUpdatesCache.length === 1
                            ? "Update"
                            : "Updates"
                    }`;

            }


            if (
                recentAcademicUpdatesCache.length === 0
            ) {

                wrap.innerHTML = `

                    <div class="recent-academic-updates-empty">

                        <div class="recent-academic-updates-empty-icon">

                            <i class="fa-solid fa-clock-rotate-left"></i>

                        </div>

                        <strong>
                            No monitoring activity recorded yet.
                        </strong>

                        <span>
                            Academic updates will appear here when records are changed.
                        </span>

                    </div>

                `;

                return;

            }


            wrap.innerHTML = `

                <div class="recent-academic-updates-table-scroll">

                    <table class="recent-academic-updates-table">

                        <thead>

                            <tr>

                                <th>
                                    Scholar
                                </th>

                                <th>
                                    Activity
                                </th>

                                <th>
                                    Update Details
                                </th>

                                <th>
                                    Updated
                                </th>

                                <th>
                                    Action
                                </th>

                            </tr>

                        </thead>


                        <tbody>

                            ${
                                recentAcademicUpdatesCache
                                    .map(
                                        function(item, index) {

                                            return createRecentAcademicUpdateRow(
                                                item,
                                                index
                                            );

                                        }
                                    )
                                    .join("")
                            }

                        </tbody>

                    </table>

                </div>

            `;


            setupRecentAcademicUpdateActions();

        }

        catch(error) {

            console.error(
                "RECENT ACADEMIC UPDATES ERROR:",
                error
            );


            if (count) {

                count.textContent =
                    "Unable to load";

            }


            wrap.innerHTML = `

                <div class="recent-academic-updates-error">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <strong>
                        Unable to load recent academic updates.
                    </strong>

                    <span>
                        ${escapeRecentAcademicUpdatesText(
                            error.message
                        )}
                    </span>

                </div>

            `;

        }

    }


    /* =====================================================
       CREATE ACTIVITY ROW
    ===================================================== */

    function createRecentAcademicUpdateRow(
        item,
        index
    ) {

        const scholarName =
            item.scholar_name ||
            "Unknown Scholar";


        const scholarCode =
            item.scholar_code ||
            "";


        const title =
            item.title ||
            "Academic Record Updated";


        const description =
            item.description ||
            "Academic record was updated.";


        const activity =
            item.activity_type ===
            "academic_update"
                ? "Academic Update"
                : (
                    item.activity_type ||
                    "Monitoring Activity"
                );


        const updated =
            formatRecentAcademicUpdatesDate(
                item.created_at
            );


        return `

            <tr>

                <td>

                    <div class="recent-academic-scholar-cell">

                        <div class="recent-academic-scholar-icon">

                            <i class="fa-solid fa-user-graduate"></i>

                        </div>

                        <div>

                            <strong>
                                ${escapeRecentAcademicUpdatesText(
                                    scholarName
                                )}
                            </strong>

                            <small>
                                ${escapeRecentAcademicUpdatesText(
                                    scholarCode
                                )}
                            </small>

                        </div>

                    </div>

                </td>


                <td>

                    <span class="recent-academic-activity-badge">

                        <i class="fa-solid fa-pen-to-square"></i>

                        ${escapeRecentAcademicUpdatesText(
                            activity
                        )}

                    </span>

                </td>


                <td>

                    <div class="recent-academic-details-cell">

                        <strong>
                            ${escapeRecentAcademicUpdatesText(
                                title
                            )}
                        </strong>

                        <span>
                            ${escapeRecentAcademicUpdatesText(
                                description
                            )}
                        </span>

                    </div>

                </td>


                <td>

                    <div class="recent-academic-date-cell">

                        <strong>
                            ${escapeRecentAcademicUpdatesText(
                                updated
                            )}
                        </strong>

                        <small>
                            ${escapeRecentAcademicUpdatesText(
                                getRecentAcademicUpdatesRelativeTime(
                                    item.created_at
                                )
                            )}
                        </small>

                    </div>

                </td>


                <td>

                    <button
                        type="button"
                        class="recent-academic-view-button"
                        data-recent-history-index="${index}"
                    >

                        <i class="fa-solid fa-eye"></i>

                        View Record

                    </button>

                </td>

            </tr>

        `;

    }


    /* =====================================================
       VIEW RECORD ACTION
    ===================================================== */

    function setupRecentAcademicUpdateActions() {

        const wrap =
            document.getElementById(
                "recentAcademicUpdatesTableWrap"
            );


        if (!wrap) {
            return;
        }


        wrap.onclick =
            function(event) {

                const button =
                    event.target.closest(
                        ".recent-academic-view-button"
                    );


                if (!button) {
                    return;
                }


                event.preventDefault();


                const index =
                    Number(
                        button.getAttribute(
                            "data-recent-history-index"
                        )
                    );


                const item =
                    recentAcademicUpdatesCache[
                        index
                    ];


                if (!item) {
                    return;
                }


                /*
                 * Reuse the already-working View Record
                 * modal from the academic page.
                 */

                if (
                    typeof window.openAcademicHistoryRecord ===
                    "function"
                ) {

                    window.openAcademicHistoryRecord(
                        item
                    );

                }

            };

    }


    /* =====================================================
       DATE
    ===================================================== */

    function formatRecentAcademicUpdatesDate(
        value
    ) {

        if (!value) {
            return "Date unavailable";
        }


        const dateString =
            String(
                value
            )
            .replace(
                " ",
                "T"
            );


        const date =
            new Date(
                dateString
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return String(
                value
            );

        }


        return date.toLocaleString(
            "en-PH",
            {
                month: "short",
                day: "numeric",
                year: "numeric",
                hour: "numeric",
                minute: "2-digit"
            }
        );

    }


    /* =====================================================
       RELATIVE TIME
    ===================================================== */

    function getRecentAcademicUpdatesRelativeTime(
        value
    ) {

        if (!value) {
            return "";
        }


        const date =
            new Date(
                String(
                    value
                )
                .replace(
                    " ",
                    "T"
                )
            );


        if (
            Number.isNaN(
                date.getTime()
            )
        ) {

            return "";

        }


        const difference =
            Math.max(
                0,
                Date.now() -
                date.getTime()
            );


        const minutes =
            Math.floor(
                difference /
                60000
            );


        if (
            minutes < 1
        ) {

            return "Just now";

        }


        if (
            minutes < 60
        ) {

            return `${minutes} min ago`;

        }


        const hours =
            Math.floor(
                minutes /
                60
            );


        if (
            hours < 24
        ) {

            return `${hours} hr${
                hours === 1
                    ? ""
                    : "s"
            } ago`;

        }


        const days =
            Math.floor(
                hours /
                24
            );


        if (
            days < 7
        ) {

            return `${days} day${
                days === 1
                    ? ""
                    : "s"
            } ago`;

        }


        return formatRecentAcademicUpdatesDate(
            value
        );

    }


    /* =====================================================
       ESCAPE
    ===================================================== */

    function escapeRecentAcademicUpdatesText(
        value
    ) {

        return String(
            value ??
            ""
        )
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


    /* =====================================================
       MODAL STYLES
    ===================================================== */

    function injectRecentAcademicUpdatesStyles() {

        if (
            document.getElementById(
                "recentAcademicUpdatesStyles"
            )
        ) {
            return;
        }


        const style =
            document.createElement(
                "style"
            );


        style.id =
            "recentAcademicUpdatesStyles";


        style.textContent = `

            #recentAcademicUpdatesModal {

                position: fixed;

                inset: 0;

                z-index: 10000;

                display: none;

                align-items: center;

                justify-content: center;

                padding: 20px;

                box-sizing: border-box;

                background:
                    rgba(
                        4,
                        20,
                        12,
                        .58
                    );

                backdrop-filter:
                    blur(3px);

                overflow-y: auto;

            }


            #recentAcademicUpdatesModal.active {

                display: flex;

            }


            .recent-academic-updates-card {

                width: min(
                    1180px,
                    100%
                );

                max-height: calc(
                    100vh - 40px
                );

                display: flex;

                flex-direction: column;

                overflow: hidden;

                border-radius: 16px;

                background: #f7faf8;

                box-shadow:
                    0 24px 70px
                    rgba(
                        0,
                        0,
                        0,
                        .24
                    );

                border:
                    1px solid
                    rgba(
                        22,
                        83,
                        50,
                        .12
                    );

            }


            .recent-academic-updates-header {

                display: flex;

                align-items: flex-start;

                justify-content: space-between;

                gap: 20px;

                padding:
                    22px
                    24px;

                color: #ffffff;

                background:
                    linear-gradient(
                        135deg,
                        #073d25,
                        #11633d
                    );

            }


            .recent-academic-updates-label {

                display: block;

                margin-bottom: 4px;

                font-size: 10px;

                font-weight: 800;

                letter-spacing:
                    1.2px;

                opacity: .72;

            }


            .recent-academic-updates-header h2 {

                margin: 0;

                font-size: 20px;

                line-height: 1.2;

            }


            .recent-academic-updates-header p {

                margin:
                    5px
                    0
                    0;

                color:
                    rgba(
                        255,
                        255,
                        255,
                        .72
                    );

                font-size: 11px;

            }


            .recent-academic-updates-close {

                width: 40px;

                height: 40px;

                flex: 0 0 40px;

                border: 0;

                border-radius: 10px;

                display: flex;

                align-items: center;

                justify-content: center;

                cursor: pointer;

                color: #ffffff;

                background:
                    rgba(
                        255,
                        255,
                        255,
                        .14
                    );

                transition:
                    background .18s ease,
                    transform .18s ease;

            }


            .recent-academic-updates-close:hover {

                background:
                    rgba(
                        255,
                        255,
                        255,
                        .22
                    );

                transform:
                    translateY(
                        -1px
                    );

            }


            .recent-academic-updates-body {

                min-height: 0;

                padding: 18px;

                overflow-y: auto;

            }


            .recent-academic-updates-panel {

                padding: 18px;

                background: #ffffff;

                border:
                    1px solid
                    #dce8e1;

                border-radius: 13px;

            }


            .recent-academic-updates-panel-header {

                display: flex;

                align-items: flex-start;

                justify-content: space-between;

                gap: 20px;

                margin-bottom: 14px;

            }


            .recent-academic-updates-panel-header h3 {

                margin: 0;

                color: #175d39;

                font-size: 15px;

            }


            .recent-academic-updates-panel-header p {

                margin:
                    4px
                    0
                    0;

                color: #7a887f;

                font-size: 11px;

            }


            .recent-academic-updates-count {

                flex: 0 0 auto;

                padding:
                    7px
                    11px;

                border-radius: 999px;

                color: #216a43;

                background: #eaf7ef;

                font-size: 10px;

                font-weight: 800;

            }


            .recent-academic-updates-table-wrap {

                overflow: hidden;

                border:
                    1px solid
                    #dce8e1;

                border-radius: 11px;

                background: #ffffff;

            }


            .recent-academic-updates-table-scroll {

                max-height: 440px;

                overflow: auto;

            }


            .recent-academic-updates-table {

                width: 100%;

                min-width: 850px;

                border-collapse: collapse;

                table-layout: fixed;

            }


            .recent-academic-updates-table th {

                position: sticky;

                top: 0;

                z-index: 2;

                padding:
                    11px
                    13px;

                text-align: left;

                color: #64736a;

                background: #f5f8f6;

                border-bottom:
                    1px solid
                    #dce8e1;

                font-size: 10px;

                font-weight: 800;

                text-transform: uppercase;

                letter-spacing:
                    .4px;

            }


            .recent-academic-updates-table td {

                padding:
                    13px;

                vertical-align: middle;

                border-bottom:
                    1px solid
                    #edf2ef;

                color: #314238;

                font-size: 11px;

            }


            .recent-academic-updates-table tbody tr:last-child td {

                border-bottom: 0;

            }


            .recent-academic-updates-table tbody tr:hover {

                background: #f9fcfa;

            }


            .recent-academic-updates-table th:nth-child(1),
            .recent-academic-updates-table td:nth-child(1) {

                width: 22%;

            }


            .recent-academic-updates-table th:nth-child(2),
            .recent-academic-updates-table td:nth-child(2) {

                width: 15%;

            }


            .recent-academic-updates-table th:nth-child(3),
            .recent-academic-updates-table td:nth-child(3) {

                width: 34%;

            }


            .recent-academic-updates-table th:nth-child(4),
            .recent-academic-updates-table td:nth-child(4) {

                width: 17%;

            }


            .recent-academic-updates-table th:nth-child(5),
            .recent-academic-updates-table td:nth-child(5) {

                width: 12%;

            }


            .recent-academic-scholar-cell {

                display: flex;

                align-items: center;

                gap: 9px;

            }


            .recent-academic-scholar-icon {

                width: 32px;

                height: 32px;

                flex: 0 0 32px;

                display: flex;

                align-items: center;

                justify-content: center;

                border-radius: 9px;

                color: #1f7a46;

                background: #eaf7ef;

            }


            .recent-academic-scholar-cell strong {

                display: block;

                color: #20352a;

                font-size: 11px;

                line-height: 1.35;

            }


            .recent-academic-scholar-cell small {

                display: block;

                margin-top: 2px;

                color: #8a958e;

                font-size: 9px;

            }


            .recent-academic-activity-badge {

                display: inline-flex;

                align-items: center;

                gap: 6px;

                padding:
                    6px
                    8px;

                border-radius: 7px;

                color: #246a43;

                background: #edf8f1;

                font-size: 9px;

                font-weight: 800;

            }


            .recent-academic-details-cell strong {

                display: block;

                margin-bottom: 3px;

                color: #264434;

                font-size: 11px;

            }


            .recent-academic-details-cell span {

                display: block;

                color: #68776e;

                line-height: 1.45;

            }


            .recent-academic-date-cell strong {

                display: block;

                color: #34483b;

                font-size: 10px;

                line-height: 1.4;

            }


            .recent-academic-date-cell small {

                display: block;

                margin-top: 3px;

                color: #96a199;

                font-size: 9px;

            }


            .recent-academic-view-button {

                display: inline-flex;

                align-items: center;

                justify-content: center;

                gap: 5px;

                min-height: 32px;

                padding:
                    7px
                    9px;

                border:
                    1px solid
                    #d7e6dc;

                border-radius: 8px;

                cursor: pointer;

                color: #216a43;

                background: #ffffff;

                font-size: 9px;

                font-weight: 800;

                transition:
                    background .18s ease,
                    border-color .18s ease,
                    transform .18s ease;

            }


            .recent-academic-view-button:hover {

                background: #edf8f1;

                border-color: #b9d8c4;

                transform:
                    translateY(
                        -1px
                    );

            }


            .recent-academic-updates-loading,
            .recent-academic-updates-empty,
            .recent-academic-updates-error {

                min-height: 230px;

                display: flex;

                flex-direction: column;

                align-items: center;

                justify-content: center;

                gap: 8px;

                padding: 30px;

                text-align: center;

                color: #6e7d74;

            }


            .recent-academic-updates-loading i {

                color: #29905c;

                font-size: 24px;

            }


            .recent-academic-updates-empty-icon {

                width: 46px;

                height: 46px;

                display: flex;

                align-items: center;

                justify-content: center;

                margin-bottom: 3px;

                border-radius: 13px;

                color: #2b9360;

                background: #eaf7ef;

                font-size: 20px;

            }


            .recent-academic-updates-empty strong {

                color: #44574b;

                font-size: 12px;

            }


            .recent-academic-updates-empty span {

                color: #8a978f;

                font-size: 10px;

            }


            .recent-academic-updates-error i {

                color: #d94b4b;

                font-size: 23px;

            }


            .recent-academic-updates-error strong {

                color: #6f3e3e;

                font-size: 12px;

            }


            .recent-academic-updates-error span {

                color: #9a7b7b;

                font-size: 10px;

            }


            .recent-academic-updates-footer {

                display: flex;

                justify-content: flex-end;

                padding:
                    12px
                    18px;

                border-top:
                    1px solid
                    #dce8e1;

                background: #ffffff;

            }


            @media (max-width: 800px) {

                #recentAcademicUpdatesModal {

                    padding: 10px;

                }


                .recent-academic-updates-card {

                    max-height:
                        calc(
                            100vh - 20px
                        );

                }


                .recent-academic-updates-header {

                    padding:
                        18px;

                }


                .recent-academic-updates-body {

                    padding: 10px;

                }


                .recent-academic-updates-panel {

                    padding: 12px;

                }

            }

        `;


        document.head.appendChild(
            style
        );

    }


    /* =====================================================
       INITIALIZE
    ===================================================== */

    function initializeRecentAcademicUpdates() {

        injectRecentAcademicUpdatesStyles();


        const button =
            findRecentUpdatesButton();


        if (!button) {

            console.warn(
                "View All Records button was not found."
            );

            return;

        }


        /*
         * Prevent this feature from being bound more
         * than once.
         */

        if (
            button.dataset.recentAcademicUpdatesBound ===
            "true"
        ) {

            return;

        }


        button.dataset.recentAcademicUpdatesBound =
            "true";


        button.addEventListener(
            "click",
            function(event) {

                event.preventDefault();
                event.stopPropagation();

                openRecentAcademicUpdates();

            }
        );

    }


    document.addEventListener(
        "DOMContentLoaded",
        function() {

            initializeRecentAcademicUpdates();

        }
    );


    document.addEventListener(
        "keydown",
        function(event) {

            if (
                event.key === "Escape"
            ) {

                const modal =
                    document.getElementById(
                        "recentAcademicUpdatesModal"
                    );


                if (
                    modal &&
                    modal.classList.contains(
                        "active"
                    )
                ) {

                    closeRecentAcademicUpdates();

                }

            }

        }
    );


    /*
     * Optional global refresh access.
     */

    window.refreshRecentAcademicUpdates =
        loadRecentAcademicUpdates;

})();
