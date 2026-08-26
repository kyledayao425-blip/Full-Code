/* =====================================================
            JPIC.IDC ADMIN DASHBOARD
            DASHBOARD.JS
====================================================== */

const DASHBOARD_URL = "../php/admin-dashboard.php";

let dashboardData = null;

let scholars = [];

let reports = [];


/* =====================================================
                LOAD DASHBOARD DATA
====================================================== */

async function loadDashboardData() {

    try {

        const response = await fetch(
            `${DASHBOARD_URL}?_=${Date.now()}`,
            {
                method: "GET",
                credentials: "include",
                cache: "no-store",
                headers: {
                    "Accept": "application/json"
                }
            }
        );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}`
            );

        }


        const data =
            await response.json();


        if (!data.success) {

            throw new Error(
                data.message ||
                "Unable to load dashboard data."
            );

        }


        dashboardData =
            data;


        /* =================================================
                        DASHBOARD STATISTICS
        ================================================= */

        updateDashboardStats(
            data.stats
        );


        /* =================================================
                    SCHOLARSHIP OVERVIEW
        ================================================= */

        updateScholarshipOverview(
            data.scholarship
        );


        /* =================================================
                    MONITORING OVERVIEW
        ================================================= */

        updateMonitoringOverview(
            data.monitoring
        );


        /* =================================================
                        SCHOLAR DATA
        ================================================= */

        if (Array.isArray(data.scholars)) {

            scholars =
                data.scholars;

            loadScholars(
                scholars
            );

        } else {

            scholars = [];

            loadScholars(
                []
            );

        }


        /* =================================================
                        STAFF REPORTS
        ================================================= */

        if (Array.isArray(data.reports)) {

            reports =
                data.reports;

            renderReports(
                reports
            );

        } else {

            reports = [];

            renderReports(
                []
            );

        }


    } catch (error) {

        console.error(
            "Admin Dashboard Error:",
            error
        );

    }

}


/* =====================================================
                UPDATE DASHBOARD STATS
====================================================== */

function updateDashboardStats(stats) {

    if (!stats) {

        return;

    }


    const totalScholars =
        document.getElementById(
            "totalScholars"
        );


    const activeScholars =
        document.getElementById(
            "activeScholars"
        );


    const academicAlerts =
        document.getElementById(
            "academicAlerts"
        );


    const interventionRecords =
        document.getElementById(
            "interventionRecords"
        );


    const reportsReceived =
        document.getElementById(
            "reportsReceived"
        );


    const staffAccounts =
        document.getElementById(
            "staffAccounts"
        );


    if (totalScholars) {

        totalScholars.textContent =
            stats.total_scholars ?? 0;

    }


    if (activeScholars) {

        activeScholars.textContent =
            stats.active_scholars ?? 0;

    }


    if (academicAlerts) {

        academicAlerts.textContent =
            stats.academic_alerts ?? 0;

    }


    if (interventionRecords) {

        interventionRecords.textContent =
            stats.intervention_records ?? 0;

    }


    if (reportsReceived) {

        reportsReceived.textContent =
            stats.reports_received ?? 0;

    }


    if (staffAccounts) {

        staffAccounts.textContent =
            stats.staff_accounts ?? 0;

    }

}


/* =====================================================
            UPDATE SCHOLARSHIP OVERVIEW
====================================================== */

function updateScholarshipOverview(scholarship) {

    if (!scholarship) {

        return;

    }


    const active =
        document.getElementById(
            "scholarshipActive"
        );


    const pending =
        document.getElementById(
            "scholarshipPending"
        );


    const completed =
        document.getElementById(
            "scholarshipCompleted"
        );


    if (active) {

        active.textContent =
            scholarship.active ?? 0;

    }


    if (pending) {

        pending.textContent =
            scholarship.pending ?? 0;

    }


    if (completed) {

        completed.textContent =
            scholarship.completed ?? 0;

    }


    const total =
        (scholarship.active ?? 0) +
        (scholarship.pending ?? 0) +
        (scholarship.completed ?? 0);


    const activePercentage =
        total > 0
            ? Math.round(
                (scholarship.active / total) * 100
            )
            : 0;


    const pendingPercentage =
        total > 0
            ? Math.round(
                (scholarship.pending / total) * 100
            )
            : 0;


    const completedPercentage =
        total > 0
            ? Math.round(
                (scholarship.completed / total) * 100
            )
            : 0;


    const activePercent =
        document.getElementById(
            "scholarshipActivePercent"
        );


    const pendingPercent =
        document.getElementById(
            "scholarshipPendingPercent"
        );


    const completedPercent =
        document.getElementById(
            "scholarshipCompletedPercent"
        );


    if (activePercent) {

        activePercent.textContent =
            `${activePercentage}%`;

    }


    if (pendingPercent) {

        pendingPercent.textContent =
            `${pendingPercentage}%`;

    }


    if (completedPercent) {

        completedPercent.textContent =
            `${completedPercentage}%`;

    }


    const activeBar =
        document.getElementById(
            "scholarshipActiveBar"
        );


    const pendingBar =
        document.getElementById(
            "scholarshipPendingBar"
        );


    const completedBar =
        document.getElementById(
            "scholarshipCompletedBar"
        );


    if (activeBar) {

        activeBar.style.width =
            `${activePercentage}%`;

    }


    if (pendingBar) {

        pendingBar.style.width =
            `${pendingPercentage}%`;

    }


    if (completedBar) {

        completedBar.style.width =
            `${completedPercentage}%`;

    }

}


/* =====================================================
            UPDATE MONITORING OVERVIEW
====================================================== */

function updateMonitoringOverview(monitoring) {

    if (!monitoring) {

        return;

    }


    const academic =
        document.getElementById(
            "monitoringAcademic"
        );


    const interventions =
        document.getElementById(
            "monitoringInterventions"
        );


    const reportsCount =
        document.getElementById(
            "monitoringReports"
        );


    if (academic) {

        academic.textContent =
            monitoring.academic ?? 0;

    }


    if (interventions) {

        interventions.textContent =
            monitoring.interventions ?? 0;

    }


    if (reportsCount) {

        reportsCount.textContent =
            monitoring.reports ?? 0;

    }

}


/* =====================================================
                    FORMAT DATE
====================================================== */

function formatDashboardDate(dateValue) {

    if (!dateValue) {

        return "—";

    }


    const date =
        new Date(
            dateValue
        );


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


/* =====================================================
                    STATUS BADGE
====================================================== */

function getStatus(status) {

    const normalizedStatus =
        String(
            status ?? ""
        )
        .trim()
        .toLowerCase();


    if (
        normalizedStatus === "active" ||
        normalizedStatus === "good" ||
        normalizedStatus === "completed" ||
        normalizedStatus === "passing"
    ) {

        return `

            <span class="status good">

                ${status || "Active"}

            </span>

        `;

    }


    if (
        normalizedStatus === "pending" ||
        normalizedStatus === "warning" ||
        normalizedStatus === "probation" ||
        normalizedStatus === "at risk"
    ) {

        return `

            <span class="status warning">

                ${status || "Review"}

            </span>

        `;

    }


    return `

        <span class="status danger">

            ${status || "Flagged"}

        </span>

    `;

}


/* =====================================================
                    LOAD SCHOLARS
====================================================== */

function loadScholars(data) {

    const tableBody =
        document.getElementById(
            "scholarTableBody"
        );


    const resultText =
        document.getElementById(
            "tableResult"
        );


    if (!tableBody) {

        return;

    }


    tableBody.innerHTML = "";


    if (!Array.isArray(data) || data.length === 0) {

        tableBody.innerHTML = `

            <tr>

                <td colspan="7"
                    class="empty-result">

                    <i class="fa-solid fa-user-slash"></i>

                    <span>
                        No scholars found
                    </span>

                </td>

            </tr>

        `;


        if (resultText) {

            resultText.textContent =
                "No scholars found";

        }


        return;

    }


    data.forEach(
        (scholar, index) => {


            const scholarName =
                scholar.name ||
                "Unnamed Scholar";


            const scholarId =
                scholar.scholar_id ||
                "—";


            const barangay =
                scholar.barangay_city ||
                "—";


            const grade =
                scholar.grade_year ||
                "—";


            const status =
                scholar.status ||
                "—";


            const updated =
                formatDashboardDate(
                    scholar.updated_at
                );


            tableBody.innerHTML += `

                <tr>

                    <td>
                        ${index + 1}
                    </td>


                    <td>

                        <div class="scholar-name">

                            <img
                                class="scholar-avatar"
                                src="/image/sample Profile.webp"
                                alt="${scholarName}"
                            >


                            <div class="scholar-details">

                                <strong>
                                    ${scholarName}
                                </strong>

                                <span>
                                    Scholar
                                </span>

                            </div>

                        </div>

                    </td>


                    <td>
                        ${scholarId}
                    </td>


                    <td>
                        ${barangay}
                    </td>


                    <td>
                        ${grade}
                    </td>


                    <td>

                        ${getStatus(
                            status
                        )}

                    </td>


                    <td>
                        ${updated}
                    </td>

                </tr>

            `;

        }
    );


    if (resultText) {

        const total =
            dashboardData?.stats?.total_scholars ??
            data.length;


        resultText.textContent =
            `Showing 1–${data.length} of ${total} scholars`;

    }

}


/* =====================================================
                    REPORT STATUS
====================================================== */

function getReportStatus(status) {

    const normalizedStatus =
        String(
            status ?? ""
        )
        .trim()
        .toLowerCase();


    if (
        normalizedStatus === "sent" ||
        normalizedStatus === "reviewed" ||
        normalizedStatus === "completed"
    ) {

        return `

            <span class="report-status sent">

                <span></span>

                ${status || "Sent"}

            </span>

        `;

    }


    return `

        <span class="report-status">

            <span></span>

            ${status || "Pending"}

        </span>

    `;

}


/* =====================================================
                    REPORT TYPE
====================================================== */

function getReportTypeClass(type) {

    const normalizedType =
        String(
            type ?? ""
        )
        .trim()
        .toLowerCase();


    if (
        normalizedType.includes("academic")
    ) {

        return "academic";

    }


    return "";

}


/* =====================================================
                    FILE SIZE
====================================================== */

function formatFileSize(bytes) {

    bytes =
        Number(
            bytes
        );


    if (!bytes || bytes <= 0) {

        return "";

    }


    const units = [
        "B",
        "KB",
        "MB",
        "GB"
    ];


    const index =
        Math.floor(
            Math.log(bytes) /
            Math.log(1024)
        );


    const safeIndex =
        Math.min(
            index,
            units.length - 1
        );


    const size =
        bytes /
        Math.pow(
            1024,
            safeIndex
        );


    return `${size.toFixed(
        safeIndex === 0
            ? 0
            : 1
    )} ${units[safeIndex]}`;

}


/* =====================================================
                ESCAPE HTML
====================================================== */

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


/* =====================================================
                ATTACHMENT URL
====================================================== */

function getAttachmentUrl(path) {

    if (!path) {

        return "";

    }


    path =
        String(
            path
        ).trim();


    if (
        path.startsWith(
            "http://"
        ) ||
        path.startsWith(
            "https://"
        )
    ) {

        return path;

    }


    if (
        path.startsWith("/")
    ) {

        return path;

    }


    return `../${path}`;

}


/* =====================================================
                    RENDER REPORTS
====================================================== */

function renderReports(data) {

    const reportsTableBody =
        document.getElementById(
            "reportsTableBody"
        );


    if (!reportsTableBody) {

        return;

    }


    reportsTableBody.innerHTML = "";


    if (
        !Array.isArray(data) ||
        data.length === 0
    ) {

        reportsTableBody.innerHTML = `

            <tr>

                <td colspan="7"
                    class="empty-result">

                    <i class="fa-solid fa-file-circle-xmark"></i>

                    <span>
                        No staff reports received
                    </span>

                </td>

            </tr>

        `;


        return;

    }


    data.forEach(
        report => {


            const reportId =
                report.report_id ||
                "—";


            const staffName =
                report.staff_name ||
                "Unknown Staff";


            const title =
                report.title ||
                "Untitled Report";


            const reportType =
                report.report_type ||
                "—";


            const reportPeriod =
                report.report_period ||
                "—";


            const submitted =
                formatDashboardDate(
                    report.created_at
                );


            const status =
                report.status ||
                "Sent";


            const typeClass =
                getReportTypeClass(
                    reportType
                );


            const initials =
                staffName
                    .split(" ")
                    .filter(
                        part =>
                            part.trim() !== ""
                    )
                    .slice(
                        0,
                        2
                    )
                    .map(
                        part =>
                            part.charAt(
                                0
                            ).toUpperCase()
                    )
                    .join("");


            const safeReportData =
                encodeURIComponent(
                    JSON.stringify({

                        reportId:
                            reportId,

                        staffName:
                            staffName,

                        title:
                            title,

                        reportType:
                            reportType,

                        reportPeriod:
                            reportPeriod,

                        description:
                            report.description ||
                            "",

                        status:
                            status,

                        createdAt:
                            report.created_at ||
                            "",

                        attachmentName:
                            report.attachment_name ||
                            "",

                        attachmentPath:
                            report.attachment_path ||
                            "",

                        attachmentSize:
                            report.attachment_size ||
                            0

                    })
                );


            reportsTableBody.innerHTML += `

                <tr>

                    <td>
                        ${escapeHTML(
                            reportId
                        )}
                    </td>


                    <td>

                        <div class="report-staff">

                            <div class="report-avatar">

                                ${escapeHTML(
                                    initials ||
                                    "ST"
                                )}

                            </div>

                            <span>
                                ${escapeHTML(
                                    staffName
                                )}
                            </span>

                        </div>

                    </td>


                    <td>
                        ${escapeHTML(
                            title
                        )}
                    </td>


                    <td>

                        <span class="report-type ${typeClass}">

                            ${escapeHTML(
                                reportType
                            )}

                        </span>

                    </td>


                    <td>
                        ${escapeHTML(
                            reportPeriod
                        )}
                    </td>


                    <td>
                        ${escapeHTML(
                            submitted
                        )}
                    </td>


                


                    <td>

                        <button
                            class="report-action"
                            type="button"
                            title="View Report"
                            data-report="${safeReportData}"
                        >

                            <i class="fa-regular fa-eye"></i>

                        </button>

                    </td>

                </tr>

            `;

        }
    );

}


/* =====================================================
                REPORT DETAILS MODAL
====================================================== */

function handleReportAction(button) {

    if (!button) {

        return;

    }


    const encodedReport =
        button.dataset.report;


    if (!encodedReport) {

        return;

    }


    try {

        const report =
            JSON.parse(
                decodeURIComponent(
                    encodedReport
                )
            );


        const modal =
            document.getElementById(
                "reportModal"
            );


        if (!modal) {

            console.warn(
                "Report modal was not found."
            );

            return;

        }


        const modalReportId =
            document.getElementById(
                "modalReportId"
            );


        const modalReportStaff =
            document.getElementById(
                "modalReportStaff"
            );


        const modalReportType =
            document.getElementById(
                "modalReportType"
            );


        const modalReportPeriod =
            document.getElementById(
                "modalReportPeriod"
            );


        const modalReportDate =
            document.getElementById(
                "modalReportDate"
            );


        const modalReportStatus =
            document.getElementById(
                "modalReportStatus"
            );


        const modalReportTitle =
            document.getElementById(
                "modalReportTitle"
            );


        const modalReportDescription =
            document.getElementById(
                "modalReportDescription"
            );


        const modalAttachmentName =
            document.getElementById(
                "modalAttachmentName"
            );


        const modalAttachmentSize =
            document.getElementById(
                "modalAttachmentSize"
            );


        const modalAttachmentDownload =
            document.getElementById(
                "modalAttachmentDownload"
            );


        /* =================================================
                    REPORT INFORMATION
        ================================================= */

        if (modalReportId) {

            modalReportId.textContent =
                report.reportId ||
                "—";

        }


        if (modalReportStaff) {

            modalReportStaff.textContent =
                report.staffName ||
                "—";

        }


        if (modalReportType) {

            modalReportType.textContent =
                report.reportType ||
                "—";

        }


        if (modalReportPeriod) {

            modalReportPeriod.textContent =
                report.reportPeriod ||
                "—";

        }


        if (modalReportDate) {

            modalReportDate.textContent =
                formatDashboardDate(
                    report.createdAt
                );

        }


        if (modalReportStatus) {

            modalReportStatus.textContent =
                report.status ||
                "—";

        }


        if (modalReportTitle) {

            modalReportTitle.textContent =
                report.title ||
                "Untitled Report";

        }


        if (modalReportDescription) {

            modalReportDescription.textContent =
                report.description ||
                "No description provided.";

        }


        /* =================================================
                        ATTACHMENT
        ================================================= */

        const attachmentName =
            report.attachmentName ||
            "";


        const attachmentPath =
            report.attachmentPath ||
            "";


        const attachmentSize =
            Number(
                report.attachmentSize ||
                0
            );


        if (modalAttachmentName) {

            modalAttachmentName.textContent =
                attachmentName ||
                "No attachment";

        }


        if (modalAttachmentSize) {

            if (
                attachmentName &&
                attachmentSize > 0
            ) {

                modalAttachmentSize.textContent =
                    formatFileSize(
                        attachmentSize
                    );

            } else {

                modalAttachmentSize.textContent =
                    "No file was submitted with this report.";

            }

        }


        /* =================================================
                DOWNLOAD BUTTON
        ================================================= */

        if (modalAttachmentDownload) {

            if (
                attachmentName &&
                attachmentPath
            ) {

                modalAttachmentDownload.hidden =
                    false;


                modalAttachmentDownload.disabled =
                    false;


                modalAttachmentDownload.dataset.path =
                    getAttachmentUrl(
                        attachmentPath
                    );


                modalAttachmentDownload.dataset.filename =
                    attachmentName;


            } else {

                modalAttachmentDownload.hidden =
                    true;


                modalAttachmentDownload.disabled =
                    true;


                delete modalAttachmentDownload.dataset.path;

                delete modalAttachmentDownload.dataset.filename;

            }

        }


        /* =================================================
                        OPEN MODAL
        ================================================= */

        modal.classList.add(
            "active"
        );


        modal.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.classList.add(
            "modal-open"
        );


    } catch (error) {

        console.error(
            "Unable to open report:",
            error
        );

    }

}


/* =====================================================
                CLOSE REPORT MODAL
====================================================== */

function closeReportModal() {

    const modal =
        document.getElementById(
            "reportModal"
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
        "modal-open"
    );

}


/* =====================================================
                DOWNLOAD ATTACHMENT
====================================================== */

async function downloadReportAttachment(button) {

    if (!button) {

        return;

    }


    const filePath =
        button.dataset.path;


    const fileName =
        button.dataset.filename ||
        "staff-report-file";


    if (!filePath) {

        return;

    }


    const originalText =
        button.innerHTML;


    try {

        button.disabled =
            true;


        button.innerHTML = `

            <i class="fa-solid fa-spinner fa-spin"></i>

            Downloading...

        `;


        const response =
            await fetch(
                filePath,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store"
                }
            );


        if (!response.ok) {

            throw new Error(
                `Unable to download file. Server returned ${response.status}.`
            );

        }


        const blob =
            await response.blob();


        const blobUrl =
            window.URL.createObjectURL(
                blob
            );


        const downloadLink =
            document.createElement(
                "a"
            );


        downloadLink.href =
            blobUrl;


        downloadLink.download =
            fileName;


        document.body.appendChild(
            downloadLink
        );


        downloadLink.click();


        downloadLink.remove();


        window.URL.revokeObjectURL(
            blobUrl
        );


    } catch (error) {

        console.error(
            "Attachment download error:",
            error
        );


        /*
            Fallback:
            Open the attachment directly if
            browser download is blocked.
        */

        window.open(
            filePath,
            "_blank"
        );


    } finally {

        button.disabled =
            false;


        button.innerHTML =
            originalText;

    }

}


/* =====================================================
                REPORT MODAL CONTROLS
====================================================== */

function initializeReportModal() {

    const modal =
        document.getElementById(
            "reportModal"
        );


    if (!modal) {

        return;

    }


    /* =================================================
                    CLOSE BUTTON
    ================================================= */

    const closeButtons =
        modal.querySelectorAll(
            "#reportModalClose, #reportModalCancel, .modal-close, .modal-cancel, [data-modal-close]"
        );


    closeButtons.forEach(
        button => {

            button.addEventListener(
                "click",
                function(event) {

                    event.preventDefault();

                    event.stopPropagation();

                    closeReportModal();

                }
            );

        }
    );


    /* =================================================
                    DOWNLOAD BUTTON
    ================================================= */

    const downloadButton =
        document.getElementById(
            "modalAttachmentDownload"
        );


    if (downloadButton) {

        downloadButton.addEventListener(
            "click",
            function(event) {

                event.preventDefault();

                event.stopPropagation();

                downloadReportAttachment(
                    this
                );

            }
        );

    }


    /* =================================================
                CLICK OUTSIDE MODAL
    ================================================= */

    modal.addEventListener(
        "click",
        function(event) {

            if (
                event.target ===
                modal
            ) {

                closeReportModal();

            }

        }
    );


    /* =================================================
                    ESC KEY
    ================================================= */

    document.addEventListener(
        "keydown",
        function(event) {

            if (
                event.key === "Escape" &&
                modal.classList.contains(
                    "active"
                )
            ) {

                closeReportModal();

            }

        }
    );

}


/* =====================================================
                DASHBOARD INITIALIZATION
====================================================== */

document.addEventListener(
    "DOMContentLoaded",
    () => {


        /* =================================================
                    LOAD DATABASE DATA
        ================================================= */

        loadDashboardData();


        /* =================================================
                    DATE DISPLAY
        ================================================= */

        const dateInput =
            document.getElementById(
                "dashboardDate"
            );


        const displayDate =
            document.getElementById(
                "displayDate"
            );


        if (dateInput) {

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


            dateInput.value =
                `${year}-${month}-${day}`;


            if (displayDate) {

                displayDate.textContent =
                    today.toLocaleDateString(
                        "en-US",
                        {
                            month: "long",
                            day: "numeric",
                            year: "numeric"
                        }
                    );

            }

        }


        /* =================================================
                        SEARCH
        ================================================= */

        const searchInput =
            document.getElementById(
                "scholarSearch"
            );


        if (searchInput) {

            searchInput.addEventListener(
                "input",
                function() {


                    const keyword =
                        this.value
                            .trim()
                            .toLowerCase();


                    const filtered =
                        scholars.filter(
                            scholar => {


                                const name =
                                    String(
                                        scholar.name ?? ""
                                    )
                                    .toLowerCase();


                                const id =
                                    String(
                                        scholar.scholar_id ?? ""
                                    )
                                    .toLowerCase();


                                const barangay =
                                    String(
                                        scholar.barangay_city ?? ""
                                    )
                                    .toLowerCase();


                                const grade =
                                    String(
                                        scholar.grade_year ?? ""
                                    )
                                    .toLowerCase();


                                const status =
                                    String(
                                        scholar.status ?? ""
                                    )
                                    .toLowerCase();


                                return (

                                    name.includes(
                                        keyword
                                    )

                                    ||

                                    id.includes(
                                        keyword
                                    )

                                    ||

                                    barangay.includes(
                                        keyword
                                    )

                                    ||

                                    grade.includes(
                                        keyword
                                    )

                                    ||

                                    status.includes(
                                        keyword
                                    )

                                );

                            }
                        );


                    loadScholars(
                        filtered
                    );

                }
            );

        }


        /* =================================================
                        FILTER
        ================================================= */

        const filterButton =
            document.querySelector(
                ".filter-btn"
            );


        let filterActive =
            false;


        if (filterButton) {

            filterButton.addEventListener(
                "click",
                function() {


                    filterActive =
                        !filterActive;


                    this.classList.toggle(
                        "active",
                        filterActive
                    );


                    if (filterActive) {


                        this.innerHTML = `

                            <i class="fa-solid fa-filter"></i>

                            Alerts

                        `;


                        const alerts =
                            scholars.filter(
                                scholar => {


                                    const status =
                                        String(
                                            scholar.status ?? ""
                                        )
                                        .trim()
                                        .toLowerCase();


                                    return (

                                        status !== "active"

                                        &&

                                        status !== "good"

                                        &&

                                        status !== "completed"

                                        &&

                                        status !== "passing"

                                    );

                                }
                            );


                        loadScholars(
                            alerts
                        );


                    } else {


                        this.innerHTML = `

                            <i class="fa-solid fa-sliders"></i>

                            Filter

                        `;


                        loadScholars(
                            scholars
                        );

                    }

                }
            );

        }


        /* =================================================
                    COUNTER ANIMATION
        ================================================= */

        const counters =
            document.querySelectorAll(
                "[data-count]"
            );


        counters.forEach(
            counter => {


                const target =
                    Number(
                        counter.dataset.count
                    );


                const duration =
                    700;


                const start =
                    performance.now();


                function animate(
                    currentTime
                ) {


                    const elapsed =
                        currentTime -
                        start;


                    const progress =
                        Math.min(
                            elapsed /
                            duration,
                            1
                        );


                    const eased =
                        1 -
                        Math.pow(
                            1 - progress,
                            3
                        );


                    counter.textContent =
                        Math.floor(
                            target *
                            eased
                        );


                    if (
                        progress < 1
                    ) {

                        requestAnimationFrame(
                            animate
                        );

                    } else {

                        counter.textContent =
                            target;

                    }

                }


                requestAnimationFrame(
                    animate
                );

            }
        );


        /* =================================================
                    PAGINATION
        ================================================= */

        const paginationButtons =
            document.querySelectorAll(
                ".pagination button"
            );


        paginationButtons.forEach(
            button => {

                button.addEventListener(
                    "click",
                    function() {


                        if (
                            this.querySelector(
                                "i"
                            )
                        ) {

                            return;

                        }


                        paginationButtons
                            .forEach(
                                item =>
                                    item.classList
                                        .remove(
                                            "active"
                                        )
                            );


                        this.classList.add(
                            "active"
                        );

                    }
                );

            }
        );


        /* =================================================
                    DYNAMIC REPORT ACTION
        ================================================= */

        const reportsTableBody =
            document.getElementById(
                "reportsTableBody"
            );


        if (reportsTableBody) {

            reportsTableBody.addEventListener(
                "click",
                function(event) {


                    const button =
                        event.target.closest(
                            ".report-action"
                        );


                    if (!button) {

                        return;

                    }


                    handleReportAction(
                        button
                    );

                }
            );

        }


        /* =================================================
                    REPORT MODAL
        ================================================= */

        initializeReportModal();


        /* =================================================
                    DASHBOARD READY
        ================================================= */

        console.log(
            "JPIC.IDC Admin Dashboard loaded."
        );

    }
);