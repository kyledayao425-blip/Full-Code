console.log("JPIC.IDC admin-tracking.js loaded");

/* =====================================================
        JPIC.IDC ADMIN TRACKING
        DATABASE CONNECTED JAVASCRIPT
====================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeTracking();

    }
);


/* =====================================================
                CONFIGURATION
====================================================== */

const TRACKING_API =
    "../php/admin-tracking.php";

const RECORDS_PER_PAGE =
    10;


let scholars = [];

let filteredScholars = [];

let currentPage = 1;

let currentTab = "all";

let scholarToDelete = null;

let trackingMenuOutsideClickHandler = null;

/*
    Drawer mode:
    "view"   = view only
    "edit"   = edit existing scholar
    "create" = add new scholar
*/

let scholarDrawerMode = "edit";


/* =====================================================
                INITIALIZE
====================================================== */

function initializeTracking(){

    initializeTrackingSearch();

    initializeTrackingTabs();

    initializeTrackingActions();

    initializeTrackingPagination();

    initializeDrawer();

    initializeDeleteModal();

    initializeNewEntryButton();

    loadScholars();

}


/* =====================================================
                LOAD SCHOLARS
====================================================== */

async function loadScholars(){

    const tbody =
        document.getElementById(
            "trackingBody"
        );

    if(!tbody){

        return;

    }


    tbody.innerHTML = `

        <tr>

            <td colspan="9">

                <div class="tracking-loading">

                    <i class="fa-solid fa-spinner fa-spin"></i>

                    Loading scholar records...

                </div>

            </td>

        </tr>

    `;


    try{

        const response =
            await fetch(
                `${TRACKING_API}?action=list`,
                {
                    method:"GET",
                    cache:"no-store"
                }
            );


        const responseText =
            await response.text();


        let result;


        try{

            result =
                JSON.parse(
                    responseText
                );

        }

        catch(jsonError){

            console.error(
                "Invalid JSON response from tracking API:",
                responseText
            );

            throw new Error(
                "The server returned an invalid response. Please check admin-tracking.php."
            );

        }


        if(!response.ok){

            throw new Error(
                result.message ||
                "Unable to load scholars."
            );

        }


        if(!result.success){

            throw new Error(
                result.message ||
                "Unable to load scholars."
            );

        }


        scholars =
            Array.isArray(result.data)
                ? result.data
                : [];


        const totalElement =
            document.getElementById(
                "totalScholars"
            );


        if(totalElement){

            totalElement.textContent =
                scholars.length;

        }


        currentPage =
            1;


        applyTrackingFilters();

    }

    catch(error){

        console.error(
            "Tracking load error:",
            error
        );


        tbody.innerHTML = `

            <tr>

                <td colspan="9">

                    <div class="tracking-loading">

                        <i class="fa-solid fa-circle-exclamation"></i>

                        ${escapeHtml(
                            error.message ||
                            "Unable to load scholar records."
                        )}

                    </div>

                </td>

            </tr>

        `;

    }

}


/* =====================================================
                FILTERS
====================================================== */

function applyTrackingFilters(){

    const searchInput =
        document.getElementById(
            "trackingSearch"
        );


    const keyword =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    filteredScholars =
        scholars.filter(
            scholar => {

                const searchableText = [

                    scholar.scholar_id,

                    scholar.first_name,

                    scholar.middle_name,

                    scholar.last_name,

                    scholar.school_name,

                    scholar.school_level,

                    scholar.grade_year,

                    scholar.academic_status,

                    scholar.status

                ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase();


                const matchesSearch =
                    searchableText.includes(
                        keyword
                    );


                let matchesTab = true;


                if(currentTab === "active"){

                    matchesTab =
                        String(
                            scholar.status || ""
                        ).toLowerCase()
                        === "active";

                }


                if(currentTab === "attention"){

                    const academicStatus =
                        String(
                            scholar.academic_status || ""
                        ).toLowerCase();


                    const scholarshipStatus =
                        String(
                            scholar.status || ""
                        ).toLowerCase();


                    matchesTab =

                        academicStatus.includes(
                            "warning"
                        )

                        ||

                        academicStatus.includes(
                            "probation"
                        )

                        ||

                        academicStatus.includes(
                            "fail"
                        )

                        ||

                        academicStatus.includes(
                            "danger"
                        )

                        ||

                        scholarshipStatus ===
                            "pending"

                        ||

                        scholarshipStatus ===
                            "discontinued";

                }


                return (
                    matchesSearch &&
                    matchesTab
                );

            }
        );


    currentPage =
        Math.min(
            currentPage,
            Math.max(
                1,
                Math.ceil(
                    filteredScholars.length /
                    RECORDS_PER_PAGE
                )
            )
        );


    renderTrackingTable();

    renderPagination();

}


/* =====================================================
                RENDER TABLE
====================================================== */

function renderTrackingTable(){

    const tbody =
        document.getElementById(
            "trackingBody"
        );


    const emptyState =
        document.getElementById(
            "trackingEmpty"
        );


    if(!tbody){

        return;

    }


    tbody.innerHTML =
        "";


    const startIndex =
        (
            currentPage - 1
        ) *
        RECORDS_PER_PAGE;


    const pageData =
        filteredScholars.slice(
            startIndex,
            startIndex +
                RECORDS_PER_PAGE
        );


    if(pageData.length === 0){

        if(emptyState){

            emptyState.classList.add(
                "show"
            );

        }


        updateTrackingCount(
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
                getScholarName(
                    scholar
                );


            const academicClass =
                getAcademicStatusClass(
                    scholar.academic_status
                );


            const statusClass =
                getStatusClass(
                    scholar.status
                );


            row.innerHTML = `

                <td>
                    ${escapeHtml(
                        scholar.scholar_id || "-"
                    )}
                </td>


                <td>
                    ${escapeHtml(
                        fullName
                    )}
                </td>


                <td>
                    ${escapeHtml(
                        scholar.school_name || "-"
                    )}
                </td>


                <td>
                    ${escapeHtml(
                        scholar.grade_year || "-"
                    )}
                </td>


                <td>
                    ${escapeHtml(
                        scholar.average_grade || "-"
                    )}
                </td>


                <td>

                    <span class="tracking-status ${academicClass}">

                        ${escapeHtml(
                            scholar.academic_status || "Not Set"
                        )}

                    </span>

                </td>


                <td>

                    <span class="tracking-status ${statusClass}">

                        ${escapeHtml(
                            scholar.status || "Active"
                        )}

                    </span>

                </td>


                <td>
                    ${formatDate(
                        scholar.updated_at
                    )}
                </td>


                <td>

                    <button
                        class="tracking-action-btn"
                        type="button"
                        data-id="${escapeHtml(
                            scholar.id
                        )}"
                        aria-label="Scholar actions">

                        <i class="fa-solid fa-ellipsis-vertical"></i>

                    </button>

                </td>

            `;


            tbody.appendChild(
                row
            );

        }
    );


    updateTrackingCount(
        filteredScholars.length
    );

}


/* =====================================================
                NAME
====================================================== */

function getScholarName(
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
                STATUS CLASS
====================================================== */

function getStatusClass(
    status
){

    const value =
        String(
            status || ""
        )
        .toLowerCase();


    if(
        value === "pending" ||
        value === "probation"
    ){

        return "warning";

    }


    if(
        value === "discontinued" ||
        value === "danger" ||
        value === "flagged"
    ){

        return "danger";

    }


    return "";

}


/* =====================================================
                ACADEMIC CLASS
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
        value.includes("warning") ||
        value.includes("probation")
    ){

        return "warning";

    }


    if(
        value.includes("fail") ||
        value.includes("danger")
    ){

        return "danger";

    }


    return "";

}


/* =====================================================
                SEARCH
====================================================== */

function initializeTrackingSearch(){

    const searchInput =
        document.getElementById(
            "trackingSearch"
        );


    if(!searchInput){

        return;

    }


    searchInput.addEventListener(
        "input",
        () => {

            currentPage =
                1;


            applyTrackingFilters();

        }
    );

}


/* =====================================================
                COUNT
====================================================== */

function updateTrackingCount(
    count
){

    const countElement =
        document.getElementById(
            "resultCount"
        );


    const summary =
        document.getElementById(
            "trackingSummary"
        );


    if(countElement){

        countElement.textContent =
            `${count} Record${count === 1 ? "" : "s"}`;

    }


    if(summary){

        if(count === 0){

            summary.textContent =
                "No records found";

            return;

        }


        const start =
            (
                currentPage - 1
            ) *
            RECORDS_PER_PAGE +
            1;


        const end =
            Math.min(
                start +
                    RECORDS_PER_PAGE -
                    1,
                count
            );


        summary.textContent =
            `Showing ${start} to ${end} of ${count} Entries`;

    }

}


/* =====================================================
                TABS
====================================================== */

function initializeTrackingTabs(){

    const tabs =
        document.querySelectorAll(
            ".tracking-tab"
        );


    tabs.forEach(
        tab => {

            tab.addEventListener(
                "click",
                () => {

                    tabs.forEach(
                        item => {

                            item.classList.remove(
                                "active"
                            );

                        }
                    );


                    tab.classList.add(
                        "active"
                    );


                    currentTab =
                        tab.dataset.tab ||
                        "all";


                    currentPage =
                        1;


                    applyTrackingFilters();

                }
            );

        }
    );

}


/* =====================================================
                ACTION BUTTONS
====================================================== */

function initializeTrackingActions(){

    document.addEventListener(
        "click",
        event => {

            const actionButton =
                event.target.closest(
                    ".tracking-action-btn"
                );


            if(actionButton){

                event.preventDefault();

                event.stopPropagation();


                const scholar =
                    scholars.find(
                        item =>
                            String(item.id) ===
                            String(
                                actionButton.dataset.id
                            )
                    );


                if(!scholar){

                    console.error(
                        "Scholar not found for action button:",
                        actionButton.dataset.id
                    );

                    return;

                }


                showTrackingActionMenu(
                    actionButton,
                    scholar
                );


                return;

            }


            const menuAction =
                event.target.closest(
                    ".tracking-action-menu button"
                );


            if(menuAction){

                event.preventDefault();

                event.stopPropagation();


                const menu =
                    menuAction.closest(
                        ".tracking-action-menu"
                    );


                if(!menu){

                    return;

                }


                const action =
                    menuAction.dataset.action;


                const scholarId =
                    menu.dataset.scholarId;


                const scholar =
                    scholars.find(
                        item =>
                            String(item.id) ===
                            String(scholarId)
                    );


                if(!scholar){

                    console.error(
                        "Scholar not found for menu action:",
                        scholarId
                    );

                    closeTrackingActionMenu();

                    return;

                }


                closeTrackingActionMenu();


                requestAnimationFrame(
                    () => {

                        handleTrackingAction(
                            action,
                            scholar
                        );

                    }
                );


                return;

            }

        }
    );

}


/* =====================================================
                ACTION MENU
====================================================== */

function showTrackingActionMenu(
    button,
    scholar
){

    closeTrackingActionMenu();


    const menu =
        document.createElement(
            "div"
        );


    menu.className =
        "tracking-action-menu";


    menu.dataset.scholarId =
        scholar.id;


    menu.innerHTML = `

        <button type="button"
                data-action="view">

            <i class="fa-regular fa-eye"></i>

            View Record

        </button>


        <button type="button"
                data-action="edit">

            <i class="fa-regular fa-pen-to-square"></i>

            Edit Scholar

        </button>


        <button type="button"
                data-action="delete"
                class="delete-action">

            <i class="fa-regular fa-trash-can"></i>

            Delete Scholar

        </button>

    `;


    document.body.appendChild(
        menu
    );


    const rect =
        button.getBoundingClientRect();


    const menuWidth =
        155;

    const menuHeight =
        130;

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


    menu.style.zIndex =
        "9999";


    requestAnimationFrame(
        () => {

            menu.classList.add(
                "show"
            );

        }
    );


    trackingMenuOutsideClickHandler =
        event => {

            if(
                !menu.contains(
                    event.target
                )
                &&
                event.target !== button
            ){

                closeTrackingActionMenu();

            }

        };


    setTimeout(
        () => {

            document.addEventListener(
                "click",
                trackingMenuOutsideClickHandler
            );

        },
        0
    );

}


/* =====================================================
                ACTION HANDLER
====================================================== */

function handleTrackingAction(
    action,
    scholar
){

    if(!scholar){

        console.error(
            "No scholar supplied to action handler."
        );

        return;

    }


    console.log(
        "Tracking action:",
        action,
        scholar
    );


    switch(action){

        case "view":

            openScholarDrawer(
                scholar,
                true
            );

            break;


        case "edit":

            openScholarDrawer(
                scholar,
                false
            );

            break;


        case "delete":

            console.log(
                "Delete selected for:",
                scholar
            );


            openDeleteModal(
                scholar
            );

            break;


        default:

            console.warn(
                "Unknown tracking action:",
                action
            );

    }

}


/* =====================================================
                CLOSE ACTION MENU
====================================================== */

function closeTrackingActionMenu(){

    const menu =
        document.querySelector(
            ".tracking-action-menu"
        );


    if(menu){

        menu.remove();

    }


    if(
        trackingMenuOutsideClickHandler
    ){

        document.removeEventListener(
            "click",
            trackingMenuOutsideClickHandler
        );


        trackingMenuOutsideClickHandler =
            null;

    }

}


/* =====================================================
                PAGINATION
====================================================== */

function initializeTrackingPagination(){

    const pagination =
        document.getElementById(
            "trackingPagination"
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


            if(page === "prev"){

                if(currentPage > 1){

                    currentPage--;

                    renderTrackingTable();

                    renderPagination();

                }

                return;

            }


            if(page === "next"){

                const totalPages =
                    Math.ceil(
                        filteredScholars.length /
                        RECORDS_PER_PAGE
                    );


                if(currentPage < totalPages){

                    currentPage++;

                    renderTrackingTable();

                    renderPagination();

                }

                return;

            }


            currentPage =
                Number(page);


            renderTrackingTable();

            renderPagination();

        }
    );

}


/* =====================================================
                RENDER PAGINATION
====================================================== */

function renderPagination(){

    const container =
        document.getElementById(
            "trackingPagination"
        );


    if(!container){

        return;

    }


    container.innerHTML =
        "";


    const totalPages =
        Math.ceil(
            filteredScholars.length /
            RECORDS_PER_PAGE
        );


    if(totalPages <= 1){

        return;

    }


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
        currentPage === 1;


    container.appendChild(
        previous
    );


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
            page === currentPage
        ){

            button.classList.add(
                "active"
            );

        }


        container.appendChild(
            button
        );

    }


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
        currentPage === totalPages;


    container.appendChild(
        next
    );

}


/* =====================================================
                DRAWER
====================================================== */

function initializeDrawer(){

    const closeButton =
        document.getElementById(
            "closeScholarDrawer"
        );


    const cancelButton =
        document.getElementById(
            "drawerCancelBtn"
        );


    const overlay =
        document.getElementById(
            "scholarDrawerOverlay"
        );


    const form =
        document.getElementById(
            "scholarForm"
        );


    if(closeButton){

        closeButton.addEventListener(
            "click",
            closeScholarDrawer
        );

    }


    if(cancelButton){

        cancelButton.addEventListener(
            "click",
            closeScholarDrawer
        );

    }


    if(overlay){

        overlay.addEventListener(
            "click",
            closeScholarDrawer
        );

    }


    if(form){

        form.addEventListener(
            "submit",
            saveScholar
        );

    }

}


/* =====================================================
                ADD SCHOLAR BUTTON
====================================================== */

function initializeNewEntryButton(){

    const button =
        document.getElementById(
            "newEntryBtn"
        );


    if(!button){

        console.warn(
            "Add Scholar button was not found."
        );

        return;

    }


    button.addEventListener(
        "click",
        event => {

            event.preventDefault();

            event.stopPropagation();


            closeTrackingActionMenu();


            openAddScholarDrawer();

        }
    );

}


/* =====================================================
                OPEN ADD SCHOLAR
====================================================== */

function openAddScholarDrawer(){

    console.log(
        "Opening Add Scholar drawer."
    );


    const drawer =
        document.getElementById(
            "scholarDrawer"
        );


    const overlay =
        document.getElementById(
            "scholarDrawerOverlay"
        );


    const form =
        document.getElementById(
            "scholarForm"
        );


    const title =
        document.getElementById(
            "drawerTitle"
        );


    const label =
        document.getElementById(
            "drawerModeLabel"
        );


    const footer =
        document.getElementById(
            "drawerFooter"
        );


    const saveButton =
        document.getElementById(
            "drawerSaveBtn"
        );


    if(!drawer){

        console.error(
            "scholarDrawer element was not found."
        );

        return;

    }


    scholarDrawerMode =
        "create";


    /*
        Clear existing scholar information.
    */

    if(form){

        form.reset();


        const hiddenId =
            document.getElementById(
                "scholarDatabaseId"
            );


        if(hiddenId){

            hiddenId.value =
                "";

        }


        form.querySelectorAll(
            "input, select, textarea"
        ).forEach(
            field => {

                field.disabled =
                    false;

            }
        );

    }


    /*
        Default scholarship status.
    */

    const statusField =
        document.getElementById(
            "scholarStatus"
        );


    if(statusField){

        statusField.value =
            "Active";

    }


    /*
        Set heading.
    */

    if(title){

        title.textContent =
            "Add Scholar";

    }


    if(label){

        label.textContent =
            "ADD SCHOLAR";

    }


    drawer.classList.remove(
        "view-mode"
    );


    if(footer){

        footer.style.display =
            "";

    }


    if(saveButton){

        saveButton.disabled =
            false;

        saveButton.innerHTML = `

            <i class="fa-solid fa-plus"></i>

            Add Scholar

        `;

    }


    drawer.style.visibility =
        "visible";


    drawer.style.zIndex =
        "10001";


    if(overlay){

        overlay.style.zIndex =
            "10000";

    }


    drawer.classList.add(
        "show"
    );


    if(overlay){

        overlay.classList.add(
            "show"
        );

    }


    /*
        Focus Scholar ID so the user can
        immediately begin entering data.
    */

    setTimeout(
        () => {

            const scholarId =
                document.getElementById(
                    "scholarId"
                );


            if(scholarId){

                scholarId.focus();

            }

        },
        300
    );


    console.log(
        "Add Scholar drawer opened successfully."
    );

}


/* =====================================================
                OPEN DRAWER
====================================================== */

function openScholarDrawer(
    scholar,
    viewOnly = false
){

    console.log(
        "Opening scholar drawer:",
        scholar,
        "View only:",
        viewOnly
    );


    const drawer =
        document.getElementById(
            "scholarDrawer"
        );


    const overlay =
        document.getElementById(
            "scholarDrawerOverlay"
        );


    const form =
        document.getElementById(
            "scholarForm"
        );


    const title =
        document.getElementById(
            "drawerTitle"
        );


    const label =
        document.getElementById(
            "drawerModeLabel"
        );


    const footer =
        document.getElementById(
            "drawerFooter"
        );


    const saveButton =
        document.getElementById(
            "drawerSaveBtn"
        );


    if(!drawer){

        console.error(
            "scholarDrawer element was not found."
        );

        return;

    }


    if(!scholar){

        console.error(
            "No scholar data supplied to drawer."
        );

        return;

    }


    scholarDrawerMode =
        viewOnly
            ? "view"
            : "edit";


    fillScholarForm(
        scholar
    );


    if(form){

        form.querySelectorAll(
            "input, select, textarea"
        ).forEach(
            field => {

                if(
                    field.type !== "hidden"
                ){

                    field.disabled =
                        false;

                }

            }
        );

    }


    if(viewOnly){

        drawer.classList.add(
            "view-mode"
        );


        if(title){

            title.textContent =
                "Scholar Record";

        }


        if(label){

            label.textContent =
                "VIEW SCHOLAR";

        }


        if(form){

            form.querySelectorAll(
                "input:not([type='hidden']), select, textarea"
            ).forEach(
                field => {

                    field.disabled =
                        true;

                }
            );

        }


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
                "Edit Scholar";

        }


        if(label){

            label.textContent =
                "EDIT SCHOLAR";

        }


        if(form){

            form.querySelectorAll(
                "input:not([type='hidden']), select, textarea"
            ).forEach(
                field => {

                    field.disabled =
                        false;

                }
            );

        }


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


    drawer.style.visibility =
        "visible";


    drawer.style.zIndex =
        "10001";


    if(overlay){

        overlay.style.zIndex =
            "10000";

    }


    drawer.classList.add(
        "show"
    );


    if(overlay){

        overlay.classList.add(
            "show"
        );

    }


    console.log(
        "Scholar drawer opened successfully."
    );

}


/* =====================================================
                CLOSE DRAWER
====================================================== */

function closeScholarDrawer(){

    const drawer =
        document.getElementById(
            "scholarDrawer"
        );


    const overlay =
        document.getElementById(
            "scholarDrawerOverlay"
        );


    const saveButton =
        document.getElementById(
            "drawerSaveBtn"
        );


    scholarDrawerMode =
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


    if(saveButton){

        saveButton.disabled =
            false;

        saveButton.innerHTML = `

            <i class="fa-solid fa-floppy-disk"></i>

            Save Changes

        `;

    }

}


/* =====================================================
                FILL FORM
====================================================== */

function fillScholarForm(
    scholar
){

    if(!scholar){

        return;

    }


    const fields = {

        scholarDatabaseId:
            scholar.id,

        scholarId:
            scholar.scholar_id,

        lrnNumber:
            scholar.lrn_number,

        firstName:
            scholar.first_name,

        middleName:
            scholar.middle_name,

        lastName:
            scholar.last_name,

        gender:
            scholar.gender,

        birthDate:
            scholar.birth_date,

        age:
            scholar.age,

        areaCode:
            scholar.area_code,

        barangayCity:
            scholar.barangay_city,

        completeAddress:
            scholar.complete_address,

        schoolName:
            scholar.school_name,

        schoolLevel:
            scholar.school_level,

        gradeYear:
            scholar.grade_year,

        schoolId:
            scholar.school_id,

        averageGrade:
            scholar.average_grade,

        academicStatus:
            scholar.academic_status,

        targetGrade:
            scholar.target_grade,

        scholarStatus:
            scholar.status,

        yearsSponsored:
            scholar.years_sponsored,

        monthlyIncome:
            scholar.monthly_income,

        fatherName:
            scholar.father_name,

        fatherOccupation:
            scholar.father_occupation,

        motherName:
            scholar.mother_name,

        motherOccupation:
            scholar.mother_occupation,

        guardianName:
            scholar.guardian_name,

        guardianRelation:
            scholar.guardian_relation,

        guardianContact:
            scholar.guardian_contact,

        guardianOccupation:
            scholar.guardian_occupation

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
                    value ??
                    "";

            }

        }
    );

}


/* =====================================================
                SAVE / CREATE SCHOLAR
====================================================== */

async function saveScholar(
    event
){

    event.preventDefault();


    const form =
        document.getElementById(
            "scholarForm"
        );


    if(!form){

        return;

    }


    const saveButton =
        document.getElementById(
            "drawerSaveBtn"
        );


    const isCreating =
        scholarDrawerMode ===
        "create";


    const action =
        isCreating
            ? "create"
            : "update";


    /*
        HTML required fields are checked here
        before sending anything to PHP.
    */

    if(
        !form.checkValidity()
    ){

        form.reportValidity();

        return;

    }


    const formData =
        new FormData(
            form
        );


    /*
        Explicitly remove the database ID
        when creating a new scholar.
    */

    if(isCreating){

        formData.delete(
            "id"
        );

        formData.delete(
            "scholarDatabaseId"
        );

    }


    formData.set(
        "action",
        action
    );


    if(saveButton){

        saveButton.disabled =
            true;


        saveButton.innerHTML = `

            <i class="fa-solid fa-spinner fa-spin"></i>

            ${isCreating ? "Adding..." : "Saving..."}

        `;

    }


    console.log(
        "Sending scholar request:",
        action
    );


    try{

        const response =
            await fetch(
                TRACKING_API,
                {
                    method:"POST",
                    body:formData,
                    cache:"no-store"
                }
            );


        const responseText =
            await response.text();


        console.log(
            "Tracking API response:",
            responseText
        );


        let result;


        try{

            result =
                JSON.parse(
                    responseText
                );

        }

        catch(jsonError){

            console.error(
                "Invalid JSON returned by admin-tracking.php:",
                responseText
            );

            throw new Error(
                "The server returned an invalid response. Please check admin-tracking.php and the database connection."
            );

        }


        if(!response.ok){

            throw new Error(
                result.message ||
                (
                    isCreating
                        ? "Unable to add scholar."
                        : "Unable to save scholar."
                )
            );

        }


        if(!result.success){

            throw new Error(
                result.message ||
                (
                    isCreating
                        ? "Unable to add scholar."
                        : "Unable to save scholar."
                )
            );

        }


        /*
            Close the drawer after successful
            database operation.
        */

        closeScholarDrawer();


        /*
            Reload the scholar list directly
            from the database.
        */

        await loadScholars();


        /*
            Return to the first page so the newly
            added record can be displayed.
        */

        currentPage =
            1;


        applyTrackingFilters();


        showTrackingToast(
            isCreating
                ? "Scholar added successfully."
                : "Scholar record updated successfully."
        );


    }

    catch(error){

        console.error(
            isCreating
                ? "Add scholar error:"
                : "Save error:",
            error
        );


        showTrackingToast(
            error.message ||
            (
                isCreating
                    ? "Unable to add scholar."
                    : "Unable to save scholar."
            )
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
                DELETE MODAL
====================================================== */

function initializeDeleteModal(){

    const cancelButton =
        document.getElementById(
            "cancelDelete"
        );


    const confirmButton =
        document.getElementById(
            "confirmDelete"
        );


    if(cancelButton){

        cancelButton.addEventListener(
            "click",
            closeDeleteModal
        );

    }


    if(confirmButton){

        confirmButton.addEventListener(
            "click",
            deleteScholar
        );

    }

}


/* =====================================================
                OPEN DELETE
====================================================== */

function openDeleteModal(
    scholar
){

    console.log(
        "Opening delete modal:",
        scholar
    );


    if(!scholar){

        console.error(
            "No scholar supplied for deletion."
        );

        return;

    }


    scholarToDelete =
        scholar;


    const modal =
        document.getElementById(
            "deleteModal"
        );


    const message =
        document.getElementById(
            "deleteMessage"
        );


    if(!modal){

        console.error(
            "Delete modal element was not found."
        );

        return;

    }


    if(message){

        message.textContent =
            `Are you sure you want to permanently delete ${getScholarName(scholar)}'s record?`;

    }


    modal.classList.add(
        "show"
    );


    console.log(
        "Delete modal opened."
    );

}


/* =====================================================
                CLOSE DELETE
====================================================== */

function closeDeleteModal(){

    const modal =
        document.getElementById(
            "deleteModal"
        );


    scholarToDelete =
        null;


    if(modal){

        modal.classList.remove(
            "show"
        );

    }

}


/* =====================================================
                DELETE SCHOLAR
====================================================== */

async function deleteScholar(){

    if(!scholarToDelete){

        return;

    }


    const confirmButton =
        document.getElementById(
            "confirmDelete"
        );


    const formData =
        new FormData();


    formData.append(
        "action",
        "delete"
    );


    formData.append(
        "id",
        scholarToDelete.id
    );


    if(confirmButton){

        confirmButton.disabled =
            true;

        confirmButton.innerHTML = `

            <i class="fa-solid fa-spinner fa-spin"></i>

            Deleting...

        `;

    }


    try{

        const response =
            await fetch(
                TRACKING_API,
                {
                    method:"POST",
                    body:formData,
                    cache:"no-store"
                }
            );


        const responseText =
            await response.text();


        let result;


        try{

            result =
                JSON.parse(
                    responseText
                );

        }

        catch(jsonError){

            console.error(
                "Invalid delete response:",
                responseText
            );

            throw new Error(
                "The server returned an invalid response."
            );

        }


        if(!response.ok){

            throw new Error(
                result.message ||
                "Unable to delete scholar."
            );

        }


        if(!result.success){

            throw new Error(
                result.message ||
                "Unable to delete scholar."
            );

        }


        closeDeleteModal();


        showTrackingToast(
            "Scholar deleted successfully."
        );


        await loadScholars();

    }

    catch(error){

        console.error(
            "Delete error:",
            error
        );


        showTrackingToast(
            error.message ||
            "Unable to delete scholar."
        );

    }

    finally{

        if(confirmButton){

            confirmButton.disabled =
                false;

            confirmButton.innerHTML = `

                <i class="fa-solid fa-trash"></i>

                Delete Scholar

            `;

        }

    }

}


/* =====================================================
                DATE
====================================================== */

function formatDate(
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

        return value;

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

function escapeHtml(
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

function showTrackingToast(
    message
){

    let toast =
        document.querySelector(
            ".tracking-toast"
        );


    if(!toast){

        toast =
            document.createElement(
                "div"
            );


        toast.className =
            "tracking-toast";


        document.body.appendChild(
            toast
        );

    }


    toast.innerHTML = `

        <i class="fa-solid fa-circle-check"></i>

        <span>
            ${escapeHtml(message)}
        </span>

    `;


    requestAnimationFrame(
        () => {

            toast.classList.add(
                "show"
            );

        }
    );


    clearTimeout(
        window.trackingToastTimer
    );


    window.trackingToastTimer =
        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            2500
        );

}