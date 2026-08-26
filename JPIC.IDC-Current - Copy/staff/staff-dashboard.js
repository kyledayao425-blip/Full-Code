/* =====================================================
   JPIC.IDC
   STAFF DASHBOARD
===================================================== */

document.addEventListener("DOMContentLoaded", () => {


    /* =====================================================
                        VARIABLES
    ===================================================== */

    let reports = [];


    /* =====================================================
                        API PATHS
    ===================================================== */

    const DASHBOARD_URL =
        "../php/staff-dashboard.php";


    const GET_REPORTS_URL =
        "../php/get-staff-reports.php";


    const SAVE_REPORT_URL =
        "../php/save-report.php";


    /* =====================================================
                        ELEMENTS
    ===================================================== */

    const dateSelect =
        document.getElementById("dateSelect");


    const reportModal =
        document.getElementById("reportModal");


    const reportForm =
        document.getElementById("reportForm");


    const reportTableBody =
        document.getElementById("reportTableBody");


    const reportEmpty =
        document.getElementById("reportEmpty");


    const reportsSent =
        document.getElementById("reportsSent");


    const openReportButton =
        document.getElementById("openReportButton");


    const quickReportButton =
        document.getElementById("quickReportButton");


    const reportButton =
        document.getElementById("reportButton");


    const closeReportButton =
        document.getElementById("closeReportButton");


    const cancelReportButton =
        document.getElementById("cancelReportButton");


    /* =====================================================
                    REPORT FILE UPLOAD
    ===================================================== */

    const fileUploadArea =
        document.getElementById("fileUploadArea");


    const reportFile =
        document.getElementById("reportFile");


    const browseFileButton =
        document.getElementById("browseFileButton");


    const selectedFile =
        document.getElementById("selectedFile");


    const selectedFileName =
        document.getElementById("selectedFileName");


    const selectedFileSize =
        document.getElementById("selectedFileSize");


    const removeFileButton =
        document.getElementById("removeFileButton");


    let attachedFile = null;



    /* =====================================================
                    FILE SIZE FORMAT
    ===================================================== */

    function formatFileSize(bytes){

        if(bytes === 0){

            return "0 Bytes";

        }


        const units = [

            "Bytes",
            "KB",
            "MB",
            "GB"

        ];


        const index =
            Math.floor(
                Math.log(bytes) /
                Math.log(1024)
            );


        return (

            parseFloat(
                (
                    bytes /
                    Math.pow(1024, index)
                ).toFixed(2)
            )

            + " " +

            units[index]

        );

    }



    /* =====================================================
                    SELECT FILE
    ===================================================== */

    function handleFile(file){

        if(!file){

            return;

        }


        const fileName =
            file.name.toLowerCase();


        const validFile =
            fileName.endsWith(".doc") ||
            fileName.endsWith(".docx");


        if(!validFile){

            alert(
                "Please select a Word document (.doc or .docx)."
            );

            return;

        }


        attachedFile = file;


        if(selectedFileName){

            selectedFileName.textContent =
                file.name;

        }


        if(selectedFileSize){

            selectedFileSize.textContent =
                formatFileSize(file.size);

        }


        if(selectedFile){

            selectedFile.style.display =
                "flex";

        }


        if(fileUploadArea){

            fileUploadArea.style.display =
                "none";

        }

    }



    /* =====================================================
                    BROWSE FILE
    ===================================================== */

    browseFileButton?.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            reportFile?.click();

        }
    );


    fileUploadArea?.addEventListener(
        "click",
        () => {

            reportFile?.click();

        }
    );


    reportFile?.addEventListener(
        "change",
        event => {

            const file =
                event.target.files?.[0];

            handleFile(file);

        }
    );



    /* =====================================================
                    DRAG & DROP
    ===================================================== */

    fileUploadArea?.addEventListener(
        "dragover",
        event => {

            event.preventDefault();

            fileUploadArea.classList.add(
                "dragover"
            );

        }
    );


    fileUploadArea?.addEventListener(
        "dragleave",
        event => {

            event.preventDefault();

            fileUploadArea.classList.remove(
                "dragover"
            );

        }
    );


    fileUploadArea?.addEventListener(
        "drop",
        event => {

            event.preventDefault();

            fileUploadArea.classList.remove(
                "dragover"
            );


            const file =
                event.dataTransfer.files?.[0];


            handleFile(file);

        }
    );



    /* =====================================================
                    REMOVE FILE
    ===================================================== */

    removeFileButton?.addEventListener(
        "click",
        () => {

            attachedFile = null;


            if(reportFile){

                reportFile.value = "";

            }


            if(selectedFile){

                selectedFile.style.display =
                    "none";

            }


            if(fileUploadArea){

                fileUploadArea.style.display =
                    "flex";

            }

        }
    );



    /* =====================================================
                    RESET REPORT FILE
    ===================================================== */

    function resetReportFile(){

        attachedFile = null;


        if(reportFile){

            reportFile.value = "";

        }


        if(selectedFile){

            selectedFile.style.display =
                "none";

        }


        if(fileUploadArea){

            fileUploadArea.style.display =
                "flex";

            fileUploadArea.classList.remove(
                "dragover"
            );

        }

    }



    /* =====================================================
                    DASHBOARD ELEMENTS
    ===================================================== */

    const assignedScholars =
        document.getElementById("assignedScholars");


    const activeScholars =
        document.getElementById("activeScholars");


    const pendingTasks =
        document.getElementById("pendingTasks");


    const overviewActive =
        document.getElementById("overviewActive");


    const overviewPending =
        document.getElementById("overviewPending");


    const overviewCompleted =
        document.getElementById("overviewCompleted");


    const monitoringProgress =
        document.getElementById("monitoringProgress");


    const monitoringProgressBar =
        document.getElementById("monitoringProgressBar");


    const taskList =
        document.getElementById("taskList");


    const activityList =
        document.getElementById("activityList");



    /* =====================================================
                        CURRENT DATE
    ===================================================== */

    function setCurrentDate(){

        if(!dateSelect){

            return;

        }


        const today =
            new Date();


        const options = {

            month:"short",

            day:"numeric",

            year:"numeric"

        };


        const formattedDate =
            today.toLocaleDateString(
                "en-US",
                options
            );


        dateSelect.innerHTML = `

            <option value="today">
                ${formattedDate}
            </option>

        `;

    }



    /* =====================================================
                    DASHBOARD DATA
    ===================================================== */

    async function loadDashboardData(){

        try{

            const response =
                await fetch(
                    DASHBOARD_URL,
                    {
                        method:"GET",
                        credentials:"include",
                        cache:"no-store"
                    }
                );


            const result =
                await response.json();


            if(
                !response.ok ||
                !result.success
            ){

                throw new Error(
                    result.message ||
                    "Unable to load dashboard data."
                );

            }


            const data =
                result.data || {};


            /* =============================================
                        DASHBOARD STATISTICS
            ============================================= */

            const stats =
                data.stats || {};


            if(assignedScholars){

                assignedScholars.textContent =
                    Number(
                        stats.total_scholars ?? 0
                    );

            }


            if(activeScholars){

                activeScholars.textContent =
                    Number(
                        stats.active_scholars ?? 0
                    );

            }


            if(pendingTasks){

                pendingTasks.textContent =
                    Number(
                        stats.pending_tasks ?? 0
                    );

            }


            /*
                reportsSent is intentionally NOT updated here.

                It is loaded from get-staff-reports.php
                so the report count remains synchronized
                with the actual staff_reports table.
            */



            /* =============================================
                    SCHOLARSHIP OVERVIEW
            ============================================= */

            const overview =
                data.overview || {};


            if(overviewActive){

                overviewActive.textContent =
                    Number(
                        overview.active ?? 0
                    );

            }


            if(overviewPending){

                overviewPending.textContent =
                    Number(
                        overview.pending ?? 0
                    );

            }


            if(overviewCompleted){

                overviewCompleted.textContent =
                    Number(
                        overview.completed ?? 0
                    );

            }


            let progress =
                Number(
                    overview.progress ?? 0
                );


            /*
                Keep progress between 0 and 100.
            */

            progress =
                Math.max(
                    0,
                    Math.min(
                        100,
                        progress
                    )
                );


            if(monitoringProgress){

                monitoringProgress.textContent =
                    `${progress}%`;

            }


            if(monitoringProgressBar){

                monitoringProgressBar.style.width =
                    `${progress}%`;

            }



            /* =============================================
                        UPCOMING TASKS
            ============================================= */

            renderUpcomingTasks(
                Array.isArray(data.upcoming_tasks)
                    ? data.upcoming_tasks
                    : []
            );



            /* =============================================
                        RECENT ACTIVITY
            ============================================= */

            renderRecentActivity(
                Array.isArray(data.recent_activity)
                    ? data.recent_activity
                    : []
            );


            console.log(
                "JPIC.IDC Staff Dashboard data loaded:",
                data
            );

        }
        catch(error){

            console.error(
                "JPIC.IDC Staff Dashboard Error:",
                error
            );


            /*
                Keep dashboard usable even if
                the API cannot be reached.
            */

            if(assignedScholars){

                assignedScholars.textContent =
                    "0";

            }


            if(activeScholars){

                activeScholars.textContent =
                    "0";

            }


            if(pendingTasks){

                pendingTasks.textContent =
                    "0";

            }


            if(overviewActive){

                overviewActive.textContent =
                    "0";

            }


            if(overviewPending){

                overviewPending.textContent =
                    "0";

            }


            if(overviewCompleted){

                overviewCompleted.textContent =
                    "0";

            }


            if(monitoringProgress){

                monitoringProgress.textContent =
                    "0%";

            }


            if(monitoringProgressBar){

                monitoringProgressBar.style.width =
                    "0%";

            }


            if(taskList){

                taskList.innerHTML = `

                    <div class="empty-state">

                        <i class="fa-regular fa-calendar-xmark"></i>

                        <p>
                            Unable to load upcoming tasks.
                        </p>

                    </div>

                `;

            }


            if(activityList){

                activityList.innerHTML = `

                    <div class="empty-state">

                        <i class="fa-regular fa-clock"></i>

                        <p>
                            Unable to load recent activity.
                        </p>

                    </div>

                `;

            }

        }

    }



    /* =====================================================
                    RENDER UPCOMING TASKS
    ===================================================== */

    function renderUpcomingTasks(tasks){

        if(!taskList){

            return;

        }


        taskList.innerHTML = "";


        if(
            !Array.isArray(tasks) ||
            tasks.length === 0
        ){

            taskList.innerHTML = `

                <div class="empty-state">

                    <i class="fa-regular fa-calendar-check"></i>

                    <p>
                        No upcoming tasks.
                    </p>

                </div>

            `;

            return;

        }


        tasks.forEach(task => {

            const date =
                formatTaskDate(
                    task.date ||
                    task.due_date ||
                    task.created_at
                );


            const priority =
                String(
                    task.priority || "Low"
                ).toLowerCase();


            const safePriority =
                [
                    "high",
                    "medium",
                    "low"
                ].includes(priority)
                    ? priority
                    : "low";


            const item =
                document.createElement("div");


            item.className =
                "task-item";


            item.innerHTML = `

                <div class="task-date">

                    <strong>
                        ${escapeHTML(date.day)}
                    </strong>

                    <span>
                        ${escapeHTML(date.month)}
                    </span>

                </div>


                <div class="task-details">

                    <strong>
                        ${escapeHTML(
                            task.title ||
                            task.task ||
                            "Task"
                        )}
                    </strong>

                    <span>
                        ${escapeHTML(
                            task.scholar_name ||
                            "Scholar"
                        )}
                    </span>

                </div>


                <span class="priority ${safePriority}">

                    ${escapeHTML(
                        capitalizeFirstLetter(
                            safePriority
                        )
                    )}

                </span>

            `;


            taskList.appendChild(item);

        });

    }



    /* =====================================================
                    FORMAT TASK DATE
    ===================================================== */

    function formatTaskDate(value){

        if(!value){

            return {

                day:"",

                month:""

            };

        }


        const date =
            new Date(
                String(value).replace(
                    " ",
                    "T"
                )
            );


        if(Number.isNaN(date.getTime())){

            return {

                day:"",

                month:""

            };

        }


        return {

            day:
                date.toLocaleDateString(
                    "en-US",
                    {
                        day:"numeric"
                    }
                ),

            month:
                date.toLocaleDateString(
                    "en-US",
                    {
                        month:"short"
                    }
                ).toUpperCase()

        };

    }



    /* =====================================================
                    RENDER RECENT ACTIVITY
    ===================================================== */

    function renderRecentActivity(activities){

        if(!activityList){

            return;

        }


        activityList.innerHTML = "";


        if(
            !Array.isArray(activities) ||
            activities.length === 0
        ){

            activityList.innerHTML = `

                <div class="empty-state">

                    <i class="fa-regular fa-clock"></i>

                    <p>
                        No recent activity.
                    </p>

                </div>

            `;

            return;

        }


        activities.forEach(activity => {

            const activityItem =
                document.createElement("div");


            activityItem.className =
                "activity-item";


            const iconData =
                getActivityIcon(
                    activity.activity_type
                );


            const activityTime =
                formatActivityDate(
                    activity.created_at
                );


            activityItem.innerHTML = `

                <div class="activity-icon ${iconData.className}">

                    <i class="${iconData.icon}"></i>

                </div>


                <div>

                    <strong>
                        ${escapeHTML(
                            activity.title ||
                            "Activity"
                        )}
                    </strong>

                    <span>
                        ${escapeHTML(
                            activity.scholar_name ||
                            activity.description ||
                            ""
                        )}
                    </span>

                    <small>
                        ${escapeHTML(
                            activityTime
                        )}
                    </small>

                </div>

            `;


            activityList.appendChild(
                activityItem
            );

        });

    }



    /* =====================================================
                    ACTIVITY ICON
    ===================================================== */

    function getActivityIcon(type){

        const activityType =
            String(
                type || ""
            ).toLowerCase();


        if(
            activityType.includes("academic")
        ){

            return {

                className:"academic",

                icon:"fa-solid fa-book-open"

            };

        }


        if(
            activityType.includes("intervention")
        ){

            return {

                className:"report",

                icon:"fa-solid fa-hand-holding-heart"

            };

        }


        if(
            activityType.includes("report")
        ){

            return {

                className:"report",

                icon:"fa-solid fa-paper-plane"

            };

        }


        if(
            activityType.includes("scholar")
        ){

            return {

                className:"scholar",

                icon:"fa-solid fa-user"

            };

        }


        return {

            className:"scholar",

            icon:"fa-solid fa-clock-rotate-left"

        };

    }



    /* =====================================================
                    FORMAT ACTIVITY DATE
    ===================================================== */

    function formatActivityDate(value){

        if(!value){

            return "";

        }


        const date =
            new Date(
                String(value).replace(
                    " ",
                    "T"
                )
            );


        if(Number.isNaN(date.getTime())){

            return value;

        }


        const now =
            new Date();


        const isToday =
            date.toDateString() ===
            now.toDateString();


        const yesterday =
            new Date();


        yesterday.setDate(
            now.getDate() - 1
        );


        const isYesterday =
            date.toDateString() ===
            yesterday.toDateString();


        const time =
            date.toLocaleTimeString(
                "en-US",
                {
                    hour:"numeric",
                    minute:"2-digit"
                }
            );


        if(isToday){

            return `Today, ${time}`;

        }


        if(isYesterday){

            return `Yesterday, ${time}`;

        }


        return date.toLocaleDateString(
            "en-US",
            {
                month:"short",
                day:"numeric",
                year:"numeric"
            }
        ) + `, ${time}`;

    }



    /* =====================================================
                    CAPITALIZE
    ===================================================== */

    function capitalizeFirstLetter(value){

        if(!value){

            return "";

        }


        return value.charAt(0).toUpperCase()
            + value.slice(1);

    }



    /* =====================================================
                    OPEN REPORT MODAL
    ===================================================== */

    function openReportModal(){

        if(!reportModal){

            return;

        }


        reportModal.classList.add("show");

        document.body.style.overflow =
            "hidden";

    }



    /* =====================================================
                    CLOSE REPORT MODAL
    ===================================================== */

    function closeReportModal(){

        if(!reportModal){

            return;

        }


        reportModal.classList.remove("show");

        document.body.style.overflow =
            "";

    }



    /* =====================================================
                    REPORT BUTTONS
    ===================================================== */

    openReportButton?.addEventListener(
        "click",
        openReportModal
    );


    quickReportButton?.addEventListener(
        "click",
        openReportModal
    );


    reportButton?.addEventListener(
        "click",
        openReportModal
    );


    closeReportButton?.addEventListener(
        "click",
        closeReportModal
    );


    cancelReportButton?.addEventListener(
        "click",
        closeReportModal
    );



    /* =====================================================
                    CLOSE ON OVERLAY
    ===================================================== */

    reportModal?.addEventListener(
        "click",
        event => {

            if(
                event.target ===
                reportModal
            ){

                closeReportModal();

            }

        }
    );



    /* =====================================================
                    ESCAPE KEY
    ===================================================== */

    document.addEventListener(
        "keydown",
        event => {

            if(
                event.key === "Escape" &&
                reportModal?.classList.contains("show")
            ){

                closeReportModal();

            }

        }
    );



    /* =====================================================
                    REPORT TABLE
    ===================================================== */

    function renderReports(){

        if(!reportTableBody){

            /*
                The dashboard HTML does not contain
                a report table, so do not stop the
                rest of the dashboard from working.
            */

            if(reportsSent){

                reportsSent.textContent =
                    reports.length;

            }

            return;

        }


        reportTableBody.innerHTML = "";


        if(reports.length === 0){

            reportEmpty?.style.setProperty(
                "display",
                "block"
            );


            if(reportsSent){

                reportsSent.textContent =
                    "0";

            }

            return;

        }


        reportEmpty?.style.setProperty(
            "display",
            "none"
        );


        reports.forEach(report => {

            const row =
                document.createElement("tr");


            row.innerHTML = `

                <td>
                    ${escapeHTML(
                        report.title || ""
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        report.type || ""
                    )}
                </td>

                <td>
                    ${escapeHTML(
                        formatReportDate(
                            report.date
                        )
                    )}
                </td>

                <td>

                    <span class="report-status">

                        ${escapeHTML(
                            report.status === "Sent"
                                ? "Sent to Admin"
                                : (
                                    report.status ||
                                    ""
                                )
                        )}

                    </span>

                </td>

                <td>

                    <button
                        type="button"
                        class="report-view"
                        title="View Report"
                        data-report-id="${escapeHTML(
                            String(
                                report.id
                            )
                        )}">

                        <i class="fa-solid fa-eye"></i>

                    </button>

                </td>

            `;


            reportTableBody.appendChild(
                row
            );

        });


        if(reportsSent){

            reportsSent.textContent =
                reports.length;

        }

    }



    /* =====================================================
                    FORMAT REPORT DATE
    ===================================================== */

    function formatReportDate(value){

        if(!value){

            return "";

        }


        const date =
            new Date(
                String(value).replace(
                    " ",
                    "T"
                )
            );


        if(Number.isNaN(date.getTime())){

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
                    ESCAPE HTML
    ===================================================== */

    function escapeHTML(value){

        return String(value)
            .replaceAll(
                "&",
                "&amp;"
            )
            .replaceAll(
                "<",
                "&lt;"
            )
            .replaceAll(
                ">",
                "&gt;"
            )
            .replaceAll(
                '"',
                "&quot;"
            )
            .replaceAll(
                "'",
                "&#039;"
            );

    }



    /* =====================================================
                    LOAD REPORTS FROM DATABASE
    ===================================================== */

    async function loadReports(){

        try{

            const response =
                await fetch(
                    GET_REPORTS_URL,
                    {
                        method:"GET",
                        credentials:"include",
                        cache:"no-store"
                    }
                );


            const result =
                await response.json();


            if(
                !response.ok ||
                !result.success
            ){

                throw new Error(
                    result.message ||
                    "Unable to load staff reports."
                );

            }


            reports =
                Array.isArray(result.data)
                    ? result.data
                    : [];


            renderReports();


            console.log(
                "JPIC.IDC Staff Reports loaded:",
                reports
            );

        }
        catch(error){

            console.error(
                "JPIC.IDC Staff Reports Error:",
                error
            );


            reports = [];


            renderReports();


            if(reportEmpty){

                reportEmpty.style.display =
                    "block";

            }

        }

    }



    /* =====================================================
                    GENERATE REPORT
    ===================================================== */

    reportForm?.addEventListener(
        "submit",
        async event => {

            event.preventDefault();


            const reportType =
                document.getElementById(
                    "reportType"
                )?.value;


            const reportPeriod =
                document.getElementById(
                    "reportPeriod"
                )?.value;


            const reportTitle =
                document.getElementById(
                    "reportTitle"
                )?.value.trim();


            const reportDescription =
                document.getElementById(
                    "reportDescription"
                )?.value.trim();


            if(
                !reportType ||
                !reportPeriod ||
                !reportTitle ||
                !reportDescription
            ){

                alert(
                    "Please complete all report fields."
                );

                return;

            }


            const submitButton =
                reportForm.querySelector(
                    'button[type="submit"]'
                );


            const originalButtonHTML =
                submitButton
                    ? submitButton.innerHTML
                    : "";


            if(submitButton){

                submitButton.disabled =
                    true;


                submitButton.innerHTML = `

                    <i class="fa-solid fa-spinner fa-spin"></i>

                    Sending...

                `;

            }


            try{

                /* =============================================
                            PREPARE REPORT DATA
                ============================================= */

                const formData =
                    new FormData();


                formData.append(
                    "report_type",
                    reportType
                );


                formData.append(
                    "report_period",
                    reportPeriod
                );


                formData.append(
                    "title",
                    reportTitle
                );


                formData.append(
                    "description",
                    reportDescription
                );


                /* =============================================
                            ATTACH WORD FILE
                ============================================= */

                if(attachedFile){

                    formData.append(
                        "report_file",
                        attachedFile
                    );

                }


                /* =============================================
                            SUBMIT TO PHP
                ============================================= */

                const response =
                    await fetch(
                        SAVE_REPORT_URL,
                        {
                            method:"POST",

                            credentials:"include",

                            body:formData

                        }
                    );


                const result =
                    await response.json();


                if(
                    !response.ok ||
                    !result.success
                ){

                    throw new Error(
                        result.message ||
                        "Unable to submit report."
                    );

                }


                /* =============================================
                            ADD SAVED REPORT
                ============================================= */

                if(result.data){

                    reports.unshift({

                        id:
                            result.data.id,

                        report_id:
                            result.data.report_id,

                        staff_user_id:
                            result.data.staff_user_id,

                        staff_name:
                            result.data.staff_name,

                        type:
                            result.data.report_type,

                        period:
                            result.data.report_period,

                        title:
                            result.data.title,

                        description:
                            result.data.description,

                        status:
                            result.data.status,

                        date:
                            result.data.created_at,

                        created_at:
                            result.data.created_at,

                        updated_at:
                            result.data.updated_at,

                        attachment_name:
                            result.data.attachment_name,

                        attachment_path:
                            result.data.attachment_path,

                        attachment_size:
                            result.data.attachment_size

                    });

                }


                renderReports();


                reportForm.reset();


                resetReportFile();


                closeReportModal();


                alert(
                    "Report successfully sent to the Admin Dashboard."
                );


                console.log(
                    "JPIC.IDC Report Submitted:",
                    result.data
                );

            }
            catch(error){

                console.error(
                    "JPIC.IDC Report Submission Error:",
                    error
                );


                alert(
                    error.message ||
                    "Unable to submit the report. Please try again."
                );

            }
            finally{

                if(submitButton){

                    submitButton.disabled =
                        false;


                    submitButton.innerHTML =
                        originalButtonHTML;

                }

            }

        }
    );



    /* =====================================================
                VIEW REPORT DETAILS
    ===================================================== */

    const reportDetailsModal =
        document.getElementById(
            "reportDetailsModal"
        );


    const closeReportDetailsButton =
        document.getElementById(
            "closeReportDetailsButton"
        );


    const closeReportDetailsFooter =
        document.getElementById(
            "closeReportDetailsFooter"
        );



    function closeReportDetailsModal(){

        if(!reportDetailsModal){

            return;

        }


        reportDetailsModal.classList.remove(
            "show"
        );

        document.body.style.overflow = "";

    }



    function openReportDetailsModal(report){

        if(!reportDetailsModal || !report){

            return;

        }


        const title =
            document.getElementById(
                "detailsReportTitle"
            );


        const reportId =
            document.getElementById(
                "detailsReportId"
            );


        const reportType =
            document.getElementById(
                "detailsReportType"
            );


        const reportPeriod =
            document.getElementById(
                "detailsReportPeriod"
            );


        const staff =
            document.getElementById(
                "detailsReportStaff"
            );


        const date =
            document.getElementById(
                "detailsReportDate"
            );


        const status =
            document.getElementById(
                "detailsReportStatus"
            );


        const description =
            document.getElementById(
                "detailsReportDescription"
            );



        if(title){

            title.textContent =
                report.title ||
                "Report Details";

        }


        if(reportId){

            reportId.textContent =
                report.report_id ||
                report.id ||
                "-";

        }


        if(reportType){

            reportType.textContent =
                report.type ||
                "-";

        }


        if(reportPeriod){

            reportPeriod.textContent =
                report.period ||
                "-";

        }


        if(staff){

            staff.textContent =
                report.staff_name ||
                "Current Staff";

        }


        if(date){

            date.textContent =
                formatReportDate(
                    report.date ||
                    report.created_at
                );

        }


        if(status){

            status.textContent =
                report.status ||
                "Sent";

        }


        if(description){

            description.textContent =
                report.description ||
                "No description provided.";

        }



        /* =================================================
                        ATTACHMENT
        ================================================= */

        const attachmentEmpty =
            document.getElementById(
                "detailsAttachmentEmpty"
            );


        const attachmentFile =
            document.getElementById(
                "detailsAttachmentFile"
            );


        const attachmentName =
            document.getElementById(
                "detailsAttachmentName"
            );


        const attachmentSize =
            document.getElementById(
                "detailsAttachmentSize"
            );


        const attachmentDownload =
            document.getElementById(
                "detailsAttachmentDownload"
            );


        if(
            report.attachment_name &&
            report.attachment_path
        ){

            if(attachmentEmpty){

                attachmentEmpty.style.display =
                    "none";

            }


            if(attachmentFile){

                attachmentFile.style.display =
                    "flex";

            }


            if(attachmentName){

                attachmentName.textContent =
                    report.attachment_name;

            }


            if(attachmentSize){

                attachmentSize.textContent =
                    report.attachment_size ||
                    "Attached document";

            }


            if(attachmentDownload){

                attachmentDownload.onclick =
                    () => {

                        window.open(
                            report.attachment_path,
                            "_blank"
                        );

                    };

            }

        }
        else{

            if(attachmentEmpty){

                attachmentEmpty.style.display =
                    "flex";

            }


            if(attachmentFile){

                attachmentFile.style.display =
                    "none";

            }

        }



        reportDetailsModal.classList.add(
            "show"
        );


        document.body.style.overflow =
            "hidden";

    }



    closeReportDetailsButton?.addEventListener(
        "click",
        closeReportDetailsModal
    );


    closeReportDetailsFooter?.addEventListener(
        "click",
        closeReportDetailsModal
    );



    reportDetailsModal?.addEventListener(
        "click",
        event => {

            if(
                event.target ===
                reportDetailsModal
            ){

                closeReportDetailsModal();

            }

        }
    );



    document.addEventListener(
        "keydown",
        event => {

            if(
                event.key === "Escape" &&
                reportDetailsModal?.classList.contains(
                    "show"
                )
            ){

                closeReportDetailsModal();

            }

        }
    );



    reportTableBody?.addEventListener(
        "click",
        event => {

            const button =
                event.target.closest(
                    ".report-view"
                );


            if(!button){

                return;

            }


            const reportId =
                button.dataset.reportId;


            const report =
                reports.find(
                    item =>
                        String(item.id) ===
                        String(reportId)
                );


            if(!report){

                return;

            }


            openReportDetailsModal(
                report
            );

        }
    );



    /* =====================================================
                    INITIALIZE
    ===================================================== */

    setCurrentDate();


    loadDashboardData();


    loadReports();


    console.log(
        "JPIC.IDC Staff Dashboard loaded successfully."
    );

});