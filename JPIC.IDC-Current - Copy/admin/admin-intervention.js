/* =====================================================
        JPIC.IDC ADMIN INTERVENTIONS
        PAGE-SPECIFIC JAVASCRIPT
====================================================== */


/* =====================================================
                PAGE INITIALIZATION
====================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {

        initializeInterventions();

        initializeInterventionSearch();

        initializeInterventionFilters();

        initializeInterventionReset();

        initializeInterventionModal();

    }
);



/* =====================================================
                INTERVENTION DATA
====================================================== */

let interventionRecords = [];

let filteredInterventionRecords = [];

let currentIntervention = null;



/* =====================================================
                INITIALIZE INTERVENTIONS
====================================================== */

async function initializeInterventions(){

    const tableBody =
        document.getElementById(
            "interventionTableBody"
        );


    if(tableBody){

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    style="
                        padding:50px 20px;
                        text-align:center;
                        color:#89958E;
                        font-size:8px;
                    "
                >

                    <i
                        class="fa-solid fa-spinner fa-spin"
                        style="
                            margin-right:6px;
                            color:#34744D;
                        "
                    ></i>

                    Loading intervention records...

                </td>

            </tr>

        `;

    }


    try {

        const response =
            await fetch(
                "../php/scholar-interventions.php",
                {
                    method:"GET",
                    headers:{
                        "Accept":"application/json"
                    }
                }
            );


        if(!response.ok){

            throw new Error(
                `HTTP error: ${response.status}`
            );

        }


        const result =
            await response.json();


        if(
            !result.success ||
            !Array.isArray(
                result.interventions
            )
        ){

            throw new Error(
                result.message ||
                "Invalid intervention response."
            );

        }


        interventionRecords =
            result.interventions.map(
                intervention => {

                    return normalizeIntervention(
                        intervention
                    );

                }
            );


        /*
            MOST RECENT INTERVENTION FIRST

            The database id is AUTO_INCREMENT,
            so the newest record normally has
            the highest id.
        */

        interventionRecords.sort(
            (
                first,
                second
            ) => {

                const firstId =
                    Number(
                        first.id || 0
                    );


                const secondId =
                    Number(
                        second.id || 0
                    );


                return secondId - firstId;

            }
        );


        filteredInterventionRecords =
            [
                ...interventionRecords
            ];


        renderInterventions(
            filteredInterventionRecords
        );


        updateInterventionStatistics(
            interventionRecords
        );


    }
    catch(error){

        console.error(
            "Intervention loading error:",
            error
        );


        interventionRecords =
            [];


        filteredInterventionRecords =
            [];


        renderInterventions(
            []
        );


        updateInterventionStatistics(
            []
        );


        showInterventionMessage(
            "Unable to load intervention records."
        );

    }

}



/* =====================================================
                NORMALIZE INTERVENTION
====================================================== */

function normalizeIntervention(
    intervention
){

    return {

        id:
            intervention.id ||
            "",


        scholarId:
            intervention.scholar_id ||
            "",


        scholarName:
            intervention.scholar_name ||
            intervention.full_name ||
            intervention.name ||
            "Unknown Scholar",


        scholarPhoto:
            intervention.scholar_photo ||
            intervention.photo ||
            "",


        /*
            ACTUAL DATABASE FIELD:

                intervention
        */

        interventionType:
            intervention.intervention ||
            intervention.intervention_type ||
            intervention.type ||
            "General Intervention",


        /*
            ACTUAL DATABASE FIELD:

                intervention_mode
        */

        interventionMode:
            intervention.intervention_mode ||
            intervention.mode ||
            "",


        /*
            ACTUAL DATABASE FIELD:

                concerns
        */

        concerns:
            intervention.concerns ||
            "",


        /*
            Keep description support in case
            the PHP endpoint already provides it.
        */

        description:
            intervention.description ||
            intervention.intervention_description ||
            intervention.concerns ||
            "No intervention description available.",


        status:
            normalizeInterventionStatus(
                intervention.status
            ),


        priority:
            normalizeInterventionPriority(
                intervention.priority
            ),


        interventionDate:
            intervention.intervention_date ||
            intervention.date ||
            intervention.created_at ||
            "",


        staffName:
            intervention.staff_name ||
            intervention.created_by_name ||
            intervention.created_by ||
            "Staff",


        staffId:
            intervention.staff_id ||
            "",


        /*
            Keep compatibility with the existing
            modal structure.
        */

        actionTaken:
            intervention.action_taken ||
            intervention.action ||
            intervention.intervention_mode ||
            "",


        outcome:
            intervention.outcome ||
            "",


        remarks:
            intervention.remarks ||
            "",


        createdAt:
            intervention.created_at ||
            "",


        updatedAt:
            intervention.updated_at ||
            ""

    };

}



/* =====================================================
                NORMALIZE STATUS
====================================================== */

function normalizeInterventionStatus(
    status
){

    if(!status){

        return "pending";

    }


    const normalized =
        String(status)
            .trim()
            .toLowerCase()
            .replace(
                /\s+/g,
                "_"
            );


    if(
        normalized === "completed" ||
        normalized === "complete"
    ){

        return "completed";

    }


    if(
        normalized === "in_progress" ||
        normalized === "in-progress" ||
        normalized === "ongoing"
    ){

        return "in_progress";

    }


    if(
        normalized === "cancelled" ||
        normalized === "canceled"
    ){

        return "cancelled";

    }


    return "pending";

}



/* =====================================================
                NORMALIZE PRIORITY
====================================================== */

function normalizeInterventionPriority(
    priority
){

    if(!priority){

        return "normal";

    }


    const normalized =
        String(priority)
            .trim()
            .toLowerCase()
            .replace(
                /\s+/g,
                "_"
            );


    if(
        normalized === "high" ||
        normalized === "urgent"
    ){

        return "high";

    }


    if(
        normalized === "low"
    ){

        return "low";

    }


    return "normal";

}



/* =====================================================
                RENDER INTERVENTIONS
====================================================== */

function renderInterventions(
    data
){

    const tableBody =
        document.getElementById(
            "interventionTableBody"
        );


    const emptyState =
        document.getElementById(
            "interventionEmpty"
        );


    if(!tableBody){

        return;

    }


    tableBody.innerHTML =
        "";


    if(
        !data ||
        data.length === 0
    ){

        if(emptyState){

            emptyState.classList.add(
                "show"
            );

        }


        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    style="
                        padding:40px 20px;
                        text-align:center;
                        color:#929D97;
                        font-size:8px;
                    "
                >

                    No intervention records found.

                </td>

            </tr>

        `;


        updateInterventionRecordCount(
            0
        );


        return;

    }


    if(emptyState){

        emptyState.classList.remove(
            "show"
        );

    }


    data.forEach(
        (
            intervention,
            index
        ) => {

            const row =
                document.createElement(
                    "tr"
                );


            row.style.animationDelay =
                `${index * 0.03}s`;


            /*
                ------------------------------------------------
                    NAME
                ------------------------------------------------
            */

            const scholarPhoto =
                getScholarPhoto(
                    intervention
                );


            /*
                ------------------------------------------------
                    DATE
                ------------------------------------------------
            */

            const formattedDate =
                formatInterventionDate(
                    intervention.interventionDate
                );


            /*
                ------------------------------------------------
                    ROW
                ------------------------------------------------
            */

            row.innerHTML = `

                <!-- NAME -->

                <td>

                    <div class="intervention-scholar">


                        <img
                            src="${escapeHTML(
                                scholarPhoto
                            )}"
                            alt="Scholar"
                            class="intervention-scholar-photo"
                            onerror="
                                this.style.display='none';
                                this.nextElementSibling.style.display='flex';
                            "
                        >


                        <div
                            class="intervention-scholar-placeholder"
                            style="display:none;"
                        >

                            <i class="fa-solid fa-user-graduate"></i>

                        </div>


                        <div>

                            <strong>

                                ${escapeHTML(
                                    intervention.scholarName
                                )}

                            </strong>


                            <span>

                                ${
                                    intervention.scholarId
                                        ? escapeHTML(
                                            `ID: ${intervention.scholarId}`
                                        )
                                        : "Scholar"
                                }

                            </span>

                        </div>

                    </div>

                </td>



                <!-- INTERVENTION TYPE -->

                <td>

                    <div class="intervention-type-wrapper">

                        <span class="intervention-type">

                            ${escapeHTML(
                                intervention.interventionType
                            )}

                        </span>


                        ${
                            intervention.interventionMode
                                ?

                                `
                                <small class="intervention-mode">

                                    ${escapeHTML(
                                        intervention.interventionMode
                                    )}

                                </small>
                                `

                                :

                                ""
                        }

                    </div>

                </td>



                <!-- DATE -->

                <td>

                    <span class="intervention-date">

                        ${escapeHTML(
                            formattedDate
                        )}

                    </span>

                </td>



                <!-- VIEW -->

                <td>

                    <button
                        class="intervention-view-btn"
                        type="button"
                        data-action="view"
                        data-id="${escapeHTML(
                            String(
                                intervention.id
                            )
                        )}"
                    >

                        <i class="fa-regular fa-eye"></i>

                        View

                    </button>

                </td>



                <!-- ACTION -->

                <td>

                    <button
                        class="intervention-delete-btn"
                        type="button"
                        data-action="delete"
                        data-id="${escapeHTML(
                            String(
                                intervention.id
                            )
                        )}"
                    >

                        <i class="fa-regular fa-trash-can"></i>

                        Delete

                    </button>

                </td>

            `;


            tableBody.appendChild(
                row
            );

        }
    );


    updateInterventionRecordCount(
        data.length
    );


    initializeInterventionRowButtons();

}



/* =====================================================
                SCHOLAR PHOTO
====================================================== */

function getScholarPhoto(
    intervention
){

    if(
        intervention.scholarPhoto &&
        String(
            intervention.scholarPhoto
        ).trim() !== ""
    ){

        return String(
            intervention.scholarPhoto
        );

    }


    return "../image/sample Profile.webp";

}



/* =====================================================
                STATUS TEXT
====================================================== */

function formatStatusText(
    status
){

    switch(status){

        case "completed":

            return "Completed";


        case "in_progress":

            return "In Progress";


        case "cancelled":

            return "Cancelled";


        default:

            return "Pending";

    }

}



/* =====================================================
                PRIORITY TEXT
====================================================== */

function formatPriorityText(
    priority
){

    switch(priority){

        case "high":

            return "High";


        case "low":

            return "Low";


        default:

            return "Normal";

    }

}



/* =====================================================
                DATE FORMAT
====================================================== */

function formatInterventionDate(
    date
){

    if(!date){

        return "—";

    }


    const stringDate =
        String(
            date
        );


    /*
        Handle MySQL date format directly:

            YYYY-MM-DD
            YYYY-MM-DD HH:MM:SS
    */

    if(
        /^\d{4}-\d{2}-\d{2}/.test(
            stringDate
        )
    ){

        const dateOnly =
            stringDate.substring(
                0,
                10
            );


        const parts =
            dateOnly.split(
                "-"
            );


        if(parts.length === 3){

            const parsedDate =
                new Date(
                    Number(parts[0]),
                    Number(parts[1]) - 1,
                    Number(parts[2])
                );


            if(
                !Number.isNaN(
                    parsedDate.getTime()
                )
            ){

                return parsedDate.toLocaleDateString(
                    "en-US",
                    {
                        month:"short",
                        day:"numeric",
                        year:"numeric"
                    }
                );

            }

        }

    }


    const parsedDate =
        new Date(
            date
        );


    if(
        Number.isNaN(
            parsedDate.getTime()
        )
    ){

        return String(
            date
        );

    }


    return parsedDate.toLocaleDateString(
        "en-US",
        {
            month:"short",
            day:"numeric",
            year:"numeric"
        }
    );

}



/* =====================================================
                ESCAPE HTML
====================================================== */

function escapeHTML(
    value
){

    if(
        value === null ||
        value === undefined
    ){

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



/* =====================================================
                SEARCH
====================================================== */

function initializeInterventionSearch(){

    const searchInput =
        document.getElementById(
            "interventionSearch"
        );


    if(!searchInput){

        return;

    }


    searchInput.addEventListener(
        "input",
        () => {

            applyInterventionFilters();

        }
    );

}



/* =====================================================
                FILTER INITIALIZATION
====================================================== */

function initializeInterventionFilters(){

    const status =
        document.getElementById(
            "interventionStatus"
        );


    const priority =
        document.getElementById(
            "interventionPriority"
        );


    const mode =
        document.getElementById(
            "interventionMode"
        );


    const date =
        document.getElementById(
            "interventionDate"
        );


    if(status){

        status.addEventListener(
            "change",
            applyInterventionFilters
        );

    }


    if(priority){

        priority.addEventListener(
            "change",
            applyInterventionFilters
        );

    }


    if(mode){

        mode.addEventListener(
            "change",
            applyInterventionFilters
        );

    }


    if(date){

        date.addEventListener(
            "change",
            applyInterventionFilters
        );

    }

}



/* =====================================================
                APPLY FILTERS
====================================================== */

function applyInterventionFilters(){

    const searchInput =
        document.getElementById(
            "interventionSearch"
        );


    const statusSelect =
        document.getElementById(
            "interventionStatus"
        );


    const prioritySelect =
        document.getElementById(
            "interventionPriority"
        );


    const modeSelect =
        document.getElementById(
            "interventionMode"
        );


    const dateInput =
        document.getElementById(
            "interventionDate"
        );


    const keyword =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    const status =
        statusSelect
            ? statusSelect.value
            : "all";


    const priority =
        prioritySelect
            ? prioritySelect.value
            : "all";


    const mode =
        modeSelect
            ? modeSelect.value
            : "all";


    const selectedDate =
        dateInput
            ? dateInput.value
            : "";


    filteredInterventionRecords =
        interventionRecords.filter(
            intervention => {


                const searchableText = `

                    ${intervention.scholarName}

                    ${intervention.scholarId}

                    ${intervention.interventionType}

                    ${intervention.interventionMode}

                    ${intervention.description}

                    ${intervention.concerns}

                    ${intervention.staffName}

                    ${intervention.actionTaken}

                    ${intervention.outcome}

                    ${intervention.remarks}

                `
                .toLowerCase();


                const matchesSearch =

                    !keyword ||

                    searchableText.includes(
                        keyword
                    );


                const matchesStatus =

                    status === "all" ||

                    intervention.status ===
                        status;


                const matchesPriority =

                    priority === "all" ||

                    intervention.priority ===
                        priority;


                const matchesMode =

                    mode === "all" ||

                    String(
                        intervention.interventionMode
                    )
                    .trim()
                    .toLowerCase() ===
                    String(
                        mode
                    )
                    .trim()
                    .toLowerCase();


                const matchesDate =

                    !selectedDate ||

                    getDateOnly(
                        intervention.interventionDate
                    ) === selectedDate;


                return (

                    matchesSearch &&

                    matchesStatus &&

                    matchesPriority &&

                    matchesMode &&

                    matchesDate

                );

            }
        );


    /*
        Keep newest intervention first
    */

    filteredInterventionRecords.sort(
        (
            first,
            second
        ) => {

            return (
                Number(
                    second.id || 0
                ) -
                Number(
                    first.id || 0
                )
            );

        }
    );


    renderInterventions(
        filteredInterventionRecords
    );

}



/* =====================================================
                DATE ONLY
====================================================== */

function getDateOnly(
    date
){

    if(!date){

        return "";

    }


    const stringDate =
        String(date);


    if(
        /^\d{4}-\d{2}-\d{2}/.test(
            stringDate
        )
    ){

        return stringDate.substring(
            0,
            10
        );

    }


    const parsedDate =
        new Date(
            date
        );


    if(
        Number.isNaN(
            parsedDate.getTime()
        )
    ){

        return "";

    }


    const year =
        parsedDate.getFullYear();


    const month =
        String(
            parsedDate.getMonth() + 1
        ).padStart(
            2,
            "0"
        );


    const day =
        String(
            parsedDate.getDate()
        ).padStart(
            2,
            "0"
        );


    return `${year}-${month}-${day}`;

}



/* =====================================================
                RESET FILTERS
====================================================== */

function initializeInterventionReset(){

    const resetButton =
        document.getElementById(
            "resetInterventionFilters"
        );


    if(!resetButton){

        return;

    }


    resetButton.addEventListener(
        "click",
        () => {


            const searchInput =
                document.getElementById(
                    "interventionSearch"
                );


            const statusSelect =
                document.getElementById(
                    "interventionStatus"
                );


            const prioritySelect =
                document.getElementById(
                    "interventionPriority"
                );


            const modeSelect =
                document.getElementById(
                    "interventionMode"
                );


            const dateInput =
                document.getElementById(
                    "interventionDate"
                );


            if(searchInput){

                searchInput.value =
                    "";

            }


            if(statusSelect){

                statusSelect.value =
                    "all";

            }


            if(prioritySelect){

                prioritySelect.value =
                    "all";

            }


            if(modeSelect){

                modeSelect.value =
                    "all";

            }


            if(dateInput){

                dateInput.value =
                    "";

            }


            filteredInterventionRecords =
                [
                    ...interventionRecords
                ];


            filteredInterventionRecords.sort(
                (
                    first,
                    second
                ) => {

                    return (
                        Number(
                            second.id || 0
                        ) -
                        Number(
                            first.id || 0
                        )
                    );

                }
            );


            renderInterventions(
                filteredInterventionRecords
            );

        }
    );

}



/* =====================================================
                RECORD COUNT
====================================================== */

function updateInterventionRecordCount(
    count
){

    const countElement =
        document.getElementById(
            "interventionRecordCount"
        );


    if(!countElement){

        return;

    }


    countElement.textContent =
        `${count} Intervention${count === 1 ? "" : "s"}`;

}



/* =====================================================
                STATISTICS
====================================================== */

function updateInterventionStatistics(
    data
){

    const total =
        document.getElementById(
            "totalInterventions"
        );


    const pending =
        document.getElementById(
            "pendingInterventions"
        );


    const inProgress =
        document.getElementById(
            "inProgressInterventions"
        );


    const completed =
        document.getElementById(
            "completedInterventions"
        );


    /*
        Optional high-priority statistic.
        This will work if the HTML contains:

            id="highPriorityInterventions"
    */

    const highPriority =
        document.getElementById(
            "highPriorityInterventions"
        );


    const totalCount =
        data.length;


    const pendingCount =
        data.filter(
            intervention =>
                intervention.status ===
                "pending"
        ).length;


    const inProgressCount =
        data.filter(
            intervention =>
                intervention.status ===
                "in_progress"
        ).length;


    const completedCount =
        data.filter(
            intervention =>
                intervention.status ===
                "completed"
        ).length;


    const highPriorityCount =
        data.filter(
            intervention =>
                intervention.priority ===
                "high"
        ).length;


    if(total){

        total.textContent =
            totalCount;

    }


    if(pending){

        pending.textContent =
            pendingCount;

    }


    if(inProgress){

        inProgress.textContent =
            inProgressCount;

    }


    if(completed){

        completed.textContent =
            completedCount;

    }


    if(highPriority){

        highPriority.textContent =
            highPriorityCount;

    }

}



/* =====================================================
                TABLE BUTTONS
====================================================== */

function initializeInterventionRowButtons(){

    const buttons =
        document.querySelectorAll(
            ".intervention-table button"
        );


    buttons.forEach(
        button => {

            button.addEventListener(
                "click",
                () => {


                    const action =
                        button.dataset.action;


                    const id =
                        button.dataset.id;


                    const intervention =
                        interventionRecords.find(
                            item =>
                                String(
                                    item.id
                                ) ===
                                String(
                                    id
                                )
                        );


                    if(!intervention){

                        return;

                    }


                    if(
                        action === "view"
                    ){

                        openInterventionModal(
                            intervention
                        );

                    }


                    if(
                        action === "delete"
                    ){

                        deleteIntervention(
                            intervention
                        );

                    }

                }
            );

        }
    );

}



/* =====================================================
                DELETE INTERVENTION
====================================================== */

async function deleteIntervention(
    intervention
){

    const scholarName =
        intervention.scholarName ||
        "this scholar";


    const confirmed =
        window.confirm(
            `Delete this intervention record for ${scholarName}?\n\nThis action cannot be undone.`
        );


    if(!confirmed){

        return;

    }


    try {

        const response =
            await fetch(
                "../php/scholar-interventions.php",
                {
                    method:"DELETE",

                    headers:{
                        "Accept":
                            "application/json",

                        "Content-Type":
                            "application/json"
                    },

                    body:
                        JSON.stringify({
                            id:
                                intervention.id
                        })
                }
            );


        if(!response.ok){

            throw new Error(
                `HTTP error: ${response.status}`
            );

        }


        const result =
            await response.json();


        if(!result.success){

            throw new Error(
                result.message ||
                "Unable to delete intervention."
            );

        }


        interventionRecords =
            interventionRecords.filter(
                item =>
                    String(
                        item.id
                    ) !==
                    String(
                        intervention.id
                    )
            );


        filteredInterventionRecords =
            filteredInterventionRecords.filter(
                item =>
                    String(
                        item.id
                    ) !==
                    String(
                        intervention.id
                    )
            );


        renderInterventions(
            filteredInterventionRecords
        );


        updateInterventionStatistics(
            interventionRecords
        );


        showInterventionMessage(
            "Intervention record deleted successfully."
        );


    }
    catch(error){

        console.error(
            "Intervention deletion error:",
            error
        );


        showInterventionMessage(
            "Unable to delete intervention record."
        );

    }

}



/* =====================================================
                MODAL INITIALIZATION
====================================================== */

function initializeInterventionModal(){

    const modal =
        document.getElementById(
            "interventionModal"
        );


    const overlay =
        document.getElementById(
            "interventionModalOverlay"
        );


    const closeTop =
        document.getElementById(
            "closeInterventionModal"
        );


    const closeBottom =
        document.getElementById(
            "closeInterventionModalBottom"
        );


    if(overlay){

        overlay.addEventListener(
            "click",
            closeInterventionModal
        );

    }


    if(closeTop){

        closeTop.addEventListener(
            "click",
            closeInterventionModal
        );

    }


    if(closeBottom){

        closeBottom.addEventListener(
            "click",
            closeInterventionModal
        );

    }


    document.addEventListener(
        "keydown",
        event => {

            if(

                event.key === "Escape" &&

                modal &&

                modal.classList.contains(
                    "show"
                )

            ){

                closeInterventionModal();

            }

        }
    );

}



/* =====================================================
                OPEN INTERVENTION MODAL
====================================================== */

function openInterventionModal(
    intervention
){

    const modal =
        document.getElementById(
            "interventionModal"
        );


    if(!modal){

        return;

    }


    currentIntervention =
        intervention;


    const modalScholar =
        document.getElementById(
            "modalInterventionScholar"
        );


    const modalType =
        document.getElementById(
            "modalInterventionType"
        );


    const modalDescription =
        document.getElementById(
            "modalInterventionDescription"
        );


    const modalStatus =
        document.getElementById(
            "modalInterventionStatus"
        );


    const modalPriority =
        document.getElementById(
            "modalInterventionPriority"
        );


    const modalDate =
        document.getElementById(
            "modalInterventionDate"
        );


    const modalStaff =
        document.getElementById(
            "modalInterventionStaff"
        );


    const modalAction =
        document.getElementById(
            "modalInterventionAction"
        );


    const modalOutcome =
        document.getElementById(
            "modalInterventionOutcome"
        );


    const modalRemarks =
        document.getElementById(
            "modalInterventionRemarks"
        );


    if(modalScholar){

        modalScholar.textContent =
            intervention.scholarName;

    }


    if(modalType){

        modalType.textContent =
            intervention.interventionType;

    }


    if(modalDescription){

        modalDescription.textContent =
            intervention.description;

    }


    if(modalStatus){

        modalStatus.textContent =
            formatStatusText(
                intervention.status
            );


        modalStatus.className =
            `intervention-status ${intervention.status}`;

    }


    if(modalPriority){

        modalPriority.textContent =
            formatPriorityText(
                intervention.priority
            );


        modalPriority.className =
            `intervention-priority ${intervention.priority}`;

    }


    if(modalDate){

        modalDate.textContent =
            formatInterventionDate(
                intervention.interventionDate
            );

    }


    if(modalStaff){

        modalStaff.textContent =
            intervention.staffName;

    }


    if(modalAction){

        modalAction.textContent =
            intervention.actionTaken ||
            intervention.interventionMode ||
            "No action recorded.";

    }


    if(modalOutcome){

        modalOutcome.textContent =
            intervention.outcome ||
            "No outcome recorded.";

    }


    if(modalRemarks){

        modalRemarks.textContent =
            intervention.remarks ||
            "No remarks recorded.";

    }


    modal.dataset.interventionId =
        intervention.id;


    modal.classList.add(
        "show"
    );


    document.body.style.overflow =
        "hidden";

}



/* =====================================================
                CLOSE INTERVENTION MODAL
====================================================== */

function closeInterventionModal(){

    const modal =
        document.getElementById(
            "interventionModal"
        );


    if(!modal){

        return;

    }


    modal.classList.remove(
        "show"
    );


    currentIntervention =
        null;


    document.body.style.overflow =
        "";

}



/* =====================================================
                MESSAGE
====================================================== */

function showInterventionMessage(
    message
){

    let messageBox =
        document.querySelector(
            ".intervention-message"
        );


    if(!messageBox){

        messageBox =
            document.createElement(
                "div"
            );


        messageBox.className =
            "intervention-message";


        messageBox.style.position =
            "fixed";


        messageBox.style.right =
            "24px";


        messageBox.style.bottom =
            "24px";


        messageBox.style.zIndex =
            "10000";


        messageBox.style.display =
            "flex";


        messageBox.style.alignItems =
            "center";


        messageBox.style.gap =
            "8px";


        messageBox.style.padding =
            "11px 14px";


        messageBox.style.background =
            "#FFFFFF";


        messageBox.style.border =
            "1px solid #DCE7E0";


        messageBox.style.borderRadius =
            "8px";


        messageBox.style.boxShadow =
            "0 8px 25px rgba(20,55,34,.12)";


        messageBox.style.color =
            "#3D5547";


        messageBox.style.fontFamily =
            "'Poppins', sans-serif";


        messageBox.style.fontSize =
            "8px";


        messageBox.style.opacity =
            "0";


        messageBox.style.transform =
            "translateY(8px)";


        messageBox.style.transition =
            ".25s ease";


        document.body.appendChild(
            messageBox
        );

    }


    messageBox.innerHTML = `

        <i
            class="fa-solid fa-circle-check"
            style="color:#2E8B57;">
        </i>

        <span>

            ${escapeHTML(message)}

        </span>

    `;


    requestAnimationFrame(
        () => {

            messageBox.style.opacity =
                "1";


            messageBox.style.transform =
                "translateY(0)";

        }
    );


    clearTimeout(
        window.interventionMessageTimer
    );


    window.interventionMessageTimer =
        setTimeout(
            () => {

                messageBox.style.opacity =
                    "0";


                messageBox.style.transform =
                    "translateY(8px)";

            },
            2500
        );

}