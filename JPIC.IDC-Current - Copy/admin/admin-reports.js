/* =====================================================
        JPIC.IDC ADMIN REPORTS
        REPORTS.JS
====================================================== */


/* =====================================================
                API CONFIGURATION
====================================================== */

const SCHOLAR_API_URL =
    "../php/admin-tracking.php";


const REPORT_API_URL =
    "../php/report-generation.php";


/* =====================================================
                REPORT DATA
====================================================== */

let scholars = [];

let generatedReport = null;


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
                FORMAT DATE
====================================================== */

function formatReportDate(dateValue) {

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
            month: "long",
            day: "numeric",
            year: "numeric"
        }
    );

}


/* =====================================================
                GET FULL SCHOLAR NAME
====================================================== */

function getScholarName(scholar) {

    const first =
        String(
            scholar.first_name ||
            ""
        ).trim();


    const middle =
        String(
            scholar.middle_name ||
            ""
        ).trim();


    const last =
        String(
            scholar.last_name ||
            ""
        ).trim();


    return [

        first,
        middle,
        last

    ]

        .filter(
            value =>
                value !== ""
        )

        .join(" ")

        || "Unnamed Scholar";

}


/* =====================================================
                NORMALIZE STATUS
====================================================== */

function normalizeStatus(status) {

    return String(
        status ||
        ""
    )
        .trim()
        .toLowerCase();

}


/* =====================================================
                STATUS CLASS
====================================================== */

function getReportStatusClass(status) {

    const normalized =
        normalizeStatus(
            status
        );


    if (

        normalized === "active" ||

        normalized === "completed" ||

        normalized === "passing" ||

        normalized === "good"

    ) {

        return "good";

    }


    if (

        normalized === "pending" ||

        normalized === "warning" ||

        normalized === "probation" ||

        normalized === "at risk"

    ) {

        return "warning";

    }


    return "danger";

}


/* =====================================================
                LOAD SCHOLARS
====================================================== */

async function loadScholars() {

    const scholarSelect =
        document.getElementById(
            "reportScholar"
        );


    if (!scholarSelect) {

        return;

    }


    try {

        scholarSelect.disabled =
            true;


        const response =
            await fetch(
                `${SCHOLAR_API_URL}?action=list&_=${Date.now()}`,
                {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                    headers: {
                        "Accept":
                            "application/json"
                    }
                }
            );


        if (!response.ok) {

            throw new Error(
                `Server returned ${response.status}.`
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


        scholars =
            Array.isArray(data.data)
                ? data.data
                : [];


        populateScholarFilter();


    } catch (error) {

        console.error(
            "Reports - Scholar Loading Error:",
            error
        );


        scholars = [];


        scholarSelect.innerHTML = `

            <option value="">
                Unable to load scholars
            </option>

        `;

    } finally {

        scholarSelect.disabled =
            false;

    }

}


/* =====================================================
                POPULATE SCHOLAR FILTER
====================================================== */

function populateScholarFilter() {

    const scholarSelect =
        document.getElementById(
            "reportScholar"
        );


    if (!scholarSelect) {

        return;

    }


    scholarSelect.innerHTML = `

        <option value="">
            All Scholars
        </option>

    `;


    scholars.forEach(
        scholar => {

            const option =
                document.createElement(
                    "option"
                );


            option.value =
                scholar.id ||
                scholar.scholar_id ||
                "";


            option.textContent =
                `${getScholarName(
                    scholar
                )} — ${
                    scholar.scholar_id ||
                    "No ID"
                }`;


            scholarSelect.appendChild(
                option
            );

        }
    );

}


/* =====================================================
                REPORT TYPE FILTERS
====================================================== */

function updateReportFilters() {

    const reportType =
        document.getElementById(
            "reportType"
        );


    const scholarGroup =
        document.getElementById(
            "scholarFilterGroup"
        );


    const sponsorGroup =
        document.getElementById(
            "sponsorFilterGroup"
        );


    const academicGroup =
        document.getElementById(
            "academicPeriodGroup"
        );


    if (!reportType) {

        return;

    }


    const type =
        reportType.value;


    /*
        Default state
    */

    if (scholarGroup) {

        scholarGroup.style.display =
            "";

    }


    if (sponsorGroup) {

        sponsorGroup.style.display =
            "";

    }


    if (academicGroup) {

        academicGroup.style.display =
            "none";

    }


    /*
        Academic Performance
    */

    if (
        type ===
        "academic_performance"
    ) {

        if (academicGroup) {

            academicGroup.style.display =
                "";

        }

    }


    /*
        Sponsor Report
    */

    if (
        type ===
        "sponsor_report"
    ) {

        if (sponsorGroup) {

            sponsorGroup.style.display =
                "";

        }

    }


    /*
        Scholar Summary
    */

    if (
        type ===
        "scholar_summary"
    ) {

        if (sponsorGroup) {

            sponsorGroup.style.display =
                "";

        }

    }


    /*
        Scholarship Status
    */

    if (
        type ===
        "scholarship_status"
    ) {

        if (sponsorGroup) {

            sponsorGroup.style.display =
                "";

        }

    }

}


/* =====================================================
                REPORT TITLE
====================================================== */

function getReportTitle(reportType) {

    switch (
        reportType
    ) {

        case "scholar_summary":

            return "Scholar Summary Report";


        case "academic_performance":

            return "Academic Performance Report";


        case "scholarship_status":

            return "Scholarship Status Report";


        case "sponsor_report":

            return "Sponsor Report";


        default:

            return "Scholarship Report";

    }

}


/* =====================================================
                FILTER SCHOLARS
====================================================== */

function filterScholars() {

    const scholarSelect =
        document.getElementById(
            "reportScholar"
        );


    const statusSelect =
        document.getElementById(
            "reportStatus"
        );


    const selectedScholar =
        scholarSelect
            ? scholarSelect.value
            : "";


    const selectedStatus =
        statusSelect
            ? statusSelect.value
            : "";


    return scholars.filter(
        scholar => {


            /*
                SCHOLAR FILTER
            */

            if (
                selectedScholar &&
                String(
                    scholar.id ||
                    scholar.scholar_id ||
                    ""
                ) !==
                String(
                    selectedScholar
                )
            ) {

                return false;

            }


            /*
                STATUS FILTER
            */

            if (
                selectedStatus &&
                normalizeStatus(
                    scholar.status
                ) !==
                normalizeStatus(
                    selectedStatus
                )
            ) {

                return false;

            }


            return true;

        }
    );

}


/* =====================================================
                GET ACADEMIC STATUS
====================================================== */

function getAcademicStatus(scholar) {

    return (

        scholar.academic_status ||

        scholar.status ||

        "Pending"

    );

}


/* =====================================================
                GET GPA / AVERAGE
====================================================== */

function getAverageGrade(scholar) {

    const grade =
        scholar.average_grade;


    if (
        grade === null ||
        grade === undefined ||
        String(
            grade
        ).trim() === ""
    ) {

        return "—";

    }


    return grade;

}


/* =====================================================
                GET PERFORMANCE STATUS
====================================================== */

function getPerformanceStatus(scholar) {

    const academicStatus =
        normalizeStatus(
            scholar.academic_status
        );


    const average =
        parseFloat(
            scholar.average_grade
        );


    /*
        Prefer the existing database
        academic status when available.
    */

    if (
        academicStatus
    ) {

        if (

            academicStatus ===
                "passing" ||

            academicStatus ===
                "good"

        ) {

            return "Passing";

        }


        if (

            academicStatus ===
                "warning" ||

            academicStatus ===
                "probation" ||

            academicStatus ===
                "at risk"

        ) {

            return "Attention";

        }

    }


    /*
        Only use the numeric value
        when it exists.
    */

    if (
        !Number.isNaN(
            average
        )
    ) {

        if (
            average >= 75
        ) {

            return "Passing";

        }


        return "Attention";

    }


    return "Pending";

}


/* =====================================================
                SUMMARY COUNTS
====================================================== */

function calculateSummary(data) {

    const summary = {

        total: data.length,

        passing: 0,

        attention: 0,

        pending: 0

    };


    data.forEach(
        scholar => {

            const performance =
                normalizeStatus(
                    getPerformanceStatus(
                        scholar
                    )
                );


            if (
                performance ===
                "passing"
            ) {

                summary.passing++;

            }


            else if (
                performance ===
                "attention"
            ) {

                summary.attention++;

            }


            else {

                summary.pending++;

            }

        }
    );


    return summary;

}


/* =====================================================
                BUILD REPORT TABLE
====================================================== */

function buildReportTable(
    reportType,
    data
) {

    const tableHead =
        document.getElementById(
            "reportPreviewTableHead"
        );


    const tableBody =
        document.getElementById(
            "reportPreviewTableBody"
        );


    const tableTitle =
        document.getElementById(
            "previewTableTitle"
        );


    if (
        !tableHead ||
        !tableBody
    ) {

        return;

    }


    tableHead.innerHTML =
        "";


    tableBody.innerHTML =
        "";


    /*
        SCHOLAR SUMMARY
    */

    if (
        reportType ===
        "scholar_summary"
    ) {

        if (tableTitle) {

            tableTitle.textContent =
                "Scholar Records";

        }


        tableHead.innerHTML = `

            <tr>

                <th>
                    Scholar
                </th>

                <th>
                    School
                </th>

                <th>
                    Grade / Year
                </th>

                <th>
                    Status
                </th>

            </tr>

        `;


        data.forEach(
            scholar => {

                const status =
                    scholar.status ||
                    "—";


                const statusClass =
                    getReportStatusClass(
                        status
                    );


                tableBody.innerHTML += `

                    <tr>

                        <td>
                            ${escapeHTML(
                                getScholarName(
                                    scholar
                                )
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                scholar.school_name ||
                                "—"
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                scholar.grade_year ||
                                "—"
                            )}
                        </td>

                        <td>

                            <span
                                class="status ${statusClass}"
                            >

                                ${escapeHTML(
                                    status
                                )}

                            </span>

                        </td>

                    </tr>

                `;

            }
        );

    }


    /*
        ACADEMIC PERFORMANCE
    */

    else if (
        reportType ===
        "academic_performance"
    ) {

        if (tableTitle) {

            tableTitle.textContent =
                "Academic Performance";

        }


        tableHead.innerHTML = `

            <tr>

                <th>
                    Scholar
                </th>

                <th>
                    School
                </th>

                <th>
                    Grade / Year
                </th>

                <th>
                    Average Grade
                </th>

                <th>
                    Status
                </th>

            </tr>

        `;


        data.forEach(
            scholar => {

                const performance =
                    getPerformanceStatus(
                        scholar
                    );


                const statusClass =
                    getReportStatusClass(
                        performance
                    );


                tableBody.innerHTML += `

                    <tr>

                        <td>
                            ${escapeHTML(
                                getScholarName(
                                    scholar
                                )
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                scholar.school_name ||
                                "—"
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                scholar.grade_year ||
                                "—"
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                getAverageGrade(
                                    scholar
                                )
                            )}
                        </td>

                        <td>

                            <span
                                class="status ${statusClass}"
                            >

                                ${escapeHTML(
                                    performance
                                )}

                            </span>

                        </td>

                    </tr>

                `;

            }
        );

    }


    /*
        SCHOLARSHIP STATUS
    */

    else if (
        reportType ===
        "scholarship_status"
    ) {

        if (tableTitle) {

            tableTitle.textContent =
                "Scholarship Status";

        }


        tableHead.innerHTML = `

            <tr>

                <th>
                    Scholar
                </th>

                <th>
                    School
                </th>

                <th>
                    Grade / Year
                </th>

                <th>
                    Scholarship Status
                </th>

            </tr>

        `;


        data.forEach(
            scholar => {

                const status =
                    scholar.status ||
                    "—";


                const statusClass =
                    getReportStatusClass(
                        status
                    );


                tableBody.innerHTML += `

                    <tr>

                        <td>
                            ${escapeHTML(
                                getScholarName(
                                    scholar
                                )
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                scholar.school_name ||
                                "—"
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                scholar.grade_year ||
                                "—"
                            )}
                        </td>

                        <td>

                            <span
                                class="status ${statusClass}"
                            >

                                ${escapeHTML(
                                    status
                                )}

                            </span>

                        </td>

                    </tr>

                `;

            }
        );

    }


    /*
        SPONSOR REPORT
    */

    else if (
        reportType ===
        "sponsor_report"
    ) {

        if (tableTitle) {

            tableTitle.textContent =
                "Sponsored Scholars";

        }


        tableHead.innerHTML = `

            <tr>

                <th>
                    Scholar
                </th>

                <th>
                    School
                </th>

                <th>
                    Grade / Year
                </th>

                <th>
                    Status
                </th>

            </tr>

        `;


        data.forEach(
            scholar => {

                const status =
                    scholar.status ||
                    "—";


                const statusClass =
                    getReportStatusClass(
                        status
                    );


                tableBody.innerHTML += `

                    <tr>

                        <td>
                            ${escapeHTML(
                                getScholarName(
                                    scholar
                                )
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                scholar.school_name ||
                                "—"
                            )}
                        </td>

                        <td>
                            ${escapeHTML(
                                scholar.grade_year ||
                                "—"
                            )}
                        </td>

                        <td>

                            <span
                                class="status ${statusClass}"
                            >

                                ${escapeHTML(
                                    status
                                )}

                            </span>

                        </td>

                    </tr>

                `;

            }
        );

    }


    /*
        EMPTY RESULT
    */

    if (
        data.length === 0
    ) {

        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="5"
                    style="
                        text-align:center;
                        padding:30px;
                        color:#98A39D;
                    "
                >

                    No records match the selected filters.

                </td>

            </tr>

        `;

    }

}


/* =====================================================
                UPDATE SUMMARY
====================================================== */

function updateReportSummary(
    summary
) {

    const total =
        document.getElementById(
            "previewTotalScholars"
        );


    const passing =
        document.getElementById(
            "previewPassing"
        );


    const attention =
        document.getElementById(
            "previewAttention"
        );


    const pending =
        document.getElementById(
            "previewPending"
        );


    if (total) {

        total.textContent =
            summary.total;

    }


    if (passing) {

        passing.textContent =
            summary.passing;

    }


    if (attention) {

        attention.textContent =
            summary.attention;

    }


    if (pending) {

        pending.textContent =
            summary.pending;

    }

}


/* =====================================================
                UPDATE PREVIEW META
====================================================== */

function updatePreviewMeta(
    reportType
) {

    const title =
        document.getElementById(
            "previewReportTitle"
        );


    const schoolYear =
        document.getElementById(
            "schoolYear"
        );


    const previewSchoolYear =
        document.getElementById(
            "previewSchoolYear"
        );


    const generatedDate =
        document.getElementById(
            "previewGeneratedDate"
        );


    const sponsor =
        document.getElementById(
            "reportSponsor"
        );


    const previewSponsor =
        document.getElementById(
            "previewSponsor"
        );


    const sponsorMeta =
        document.getElementById(
            "previewSponsorMeta"
        );


    const reference =
        document.getElementById(
            "previewReportReference"
        );


    const reportTitle =
        getReportTitle(
            reportType
        );


    if (title) {

        title.textContent =
            reportTitle;

    }


    if (previewSchoolYear) {

        previewSchoolYear.textContent =
            schoolYear?.value
            ||
            "All School Years";

    }


    if (generatedDate) {

        generatedDate.textContent =
            formatReportDate(
                new Date()
            );

    }


    if (reportType === "sponsor_report") {

        if (sponsorMeta) {

            sponsorMeta.style.display =
                "";

        }


        if (previewSponsor) {

            previewSponsor.textContent =
                sponsor?.selectedOptions?.[0]
                    ?.textContent
                ||
                "All Sponsors";

        }

    } else {

        if (sponsorMeta) {

            sponsorMeta.style.display =
                "none";

        }

    }


    const referenceNumber =
        `RPT-${Date.now()}`;


    if (reference) {

        reference.textContent =
            `Report Reference: ${referenceNumber}`;

    }


    return referenceNumber;

}


/* =====================================================
                SHOW REPORT PREVIEW
====================================================== */

function showReportPreview() {

    const emptyPreview =
        document.getElementById(
            "reportPreviewEmpty"
        );


    const previewContent =
        document.getElementById(
            "reportPreviewContent"
        );


    const printButton =
        document.getElementById(
            "printReportBtn"
        );


    const exportButton =
        document.getElementById(
            "exportPdfBtn"
        );


    if (emptyPreview) {

        emptyPreview.hidden =
            true;

    }


    if (previewContent) {

        previewContent.hidden =
            false;

    }


    if (printButton) {

        printButton.disabled =
            false;

    }


    if (exportButton) {

        exportButton.disabled =
            false;

    }

}


/* =====================================================
                GENERATE LOCAL PREVIEW
====================================================== */

function generateLocalReport() {

    const reportType =
        document.getElementById(
            "reportType"
        )?.value;


    if (!reportType) {

        showReportMessage(
            "Select Report Type",
            "Please select a report type before generating."
        );

        return;

    }


    const data =
        filterScholars();


    const summary =
        calculateSummary(
            data
        );


    const reference =
        updatePreviewMeta(
            reportType
        );


    buildReportTable(
        reportType,
        data
    );


    updateReportSummary(
        summary
    );


    const recordCount =
        document.getElementById(
            "previewRecordCount"
        );


    if (recordCount) {

        recordCount.textContent =
            `${data.length} ${
                data.length === 1
                    ? "record"
                    : "records"
            }`;

    }


    generatedReport = {

        reference:

            reference,

        reportType:

            reportType,

        data:

            data,

        generatedAt:

            new Date().toISOString()

    };


    showReportPreview();


    showReportMessage(
        "Report Generated",
        "The report preview has been generated successfully."
    );

}


/* =====================================================
                GENERATE REPORT
====================================================== */

async function generateReport() {

    const button =
        document.getElementById(
            "generateReportBtn"
        );


    if (!button) {

        return;

    }


    /*
        The frontend preview is generated
        immediately from the scholar data
        already loaded from MySQL.

        The PHP report-generation endpoint
        will be connected in the next stage
        for complete multi-table reporting.
    */

    const originalText =
        button.innerHTML;


    try {

        button.disabled =
            true;


        button.innerHTML = `

            <i class="fa-solid fa-spinner fa-spin"></i>

            Generating...

        `;


        /*
            Small delay keeps the UI responsive
            and gives the loading state time
            to display.
        */

        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    250
                )
        );


        generateLocalReport();


    } catch (error) {

        console.error(
            "Report generation error:",
            error
        );


        showReportMessage(
            "Unable to Generate Report",
            "An error occurred while generating the report."
        );

    } finally {

        button.disabled =
            false;


        button.innerHTML =
            originalText;

    }

}


/* =====================================================
                RESET REPORT FORM
====================================================== */

function resetReportForm() {

    const form =
        document.getElementById(
            "reportGeneratorForm"
        );


    if (!form) {

        return;

    }


    form.reset();


    updateReportFilters();


    const emptyPreview =
        document.getElementById(
            "reportPreviewEmpty"
        );


    const previewContent =
        document.getElementById(
            "reportPreviewContent"
        );


    const printButton =
        document.getElementById(
            "printReportBtn"
        );


    const exportButton =
        document.getElementById(
            "exportPdfBtn"
        );


    if (emptyPreview) {

        emptyPreview.hidden =
            false;

    }


    if (previewContent) {

        previewContent.hidden =
            true;

    }


    if (printButton) {

        printButton.disabled =
            true;

    }


    if (exportButton) {

        exportButton.disabled =
            true;

    }


    generatedReport =
        null;

}


/* =====================================================
                PRINT REPORT
====================================================== */

function printReport() {

    if (!generatedReport) {

        return;

    }


    window.print();

}


/* =====================================================
                EXPORT PDF
====================================================== */

function exportReportPDF() {

    if (!generatedReport) {

        return;

    }


    /*
        This button is intentionally prepared
        for PDF export.

        We are not adding an external PDF
        library yet.

        The next backend/export step can
        generate a proper PDF file from
        the generated report.
    */

    showReportMessage(
        "PDF Export",
        "The report is ready for PDF export. The PDF generation endpoint will be connected next."
    );

}


/* =====================================================
                REPORT STATUS MESSAGE
====================================================== */

function showReportMessage(
    title,
    message
) {

    const modal =
        document.getElementById(
            "reportStatusModal"
        );


    const titleElement =
        document.getElementById(
            "reportStatusTitle"
        );


    const messageElement =
        document.getElementById(
            "reportStatusMessage"
        );


    if (!modal) {

        return;

    }


    if (titleElement) {

        titleElement.textContent =
            title;

    }


    if (messageElement) {

        messageElement.textContent =
            message;

    }


    modal.classList.add(
        "active"
    );


    modal.setAttribute(
        "aria-hidden",
        "false"
    );


}


/* =====================================================
                CLOSE STATUS MESSAGE
====================================================== */

function closeReportMessage() {

    const modal =
        document.getElementById(
            "reportStatusModal"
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

}


/* =====================================================
                INITIALIZE STATUS MODAL
====================================================== */

function initializeStatusModal() {

    const modal =
        document.getElementById(
            "reportStatusModal"
        );


    const closeButton =
        document.getElementById(
            "reportStatusClose"
        );


    if (closeButton) {

        closeButton.addEventListener(
            "click",
            function(event) {

                event.preventDefault();

                closeReportMessage();

            }
        );

    }


    if (modal) {

        modal.addEventListener(
            "click",
            function(event) {

                if (
                    event.target ===
                    modal
                ) {

                    closeReportMessage();

                }

            }
        );

    }


    document.addEventListener(
        "keydown",
        function(event) {

            if (
                event.key ===
                "Escape"
            ) {

                closeReportMessage();

            }

        }
    );

}


/* =====================================================
                SET CURRENT DATE
====================================================== */

function initializeDate() {

    const dateInput =
        document.getElementById(
            "reportsDate"
        );


    if (!dateInput) {

        return;

    }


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

}


/* =====================================================
                REPORT FORM EVENTS
====================================================== */

function initializeReportForm() {

    const form =
        document.getElementById(
            "reportGeneratorForm"
        );


    if (!form) {

        return;

    }


    form.addEventListener(
        "submit",
        function(event) {

            event.preventDefault();

            generateReport();

        }
    );


    const reportType =
        document.getElementById(
            "reportType"
        );


    if (reportType) {

        reportType.addEventListener(
            "change",
            function() {

                updateReportFilters();

            }
        );

    }


    const resetButton =
        document.getElementById(
            "resetReportForm"
        );


    if (resetButton) {

        resetButton.addEventListener(
            "click",
            function(event) {

                event.preventDefault();

                resetReportForm();

            }
        );

    }


    const printButton =
        document.getElementById(
            "printReportBtn"
        );


    if (printButton) {

        printButton.addEventListener(
            "click",
            function(event) {

                event.preventDefault();

                printReport();

            }
        );

    }


    const exportButton =
        document.getElementById(
            "exportPdfBtn"
        );


    if (exportButton) {

        exportButton.addEventListener(
            "click",
            function(event) {

                event.preventDefault();

                exportReportPDF();

            }
        );

    }

}


/* =====================================================
                INITIALIZE REPORTS PAGE
====================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function() {


        /* =================================================
                    INITIAL DATE
        ================================================= */

        initializeDate();


        /* =================================================
                    INITIAL FILTER STATE
        ================================================= */

        updateReportFilters();


        /* =================================================
                    REPORT FORM
        ================================================= */

        initializeReportForm();


        /* =================================================
                    STATUS MODAL
        ================================================= */

        initializeStatusModal();


        /* =================================================
                    LOAD SCHOLARS
        ================================================= */

        loadScholars();


        /* =================================================
                    PAGE READY
        ================================================= */

        console.log(
            "JPIC.IDC Admin Reports loaded."
        );

    }
);