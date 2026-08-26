console.log("JPIC.IDC admin-academics.js loaded");


/* =====================================================
        JPIC.IDC ADMIN ACADEMICS
        DATABASE CONNECTED JAVASCRIPT
====================================================== */


/* =====================================================
                    CONFIGURATION
====================================================== */

const ACADEMIC_API =
    "../php/admin-tracking.php";

const ACADEMIC_RECORDS_PER_PAGE =
    10;


let academicScholars = [];

let filteredAcademicScholars = [];

let academicCurrentPage = 1;

let academicCurrentTab = "all";

let academicScholarSelected = null;

let academicMenuOutsideClickHandler = null;

let academicDrawerMode = "edit";


/* =====================================================
                    INITIALIZE
====================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeAcademics();

    }
);


function initializeAcademics(){

    initializeAcademicSearch();

    initializeAcademicTabs();

    initializeAcademicFilters();

    initializeAcademicActions();

    initializeAcademicPagination();

    initializeAcademicDrawer();

    loadAcademicScholars();

}


/* =====================================================
                    LOAD SCHOLARS
====================================================== */

async function loadAcademicScholars(){

    const tbody =
        document.getElementById(
            "academicBody"
        );


    if(!tbody){

        console.error(
            "academicBody was not found."
        );

        return;

    }


    tbody.innerHTML = `

        <tr>

            <td colspan="10">

                <div class="academic-loading">

                    <i class="fa-solid fa-spinner fa-spin"></i>

                    Loading academic records...

                </div>

            </td>

        </tr>

    `;


    try{

        const response =
            await fetch(
                `${ACADEMIC_API}?action=list`,
                {
                    method:"GET",
                    cache:"no-store"
                }
            );


        const responseText =
            await response.text();


        console.log(
            "Academic API response:",
            responseText
        );


        let result;


        try{

            result =
                JSON.parse(
                    responseText
                );

        }

        catch(error){

            console.error(
                "Invalid JSON response:",
                responseText
            );

            throw new Error(
                "The server returned an invalid response."
            );

        }


        if(!response.ok){

            throw new Error(
                result.message ||
                "Unable to load scholar records."
            );

        }


        if(!result.success){

            throw new Error(
                result.message ||
                "Unable to load scholar records."
            );

        }


        academicScholars =
            Array.isArray(result.data)
                ? result.data
                : [];


        /*
            Update the total shown in the
            introduction panel.
        */

        updateAcademicStatistics();


        /*
            Build filter options from
            the actual database records.
        */

        populateAcademicFilters();


        academicCurrentPage =
            1;


        applyAcademicFilters();

    }

    catch(error){

        console.error(
            "Academic load error:",
            error
        );


        tbody.innerHTML = `

            <tr>

                <td colspan="10">

                    <div class="academic-loading error">

                        <i class="fa-solid fa-circle-exclamation"></i>

                        ${escapeAcademicHtml(
                            error.message ||
                            "Unable to load academic records."
                        )}

                    </div>

                </td>

            </tr>

        `;

    }

}


/* =====================================================
                    STATISTICS
====================================================== */

function updateAcademicStatistics(){

    const total =
        academicScholars.length;


    const passing =
        academicScholars.filter(
            scholar =>
                getAcademicStatus(
                    scholar
                ) === "passing"
        ).length;


    const attention =
        academicScholars.filter(
            scholar =>
                getAcademicStatus(
                    scholar
                ) === "attention"
        ).length;


    const pending =
        academicScholars.filter(
            scholar =>
                getAcademicStatus(
                    scholar
                ) === "pending"
        ).length;


    /*
        INTRO TOTAL
    */

    const introTotal =
        document.getElementById(
            "totalAcademicScholars"
        );


    if(introTotal){

        introTotal.textContent =
            total;

    }


    /*
        TOTAL CARD
    */

    const totalCard =
        document.getElementById(
            "academicTotalCount"
        );


    if(totalCard){

        totalCard.textContent =
            total;

    }


    /*
        PASSING
    */

    const passingCard =
        document.getElementById(
            "academicPassingCount"
        );


    if(passingCard){

        passingCard.textContent =
            passing;

    }


    /*
        NEEDS ATTENTION
    */

    const warningCard =
        document.getElementById(
            "academicWarningCount"
        );


    if(warningCard){

        warningCard.textContent =
            attention;

    }


    /*
        PENDING
    */

    const pendingCard =
        document.getElementById(
            "academicPendingCount"
        );


    if(pendingCard){

        pendingCard.textContent =
            pending;

    }

}


/* =====================================================
                    ACADEMIC STATUS
====================================================== */

function getAcademicStatus(
    scholar
){

    const status =
        String(
            scholar?.academic_status || ""
        )
        .trim()
        .toLowerCase();


    if(
        status === "passing"
    ){

        return "passing";

    }


    if(
        status === "pending"
        ||
        status === ""
        ||
        status === "not set"
    ){

        return "pending";

    }


    if(
        status.includes("warning")
        ||
        status.includes("probation")
        ||
        status.includes("fail")
        ||
        status.includes("danger")
    ){

        return "attention";

    }


    return "pending";

}


/* =====================================================
                    STATUS CSS CLASS
====================================================== */

function getAcademicStatusClass(
    status
){

    const value =
        String(
            status || ""
        )
        .toLowerCase();


    if(
        value.includes("warning")
        ||
        value.includes("probation")
    ){

        return "warning";

    }


    if(
        value.includes("fail")
        ||
        value.includes("danger")
    ){

        return "danger";

    }


    return "";

}


/* =====================================================
                    FILTER OPTIONS
====================================================== */

function populateAcademicFilters(){

    populateAcademicSelect(
        "schoolLevelFilter",
        "All School Levels",
        academicScholars.map(
            scholar =>
                scholar.school_level
        )
    );


    populateAcademicSelect(
        "academicStatusFilter",
        "All Academic Status",
        academicScholars.map(
            scholar =>
                scholar.academic_status
        )
    );


    populateAcademicSelect(
        "gradeYearFilter",
        "All Grades / Years",
        academicScholars.map(
            scholar =>
                scholar.grade_year
        )
    );

}


function populateAcademicSelect(
    elementId,
    defaultLabel,
    values
){

    const select =
        document.getElementById(
            elementId
        );


    if(!select){

        return;

    }


    const currentValue =
        select.value;


    const uniqueValues =
        [...new Set(
            values
                .filter(Boolean)
                .map(
                    value =>
                        String(value).trim()
                )
                .filter(Boolean)
        )]
        .sort(
            (a,b) =>
                a.localeCompare(
                    b,
                    undefined,
                    {
                        numeric:true
                    }
                )
        );


    select.innerHTML = `

        <option value="">
            ${defaultLabel}
        </option>

    `;


    uniqueValues.forEach(
        value => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                value;


            option.textContent =
                value;


            select.appendChild(
                option
            );

        }
    );


    /*
        Preserve the selected filter
        if it still exists.
    */

    if(
        uniqueValues.includes(
            currentValue
        )
    ){

        select.value =
            currentValue;

    }

}


/* =====================================================
                    APPLY FILTERS
====================================================== */

function applyAcademicFilters(){

    const searchInput =
        document.getElementById(
            "academicSearch"
        );


    const levelFilter =
        document.getElementById(
            "schoolLevelFilter"
        );


    const statusFilter =
        document.getElementById(
            "academicStatusFilter"
        );


    const gradeFilter =
        document.getElementById(
            "gradeYearFilter"
        );


    const keyword =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    const selectedLevel =
        levelFilter
            ? levelFilter.value
            : "";


    const selectedStatus =
        statusFilter
            ? statusFilter.value
            : "";


    const selectedGrade =
        gradeFilter
            ? gradeFilter.value
            : "";


    filteredAcademicScholars =
        academicScholars.filter(
            scholar => {

                const searchableText = [

                    scholar.scholar_id,

                    scholar.first_name,

                    scholar.middle_name,

                    scholar.last_name,

                    scholar.school_name,

                    scholar.school_level,

                    scholar.grade_year,

                    scholar.academic_status

                ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();


                const matchesSearch =
                    searchableText.includes(
                        keyword
                    );


                const matchesLevel =
                    !selectedLevel
                    ||
                    String(
                        scholar.school_level || ""
                    ) === selectedLevel;


                const matchesStatus =
                    !selectedStatus
                    ||
                    String(
                        scholar.academic_status || ""
                    ) === selectedStatus;


                const matchesGrade =
                    !selectedGrade
                    ||
                    String(
                        scholar.grade_year || ""
                    ) === selectedGrade;


                let matchesTab = true;


                if(
                    academicCurrentTab ===
                    "passing"
                ){

                    matchesTab =
                        getAcademicStatus(
                            scholar
                        ) === "passing";

                }


                if(
                    academicCurrentTab ===
                    "attention"
                ){

                    matchesTab =
                        getAcademicStatus(
                            scholar
                        ) === "attention";

                }


                if(
                    academicCurrentTab ===
                    "pending"
                ){

                    matchesTab =
                        getAcademicStatus(
                            scholar
                        ) === "pending";

                }


                return (

                    matchesSearch
                    &&
                    matchesLevel
                    &&
                    matchesStatus
                    &&
                    matchesGrade
                    &&
                    matchesTab

                );

            }
        );


    const totalPages =
        Math.max(
            1,
            Math.ceil(
                filteredAcademicScholars.length /
                ACADEMIC_RECORDS_PER_PAGE
            )
        );


    academicCurrentPage =
        Math.min(
            academicCurrentPage,
            totalPages
        );


    renderAcademicTable();

    renderAcademicPagination();

}


/* =====================================================
                    RENDER TABLE
====================================================== */

function renderAcademicTable(){

    const tbody =
        document.getElementById(
            "academicBody"
        );


    const emptyState =
        document.getElementById(
            "academicEmpty"
        );


    if(!tbody){

        return;

    }


    tbody.innerHTML =
        "";


    const startIndex =
        (
            academicCurrentPage -
            1
        ) *
        ACADEMIC_RECORDS_PER_PAGE;


    const pageData =
        filteredAcademicScholars.slice(
            startIndex,
            startIndex +
                ACADEMIC_RECORDS_PER_PAGE
        );


    if(pageData.length === 0){

        if(emptyState){

            emptyState.classList.add(
                "show"
            );

        }


        updateAcademicResultInfo(
            0
        );


        return;

    }


    if(emptyState){

        emptyState.classList.remove(
            "show"
        );

    }


    pageData.forEach(
        (scholar,index) => {

            const row =
                document.createElement(
                    "tr"
                );


            row.style.animationDelay =
                `${index * 0.04}s`;


            const fullName =
                getAcademicScholarName(
                    scholar
                );


            const academicClass =
                getAcademicStatusClass(
                    scholar.academic_status
                );


            row.innerHTML = `

                <td>

                    ${escapeAcademicHtml(
                        scholar.scholar_id ||
                        "-"
                    )}

                </td>


                <td>

                    ${escapeAcademicHtml(
                        fullName ||
                        "-"
                    )}

                </td>


                <td>

                    ${escapeAcademicHtml(
                        scholar.school_name ||
                        "-"
                    )}

                </td>


                <td>

                    ${escapeAcademicHtml(
                        scholar.school_level ||
                        "-"
                    )}

                </td>


                <td>

                    ${escapeAcademicHtml(
                        scholar.grade_year ||
                        "-"
                    )}

                </td>


                <td>

                    ${escapeAcademicHtml(
                        scholar.average_grade ||
                        "-"
                    )}

                </td>


                <td>

                    ${escapeAcademicHtml(
                        scholar.target_grade ||
                        "-"
                    )}

                </td>


                <td>

                    <span
                        class="academic-status ${academicClass}">

                        ${escapeAcademicHtml(
                            scholar.academic_status ||
                            "Pending"
                        )}

                    </span>

                </td>


                <td>

                    ${formatAcademicDate(
                        scholar.updated_at
                    )}

                </td>


                <td>

                    <button
                        type="button"
                        class="academic-action-btn"
                        data-id="${escapeAcademicHtml(
                            scholar.id
                        )}"
                        aria-label="Academic actions">

                        <i class="fa-solid fa-ellipsis-vertical"></i>

                    </button>

                </td>

            `;


            tbody.appendChild(
                row
            );

        }
    );


    updateAcademicResultInfo(
        filteredAcademicScholars.length
    );

}


/* =====================================================
                    SCHOLAR NAME
====================================================== */

function getAcademicScholarName(
    scholar
){

    return [

        scholar.first_name,

        scholar.middle_name,

        scholar.last_name

    ]
    .filter(Boolean)
    .join(" ");

}


/* =====================================================
                    SEARCH
====================================================== */

function initializeAcademicSearch(){

    const input =
        document.getElementById(
            "academicSearch"
        );


    if(!input){

        return;

    }


    input.addEventListener(
        "input",
        () => {

            academicCurrentPage =
                1;

            applyAcademicFilters();

        }
    );

}


/* =====================================================
                    FILTERS
====================================================== */

function initializeAcademicFilters(){

    const filters =
        document.querySelectorAll(
            ".academic-filter"
        );


    filters.forEach(
        filter => {

            filter.addEventListener(
                "change",
                () => {

                    academicCurrentPage =
                        1;

                    applyAcademicFilters();

                }
            );

        }
    );

}


/* =====================================================
                    TABS
====================================================== */

function initializeAcademicTabs(){

    const tabs =
        document.querySelectorAll(
            ".academic-tab"
        );


    tabs.forEach(
        tab => {

            tab.addEventListener(
                "click",
                () => {

                    tabs.forEach(
                        item =>
                            item.classList.remove(
                                "active"
                            )
                    );


                    tab.classList.add(
                        "active"
                    );


                    academicCurrentTab =
                        tab.dataset.tab ||
                        "all";


                    academicCurrentPage =
                        1;


                    applyAcademicFilters();

                }
            );

        }
    );

}


/* =====================================================
                    RESULT INFO
====================================================== */

function updateAcademicResultInfo(
    count
){

    const resultElement =
        document.getElementById(
            "academicResultCount"
        );


    const summaryElement =
        document.getElementById(
            "academicSummary"
        );


    if(resultElement){

        resultElement.textContent =
            `${count} Record${count === 1 ? "" : "s"}`;

    }


    if(summaryElement){

        if(count === 0){

            summaryElement.textContent =
                "No records found";

            return;

        }


        const start =
            (
                academicCurrentPage -
                1
            ) *
            ACADEMIC_RECORDS_PER_PAGE +
            1;


        const end =
            Math.min(
                start +
                    ACADEMIC_RECORDS_PER_PAGE -
                    1,
                count
            );


        summaryElement.textContent =
            `Showing ${start} to ${end} of ${count} Entries`;

    }

}


/* =====================================================
                    ACTION BUTTONS
====================================================== */

function initializeAcademicActions(){

    document.addEventListener(
        "click",
        event => {

            const actionButton =
                event.target.closest(
                    ".academic-action-btn"
                );


            if(actionButton){

                event.preventDefault();

                event.stopPropagation();


                const scholar =
                    academicScholars.find(
                        item =>
                            String(item.id) ===
                            String(
                                actionButton.dataset.id
                            )
                    );


                if(!scholar){

                    console.error(
                        "Academic scholar not found:",
                        actionButton.dataset.id
                    );

                    return;

                }


                showAcademicActionMenu(
                    actionButton,
                    scholar
                );


                return;

            }


            const menuAction =
                event.target.closest(
                    ".academic-action-menu button"
                );


            if(menuAction){

                event.preventDefault();

                event.stopPropagation();


                const menu =
                    menuAction.closest(
                        ".academic-action-menu"
                    );


                if(!menu){

                    return;

                }


                const action =
                    menuAction.dataset.action;


                const scholarId =
                    menu.dataset.scholarId;


                const scholar =
                    academicScholars.find(
                        item =>
                            String(item.id) ===
                            String(scholarId)
                    );


                closeAcademicActionMenu();


                if(!scholar){

                    return;

                }


                requestAnimationFrame(
                    () => {

                        handleAcademicAction(
                            action,
                            scholar
                        );

                    }
                );

            }

        }
    );

}


/* =====================================================
                    ACTION MENU
====================================================== */

function showAcademicActionMenu(
    button,
    scholar
){

    closeAcademicActionMenu();


    const menu =
        document.createElement(
            "div"
        );


    menu.className =
        "academic-action-menu";


    menu.dataset.scholarId =
        scholar.id;


    menu.innerHTML = `

        <button
            type="button"
            data-action="view">

            <i class="fa-regular fa-eye"></i>

            View Academic Record

        </button>


        <button
            type="button"
            data-action="edit">

            <i class="fa-regular fa-pen-to-square"></i>

            Edit Academic Record

        </button>

    `;


    document.body.appendChild(
        menu
    );


    const rect =
        button.getBoundingClientRect();


    const menuWidth =
        190;

    const menuHeight =
        95;

    const spacing =
        6;


    let left =
        rect.right -
        menuWidth;


    let top =
        rect.bottom +
        spacing;


    left =
        Math.max(
            10,
            Math.min(
                left,
                window.innerWidth -
                    menuWidth -
                    10
            )
        );


    if(
        top +
        menuHeight >
        window.innerHeight -
        10
    ){

        top =
            rect.top -
            menuHeight -
            spacing;

    }


    menu.style.left =
        `${left}px`;


    menu.style.top =
        `${Math.max(
            10,
            top
        )}px`;


    requestAnimationFrame(
        () => {

            menu.classList.add(
                "show"
            );

        }
    );


    academicMenuOutsideClickHandler =
        event => {

            if(
                !menu.contains(
                    event.target
                )
                &&
                event.target !== button
            ){

                closeAcademicActionMenu();

            }

        };


    setTimeout(
        () => {

            document.addEventListener(
                "click",
                academicMenuOutsideClickHandler
            );

        },
        0
    );

}


/* =====================================================
                    CLOSE ACTION MENU
====================================================== */

function closeAcademicActionMenu(){

    const menu =
        document.querySelector(
            ".academic-action-menu"
        );


    if(menu){

        menu.remove();

    }


    if(
        academicMenuOutsideClickHandler
    ){

        document.removeEventListener(
            "click",
            academicMenuOutsideClickHandler
        );


        academicMenuOutsideClickHandler =
            null;

    }

}


/* =====================================================
                    ACTION HANDLER
====================================================== */

function handleAcademicAction(
    action,
    scholar
){

    if(
        action === "view"
    ){

        openAcademicDrawer(
            scholar,
            true
        );

        return;

    }


    if(
        action === "edit"
    ){

        openAcademicDrawer(
            scholar,
            false
        );

        return;

    }

}


/* =====================================================
                    DRAWER INITIALIZE
====================================================== */

function initializeAcademicDrawer(){

    const closeButton =
        document.getElementById(
            "closeAcademicDrawer"
        );


    const cancelButton =
        document.getElementById(
            "academicCancelBtn"
        );


    const overlay =
        document.getElementById(
            "academicDrawerOverlay"
        );


    const form =
        document.getElementById(
            "academicForm"
        );


    if(closeButton){

        closeButton.addEventListener(
            "click",
            closeAcademicDrawer
        );

    }


    if(cancelButton){

        cancelButton.addEventListener(
            "click",
            closeAcademicDrawer
        );

    }


    if(overlay){

        overlay.addEventListener(
            "click",
            closeAcademicDrawer
        );

    }


    if(form){

        form.addEventListener(
            "submit",
            saveAcademicRecord
        );

    }

}


/* =====================================================
                    OPEN DRAWER
====================================================== */

function openAcademicDrawer(
    scholar,
    viewOnly = false
){

    if(!scholar){

        return;

    }


    academicScholarSelected =
        scholar;


    academicDrawerMode =
        viewOnly
            ? "view"
            : "edit";


    const drawer =
        document.getElementById(
            "academicDrawer"
        );


    const overlay =
        document.getElementById(
            "academicDrawerOverlay"
        );


    const form =
        document.getElementById(
            "academicForm"
        );


    const title =
        document.getElementById(
            "academicDrawerTitle"
        );


    const label =
        document.getElementById(
            "academicDrawerModeLabel"
        );


    const footer =
        document.getElementById(
            "academicDrawerFooter"
        );


    const saveButton =
        document.getElementById(
            "academicSaveBtn"
        );


    if(!drawer){

        console.error(
            "academicDrawer was not found."
        );

        return;

    }


    fillAcademicDrawer(
        scholar
    );


    /*
        Scholar identity fields are
        always read-only.
    */

    [
        "academicScholarId",
        "academicStudentName",
        "academicSchoolName",
        "academicSchoolLevel",
        "academicGradeYear",
        "academicSchoolId"
    ]
    .forEach(
        id => {

            const field =
                document.getElementById(
                    id
                );


            if(field){

                field.readOnly =
                    true;

            }

        }
    );


    const editableFields = [

        "academicAverageGrade",
        "academicTargetGrade",
        "academicAcademicStatus",
        "academicRemarks"

    ];


    if(viewOnly){

        drawer.classList.add(
            "view-mode"
        );


        if(title){

            title.textContent =
                "Academic Information";

        }


        if(label){

            label.textContent =
                "VIEW ACADEMIC RECORD";

        }


        editableFields.forEach(
            id => {

                const field =
                    document.getElementById(
                        id
                    );


                if(field){

                    field.disabled =
                        true;

                }

            }
        );


        if(footer){

            footer.style.display =
                "none";

        }

    }

    else{

        drawer.classList.remove(
            "view-mode"
        );


        if(title){

            title.textContent =
                "Edit Academic Record";

        }


        if(label){

            label.textContent =
                "EDIT ACADEMIC RECORD";

        }


        editableFields.forEach(
            id => {

                const field =
                    document.getElementById(
                        id
                    );


                if(field){

                    field.disabled =
                        false;

                }

            }
        );


        if(footer){

            footer.style.display =
                "";

        }


        if(saveButton){

            saveButton.disabled =
                false;

            saveButton.innerHTML = `

                <i class="fa-solid fa-floppy-disk"></i>

                Save Changes

            `;

        }

    }


    drawer.classList.add(
        "show"
    );


    if(overlay){

        overlay.classList.add(
            "show"
        );

    }

}


/* =====================================================
                    FILL DRAWER
====================================================== */

function fillAcademicDrawer(
    scholar
){

    const fullName =
        getAcademicScholarName(
            scholar
        );


    const fields = {

        academicDatabaseId:
            scholar.id,

        academicScholarId:
            scholar.scholar_id,

        academicStudentName:
            fullName,

        academicSchoolName:
            scholar.school_name,

        academicSchoolLevel:
            scholar.school_level,

        academicGradeYear:
            scholar.grade_year,

        academicAverageGrade:
            scholar.average_grade,

        academicTargetGrade:
            scholar.target_grade,

        academicAcademicStatus:
            scholar.academic_status,

        academicSchoolId:
            scholar.school_id

    };


    Object.entries(
        fields
    ).forEach(
        ([id,value]) => {

            const field =
                document.getElementById(
                    id
                );


            if(field){

                field.value =
                    value ?? "";

            }

        }
    );


    /*
        academic_remarks is intentionally
        not populated because the current
        scholars API/database structure
        supplied does not contain that field.
    */

    const remarks =
        document.getElementById(
            "academicRemarks"
        );


    if(remarks){

        remarks.value =
            "";

    }

}


/* =====================================================
                    SAVE ACADEMIC RECORD
====================================================== */

async function saveAcademicRecord(
    event
){

    event.preventDefault();


    if(
        academicDrawerMode !==
        "edit"
    ){

        return;

    }


    if(
        !academicScholarSelected
    ){

        showAcademicToast(
            "No scholar record selected.",
            true
        );

        return;

    }


    const averageField =
        document.getElementById(
            "academicAverageGrade"
        );


    if(
        averageField &&
        !averageField.value.trim()
    ){

        averageField.focus();

        showAcademicToast(
            "Average grade is required.",
            true
        );

        return;

    }


    const saveButton =
        document.getElementById(
            "academicSaveBtn"
        );


    /*
        IMPORTANT:
        We only send academic fields.
        The PHP endpoint must handle
        action=update_academic.
    */

    const formData =
        new FormData();


    formData.append(
        "action",
        "update_academic"
    );


    formData.append(
        "id",
        academicScholarSelected.id
    );


    formData.append(
        "school_name",
        academicScholarSelected.school_name || ""
    );


    formData.append(
        "school_level",
        academicScholarSelected.school_level || ""
    );


    formData.append(
        "grade_year",
        academicScholarSelected.grade_year || ""
    );


    formData.append(
        "school_id",
        academicScholarSelected.school_id || ""
    );


    formData.append(
        "average_grade",
        document.getElementById(
            "academicAverageGrade"
        )?.value.trim() || ""
    );


    formData.append(
        "target_grade",
        document.getElementById(
            "academicTargetGrade"
        )?.value.trim() || ""
    );


    formData.append(
        "academic_status",
        document.getElementById(
            "academicAcademicStatus"
        )?.value.trim() || ""
    );


    if(saveButton){

        saveButton.disabled =
            true;


        saveButton.innerHTML = `

            <i class="fa-solid fa-spinner fa-spin"></i>

            Saving...

        `;

    }


    try{

        const response =
            await fetch(
                ACADEMIC_API,
                {
                    method:"POST",
                    body:formData,
                    cache:"no-store"
                }
            );


        const responseText =
            await response.text();


        console.log(
            "Academic update response:",
            responseText
        );


        let result;


        try{

            result =
                JSON.parse(
                    responseText
                );

        }

        catch(error){

            throw new Error(
                "The server returned an invalid response."
            );

        }


        if(!response.ok){

            throw new Error(
                result.message ||
                "Unable to update academic record."
            );

        }


        if(!result.success){

            throw new Error(
                result.message ||
                "Unable to update academic record."
            );

        }


        closeAcademicDrawer();


        showAcademicToast(
            "Academic record updated successfully."
        );


        /*
            Reload from the database.
            This guarantees Academics and
            Tracking use the latest values.
        */

        await loadAcademicScholars();

    }

    catch(error){

        console.error(
            "Academic save error:",
            error
        );


        showAcademicToast(
            error.message ||
            "Unable to update academic record.",
            true
        );

    }

    finally{

        if(saveButton){

            saveButton.disabled =
                false;


            saveButton.innerHTML = `

                <i class="fa-solid fa-floppy-disk"></i>

                Save Changes

            `;

        }

    }

}


/* =====================================================
                    CLOSE DRAWER
====================================================== */

function closeAcademicDrawer(){

    const drawer =
        document.getElementById(
            "academicDrawer"
        );


    const overlay =
        document.getElementById(
            "academicDrawerOverlay"
        );


    const footer =
        document.getElementById(
            "academicDrawerFooter"
        );


    academicScholarSelected =
        null;


    academicDrawerMode =
        "edit";


    if(drawer){

        drawer.classList.remove(
            "show",
            "view-mode"
        );

    }


    if(overlay){

        overlay.classList.remove(
            "show"
        );

    }


    if(footer){

        footer.style.display =
            "";

    }

}


/* =====================================================
                    PAGINATION
====================================================== */

function initializeAcademicPagination(){

    const pagination =
        document.getElementById(
            "academicPagination"
        );


    if(!pagination){

        return;

    }


    pagination.addEventListener(
        "click",
        event => {

            const button =
                event.target.closest(
                    "button"
                );


            if(!button){

                return;

            }


            const page =
                button.dataset.page;


            const totalPages =
                Math.ceil(
                    filteredAcademicScholars.length /
                    ACADEMIC_RECORDS_PER_PAGE
                );


            if(
                page === "prev"
            ){

                if(
                    academicCurrentPage >
                    1
                ){

                    academicCurrentPage--;

                    renderAcademicTable();

                    renderAcademicPagination();

                }

                return;

            }


            if(
                page === "next"
            ){

                if(
                    academicCurrentPage <
                    totalPages
                ){

                    academicCurrentPage++;

                    renderAcademicTable();

                    renderAcademicPagination();

                }

                return;

            }


            const selectedPage =
                Number(page);


            if(
                selectedPage >= 1
                &&
                selectedPage <= totalPages
            ){

                academicCurrentPage =
                    selectedPage;

                renderAcademicTable();

                renderAcademicPagination();

            }

        }
    );

}


/* =====================================================
                    RENDER PAGINATION
====================================================== */

function renderAcademicPagination(){

    const container =
        document.getElementById(
            "academicPagination"
        );


    if(!container){

        return;

    }


    container.innerHTML =
        "";


    const totalPages =
        Math.ceil(
            filteredAcademicScholars.length /
            ACADEMIC_RECORDS_PER_PAGE
        );


    if(
        totalPages <= 1
    ){

        return;

    }


    /*
        PREVIOUS
    */

    const previous =
        document.createElement(
            "button"
        );


    previous.type =
        "button";


    previous.dataset.page =
        "prev";


    previous.innerHTML =
        `<i class="fa-solid fa-chevron-left"></i>`;


    previous.disabled =
        academicCurrentPage === 1;


    container.appendChild(
        previous
    );


    /*
        PAGE NUMBERS
    */

    for(
        let page = 1;
        page <= totalPages;
        page++
    ){

        const button =
            document.createElement(
                "button"
            );


        button.type =
            "button";


        button.dataset.page =
            page;


        button.textContent =
            page;


        if(
            page ===
            academicCurrentPage
        ){

            button.classList.add(
                "active"
            );

        }


        container.appendChild(
            button
        );

    }


    /*
        NEXT
    */

    const next =
        document.createElement(
            "button"
        );


    next.type =
        "button";


    next.dataset.page =
        "next";


    next.innerHTML =
        `<i class="fa-solid fa-chevron-right"></i>`;


    next.disabled =
        academicCurrentPage ===
        totalPages;


    container.appendChild(
        next
    );

}


/* =====================================================
                    DATE FORMAT
====================================================== */

function formatAcademicDate(
    value
){

    if(!value){

        return "-";

    }


    const date =
        new Date(
            value
        );


    if(
        Number.isNaN(
            date.getTime()
        )
    ){

        return escapeAcademicHtml(
            value
        );

    }


    return date.toLocaleDateString(
        "en-US",
        {
            month:"short",
            day:"numeric",
            year:"numeric"
        }
    );

}


/* =====================================================
                    HTML ESCAPE
====================================================== */

function escapeAcademicHtml(
    value
){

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


/* =====================================================
                    TOAST
====================================================== */

function showAcademicToast(
    message,
    isError = false
){

    let toast =
        document.querySelector(
            ".academic-toast"
        );


    if(!toast){

        toast =
            document.createElement(
                "div"
            );


        toast.className =
            "academic-toast";


        document.body.appendChild(
            toast
        );

    }


    toast.innerHTML = `

        <i class="fa-solid ${
            isError
                ? "fa-circle-exclamation"
                : "fa-circle-check"
        }"></i>

        <span>
            ${escapeAcademicHtml(
                message
            )}
        </span>

    `;


    toast.classList.toggle(
        "error",
        isError
    );


    requestAnimationFrame(
        () => {

            toast.classList.add(
                "show"
            );

        }
    );


    clearTimeout(
        window.academicToastTimer
    );


    window.academicToastTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            2500
        );

}