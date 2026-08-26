/* =========================================================
   JPIC.IDC
   ADMIN ALLOWANCE MONITORING

   DATABASE CONNECTED JAVASCRIPT

   Admin Responsibilities:
   - Load scholars
   - Load allowance records
   - Show recently given allowances
   - Summary statistics
   - Search
   - Status filter
   - Frequency filter
   - Date filter
   - View allowance record
   - View scholar allowance history
   - Refresh database records
   - Export allowance records

   IMPORTANT:
   Admin does NOT create allowance records.
   Staff remains responsible for recording allowances.

   Shared database:
   Staff Allowance
          ↓
      MySQL
          ↓
   Admin Allowances

   Dynamic Revision:
   - Uses scholar information returned by allowance API
   - Uses scholar photo dynamically
   - Uses database summary endpoint
   - Automatically refreshes allowance data
   - Automatically refreshes when returning to page
   ========================================================= */


document.addEventListener("DOMContentLoaded", () => {


    /* =====================================================
       API
    ===================================================== */

    const API = {

        scholars:
            "../php/get-scholar.php",

        allowance:
            "../php/get-allowance.php",

        summary:
            "../php/get-allowance-summary.php",

        history:
            "../php/get-allowance-history.php",

        deleteAllowance:
            "../php/delete-allowance.php"

    };


    /* =====================================================
       ELEMENTS
    ===================================================== */

    const tableBody =
        document.getElementById(
            "allowanceTableBody"
        );


    const emptyState =
        document.getElementById(
            "allowanceEmpty"
        );


    const searchInput =
        document.getElementById(
            "allowanceSearch"
        );


    const statusFilter =
        document.getElementById(
            "allowanceStatus"
        );


    const frequencyFilter =
        document.getElementById(
            "allowanceFrequency"
        );


    const dateFilter =
        document.getElementById(
            "allowanceDate"
        );


    const resetBtn =
        document.getElementById(
            "resetAllowanceFilters"
        );


    const recordCount =
        document.getElementById(
            "allowanceRecordCount"
        );


    /* =====================================================
       SUMMARY ELEMENTS
    ===================================================== */

    const totalReleased =
        document.getElementById(
            "totalAllowanceReleased"
        );


    const pendingAllowances =
        document.getElementById(
            "pendingAllowances"
        );


    const totalAllowanceRecords =
        document.getElementById(
            "totalAllowanceRecords"
        );


    const scholarsCovered =
        document.getElementById(
            "allowanceScholarsCovered"
        );


    /* =====================================================
       MODAL ELEMENTS
    ===================================================== */

    const allowanceModal =
        document.getElementById(
            "allowanceModal"
        );


    const allowanceModalOverlay =
        document.getElementById(
            "allowanceModalOverlay"
        );


    const closeAllowanceModal =
        document.getElementById(
            "closeAllowanceModal"
        );


    const closeAllowanceModalBottom =
        document.getElementById(
            "closeAllowanceModalBottom"
        );


    /* =====================================================
       MODAL SCHOLAR
    ===================================================== */

    const modalScholarAvatar =
        document.getElementById(
            "modalAllowanceScholarAvatar"
        );


    const modalScholarName =
        document.getElementById(
            "modalAllowanceScholarName"
        );


    const modalScholarId =
        document.getElementById(
            "modalAllowanceScholarId"
        );


    const modalScholarSchool =
        document.getElementById(
            "modalAllowanceScholarSchool"
        );


    /* =====================================================
       MODAL DETAILS
    ===================================================== */

    const modalAllowanceAmount =
        document.getElementById(
            "modalAllowanceAmount"
        );


    const modalAllowanceStatus =
        document.getElementById(
            "modalAllowanceStatus"
        );


    const modalAllowanceFrequency =
        document.getElementById(
            "modalAllowanceFrequency"
        );


    const modalAllowanceDate =
        document.getElementById(
            "modalAllowanceDate"
        );


    const modalAllowanceRecorded =
        document.getElementById(
            "modalAllowanceRecorded"
        );


    const modalAllowanceRemarks =
        document.getElementById(
            "modalAllowanceRemarks"
        );


    /* =====================================================
       STATE
    ===================================================== */

    let scholars = [];

    let allowanceRecords = [];

    let filteredRecords = [];

    let selectedRecord = null;

    let selectedScholar = null;


    /* =====================================================
       HELPERS
    ===================================================== */

    function setText(
        element,
        value
    ) {

        if (!element) {
            return;
        }


        element.textContent =
            value ?? "—";

    }


    function escapeHTML(value) {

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


    function formatCurrency(
        amount
    ) {

        const value =
            Number(
                amount || 0
            );


        return value.toLocaleString(
            "en-PH",
            {
                style:
                    "currency",

                currency:
                    "PHP",

                minimumFractionDigits:
                    2
            }
        );

    }


    function formatDate(
        date
    ) {

        if (!date) {
            return "—";
        }


        const parsed =
            new Date(date);


        if (
            Number.isNaN(
                parsed.getTime()
            )
        ) {

            return String(date);

        }


        return parsed.toLocaleDateString(
            "en-US",
            {
                month:
                    "long",

                day:
                    "numeric",

                year:
                    "numeric"
            }
        );

    }


    function formatDateTime(
        date
    ) {

        if (!date) {
            return "—";
        }


        const parsed =
            new Date(date);


        if (
            Number.isNaN(
                parsed.getTime()
            )
        ) {

            return String(date);

        }


        return parsed.toLocaleString(
            "en-US",
            {
                month:
                    "long",

                day:
                    "numeric",

                year:
                    "numeric",

                hour:
                    "numeric",

                minute:
                    "2-digit"
            }
        );

    }


    function getScholarName(
        scholar
    ) {

        if (!scholar) {
            return "Unknown Scholar";
        }


        return [

            scholar.first_name,

            scholar.middle_name,

            scholar.last_name

        ]

            .filter(
                value =>
                    value &&
                    String(value).trim() !== ""
            )

            .join(" ");

    }


    function getInitials(
        name
    ) {

        return String(
            name || "?"
        )

            .trim()

            .split(/\s+/)

            .filter(Boolean)

            .slice(0, 2)

            .map(
                part =>
                    part
                        .charAt(0)
                        .toUpperCase()
            )

            .join("");

    }


    function getRecordScholarId(
        record
    ) {

        return String(

            record?.scholar_id ??

            record?.scholarId ??

            record?.scholar_code ??

            record?.scholarCode ??

            ""

        );

    }


    function getRecordDate(
        record
    ) {

        return (

            record?.date_given ??

            record?.date ??

            record?.given_date ??

            ""

        );

    }


    function getRecordStatus(
        record
    ) {

        return String(

            record?.status ||

            "Pending"

        );

    }


    function getRecordAmount(
        record
    ) {

        return Number(
            record?.amount || 0
        );

    }


    function getRecordFrequency(
        record
    ) {

        return (

            record?.frequency ||

            "Monthly"

        );

    }


    function getRecordRemarks(
        record
    ) {

        return (

            record?.remarks ||

            "No remarks recorded."

        );

    }


    /* =====================================================
       DYNAMIC SCHOLAR NAME

       get-allowance.php already returns:
       - scholar_name
       - first_name
       - middle_name
       - last_name
    ===================================================== */

    function getRecordScholarName(
        record
    ) {

        if (
            record?.scholar_name &&
            String(
                record.scholar_name
            ).trim() !== ""
        ) {

            return String(
                record.scholar_name
            ).trim();

        }


        const scholar =
            getScholarForRecord(
                record
            );


        if (scholar) {

            return getScholarName(
                scholar
            );

        }


        /*
         * Last fallback using the name
         * fields directly from the allowance API.
         */

        const name = [

            record?.first_name,

            record?.middle_name,

            record?.last_name

        ]

            .filter(
                value =>
                    value &&
                    String(value).trim() !== ""
            )

            .join(" ");


        return name || "Unknown Scholar";

    }


    /* =====================================================
       DYNAMIC SCHOLAR SCHOOL
    ===================================================== */

    function getRecordSchool(
        record
    ) {

        const scholar =
            getScholarForRecord(
                record
            );


        if (
            scholar?.school_name &&
            String(
                scholar.school_name
            ).trim() !== ""
        ) {

            return String(
                scholar.school_name
            ).trim();

        }


        if (
            record?.school_name &&
            String(
                record.school_name
            ).trim() !== ""
        ) {

            return String(
                record.school_name
            ).trim();

        }


        return "School not available";

    }


    /* =====================================================
       DYNAMIC SCHOLAR PHOTO
    ===================================================== */

    function getRecordPhoto(
        record
    ) {

        /*
         * get-allowance.php already returns:
         *
         * photo
         */

        if (
            record?.photo &&
            String(
                record.photo
            ).trim() !== ""
        ) {

            return String(
                record.photo
            ).trim();

        }


        /*
         * Fallback to scholar API.
         */

        const scholar =
            getScholarForRecord(
                record
            );


        if (
            scholar?.photo &&
            String(
                scholar.photo
            ).trim() !== ""
        ) {

            return String(
                scholar.photo
            ).trim();

        }


        return "";

    }


    /* =====================================================
       FETCH JSON
    ===================================================== */

    async function fetchJSON(
        url
    ) {

        const separator =
            url.includes("?")
                ? "&"
                : "?";


        const response =
            await fetch(

                `${url}${separator}_=${Date.now()}`,

                {
                    method:
                        "GET",

                    cache:
                        "no-store",

                    headers:
                        {
                            Accept:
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
            data.success === false
        ) {

            throw new Error(
                data.message ||
                "Request failed."
            );

        }


        return data;

    }


    /* =====================================================
       LOAD SCHOLARS
    ===================================================== */

    async function loadScholars() {

        try {

            const data =
                await fetchJSON(
                    API.scholars
                );


            if (
                Array.isArray(
                    data.scholars
                )
            ) {

                scholars =
                    data.scholars;

            }

            else {

                scholars = [];

            }


            console.log(
                "Admin scholars loaded:",
                scholars
            );

        }

        catch (error) {

            console.error(
                "Admin scholar loading error:",
                error
            );


            scholars = [];

        }

    }


    /* =====================================================
       LOAD ALLOWANCE RECORDS
    ===================================================== */

    async function loadAllowanceRecords() {

        try {

            const data =
                await fetchJSON(
                    API.allowance
                );


            console.log(
                "Admin allowance API:",
                data
            );


            if (
                Array.isArray(
                    data.records
                )
            ) {

                allowanceRecords =
                    data.records;

            }

            else if (
                Array.isArray(
                    data.allowances
                )
            ) {

                allowanceRecords =
                    data.allowances;

            }

            else if (
                Array.isArray(
                    data.data
                )
            ) {

                allowanceRecords =
                    data.data;

            }

            else {

                allowanceRecords = [];

            }


            /*
             * Sort newest allowance first.
             */

            allowanceRecords.sort(
                (
                    a,
                    b
                ) => {

                    const dateA =
                        new Date(
                            getRecordDate(a)
                        ).getTime() || 0;


                    const dateB =
                        new Date(
                            getRecordDate(b)
                        ).getTime() || 0;


                    return dateB - dateA;

                }
            );


            console.log(
                "Admin allowance records loaded:",
                allowanceRecords
            );


            applyFilters();

            updateStatistics();

        }

        catch (error) {

            console.error(
                "Admin allowance loading error:",
                error
            );


            allowanceRecords = [];

            filteredRecords = [];

            updateStatistics();

            renderEmpty(
                "Unable to load allowance records."
            );

        }

    }


    /* =====================================================
       LOAD DATABASE SUMMARY
    ===================================================== */

    async function loadAllowanceSummary() {

        try {

            const data =
                await fetchJSON(
                    API.summary
                );


            console.log(
                "Admin allowance summary API:",
                data
            );


            if (
                !data ||
                data.success !== true
            ) {

                throw new Error(
                    data?.message ||
                    "Unable to load allowance summary."
                );

            }


            const summary =
                data.summary || {};


            /*
             * Total Released
             */

            setText(
                totalReleased,
                formatCurrency(
                    summary.total_released || 0
                )
            );


            /*
             * Pending Allowances
             */

            setText(
                pendingAllowances,
                Number(
                    summary.pending_count || 0
                )
            );


            /*
             * Total Allowance Records
             */

            setText(
                totalAllowanceRecords,
                Number(
                    summary.record_count || 0
                )
            );


            /*
             * Scholars Covered
             */

            setText(
                scholarsCovered,
                Number(
                    summary.scholar_count || 0
                )
            );

        }

        catch (error) {

            console.error(
                "Admin allowance summary loading error:",
                error
            );


            /*
             * Keep the existing JavaScript
             * calculation as a fallback.
             */

            updateStatistics();

        }

    }


    /* =====================================================
       FIND SCHOLAR
    ===================================================== */

    function findScholar(
        scholarId
    ) {

        return scholars.find(
            scholar => {

                return (

                    String(
                        scholar.id
                    ) ===
                    String(
                        scholarId
                    )

                    ||

                    String(
                        scholar.scholar_id
                    ) ===
                    String(
                        scholarId
                    )

                );

            }
        );

    }


    /* =====================================================
       GET SCHOLAR FOR RECORD
    ===================================================== */

    function getScholarForRecord(
        record
    ) {

        return findScholar(
            getRecordScholarId(
                record
            )
        );

    }


    /* =====================================================
       STATUS CLASS
    ===================================================== */

    function getStatusClass(
        status
    ) {

        const normalized =
            String(
                status || ""
            )

                .toLowerCase()

                .trim();


        if (
            normalized ===
            "released"
        ) {

            return "allowance-status-released";

        }


        if (
            normalized ===
            "pending"
        ) {

            return "allowance-status-pending";

        }


        if (
            normalized ===
            "cancelled"
        ) {

            return "allowance-status-cancelled";

        }


        return "allowance-status-none";

    }


    /* =====================================================
       APPLY FILTERS
    ===================================================== */

    function applyFilters() {

        const keyword =
            String(
                searchInput?.value || ""
            )

                .toLowerCase()

                .trim();


        const status =
            String(
                statusFilter?.value || "all"
            )

                .toLowerCase()

                .trim();


        const frequency =
            String(
                frequencyFilter?.value || "all"
            )

                .toLowerCase()

                .trim();


        const selectedDate =
            String(
                dateFilter?.value || ""
            )

                .trim();


        filteredRecords =
            allowanceRecords.filter(
                record => {

                    const scholar =
                        getScholarForRecord(
                            record
                        );


                    /*
                     * Dynamic scholar name.
                     */

                    const scholarName =
                        getRecordScholarName(
                            record
                        );


                    const scholarId =
                        getRecordScholarId(
                            record
                        );


                    const recordFrequency =
                        getRecordFrequency(
                            record
                        )

                            .toLowerCase();


                    const recordStatus =
                        getRecordStatus(
                            record
                        )

                            .toLowerCase();


                    const recordDate =
                        String(
                            getRecordDate(
                                record
                            )
                        );


                    const recordRemarks =
                        getRecordRemarks(
                            record
                        )

                            .toLowerCase();


                    const searchMatch =

                        !keyword

                        ||

                        scholarName
                            .toLowerCase()
                            .includes(
                                keyword
                            )

                        ||

                        scholarId
                            .toLowerCase()
                            .includes(
                                keyword
                            )

                        ||

                        recordFrequency
                            .includes(
                                keyword
                            )

                        ||

                        recordRemarks
                            .includes(
                                keyword
                            );


                    const statusMatch =

                        status ===
                        "all"

                        ||

                        recordStatus ===
                        status;


                    const frequencyMatch =

                        frequency ===
                        "all"

                        ||

                        recordFrequency ===
                        frequency;


                    const dateMatch =

                        !selectedDate

                        ||

                        recordDate
                            .startsWith(
                                selectedDate
                            );


                    return (

                        searchMatch &&

                        statusMatch &&

                        frequencyMatch &&

                        dateMatch

                    );

                }
            );


        renderTable();

        updateRecordCount();

    }


    /* =====================================================
       RENDER TABLE
    ===================================================== */

    function renderTable() {

        if (!tableBody) {
            return;
        }


        if (
            !filteredRecords.length
        ) {

            tableBody.innerHTML = "";

            renderEmpty(
                "No allowance records found."
            );

            return;

        }


        if (emptyState) {

            emptyState.style.display =
                "none";

        }


        tableBody.innerHTML =

            filteredRecords

                .map(
                    (
                        record,
                        index
                    ) => {

                        const scholar =
                            getScholarForRecord(
                                record
                            );


                        /*
                         * Use scholar information
                         * directly from allowance API.
                         */

                        const scholarName =
                            getRecordScholarName(
                                record
                            );


                        const scholarId =
                            getRecordScholarId(
                                record
                            ) ||

                            scholar?.scholar_id ||

                            "—";


                        const status =
                            getRecordStatus(
                                record
                            );


                        const frequency =
                            getRecordFrequency(
                                record
                            );


                        const amount =
                            getRecordAmount(
                                record
                            );


                        const date =
                            getRecordDate(
                                record
                            );


                        const photo =
                            getRecordPhoto(
                                record
                            );


                        return `

                            <tr>

                                <!-- NAME -->

                                <td>

                                    <div
                                        class="allowance-scholar-cell"
                                    >

                                        <div
                                            class="allowance-table-avatar"
                                        >

                                            ${
                                                photo

                                                ?

                                                `<img
                                                    src="${escapeHTML(
                                                        photo
                                                    )}"
                                                    alt="${escapeHTML(
                                                        scholarName
                                                    )}"
                                                    onerror="
                                                        this.style.display='none';
                                                        this.parentElement.textContent='${escapeHTML(
                                                            getInitials(
                                                                scholarName
                                                            )
                                                        )}';
                                                    "
                                                >`

                                                :

                                                escapeHTML(
                                                    getInitials(
                                                        scholarName
                                                    )
                                                )
                                            }

                                        </div>


                                        <div
                                            class="allowance-scholar-info"
                                        >

                                            <strong>

                                                ${escapeHTML(
                                                    scholarName
                                                )}

                                            </strong>


                                            <span>

                                                ${escapeHTML(
                                                    getRecordSchool(
                                                        record
                                                    )
                                                )}

                                            </span>

                                        </div>

                                    </div>

                                </td>


                                <!-- FREQUENCY -->

                                <td>

                                    <span
                                        class="allowance-frequency-badge"
                                    >

                                        <i
                                            class="fa-solid fa-repeat"
                                        ></i>

                                        ${escapeHTML(
                                            frequency
                                        )}

                                    </span>

                                </td>


                                <!-- AMOUNT -->

                                <td>

                                    <strong
                                        class="allowance-amount"
                                    >

                                        ${formatCurrency(
                                            amount
                                        )}

                                    </strong>

                                </td>


                                <!-- DATE -->

                                <td>

                                    ${escapeHTML(
                                        formatDate(
                                            date
                                        )
                                    )}

                                </td>


                                <!-- STATUS -->

                                <td>

                                    <span
                                        class="
                                            allowance-status-badge
                                            ${getStatusClass(
                                                status
                                            )}
                                        "
                                    >

                                        ${escapeHTML(
                                            status
                                        )}

                                    </span>

                                </td>


                                <!-- VIEW -->

                                <td>

                                    <button
                                        type="button"
                                        class="allowance-view-btn"
                                        data-record-index="${index}"
                                        aria-label="View allowance record"
                                        title="View allowance"
                                    >

                                        <i
                                            class="fa-regular fa-eye"
                                        ></i>

                                    </button>

                                </td>


                                <!-- ACTION -->

                                <td>

                                    <button
                                        type="button"
                                        class="allowance-delete-btn"
                                        data-record-index="${index}"
                                        aria-label="Delete allowance record"
                                        title="Delete allowance"
                                    >

                                        <i
                                            class="fa-solid fa-trash"
                                        ></i>

                                    </button>

                                </td>

                            </tr>

                        `;

                    }
                )

                .join("");


        /* =================================================
           VIEW BUTTON EVENTS
        ================================================= */

        tableBody
            .querySelectorAll(
                ".allowance-view-btn"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            const index =
                                Number(
                                    button.dataset.recordIndex
                                );


                            const record =
                                filteredRecords[
                                    index
                                ];


                            openAllowanceModal(
                                record
                            );

                        }
                    );

                }
            );


        /* =================================================
           DELETE BUTTON EVENTS
        ================================================= */

        tableBody
            .querySelectorAll(
                ".allowance-delete-btn"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            const index =
                                Number(
                                    button.dataset.recordIndex
                                );


                            const record =
                                filteredRecords[
                                    index
                                ];


                            deleteAllowanceRecord(
                                record
                            );

                        }
                    );

                }
            );

    }


    /* =====================================================
       EMPTY STATE
    ===================================================== */

    function renderEmpty(
        message
    ) {

        if (!emptyState) {
            return;
        }


        emptyState.style.display =
            "flex";


        const heading =
            emptyState.querySelector(
                "h3"
            );


        const paragraph =
            emptyState.querySelector(
                "p"
            );


        if (heading) {

            heading.textContent =
                message;

        }


        if (paragraph) {

            paragraph.textContent =
                "No allowance records match the current filters.";

        }

    }


    /* =====================================================
       RECORD COUNT
    ===================================================== */

    function updateRecordCount() {

        if (!recordCount) {
            return;
        }


        const count =
            filteredRecords.length;


        recordCount.textContent =

            `${count} Allowance Record${

                count === 1
                    ? ""
                    : "s"

            }`;

    }


    /* =====================================================
       STATISTICS

       Existing fallback calculation.
       Database summary is preferred through
       loadAllowanceSummary().
    ===================================================== */

    function updateStatistics() {

        /*
         * Total released amount.
         */

        const releasedAmount =
            allowanceRecords

                .filter(
                    record =>

                        getRecordStatus(
                            record
                        )

                            .toLowerCase() ===
                        "released"
                )

                .reduce(
                    (
                        total,
                        record
                    ) =>

                        total +
                        getRecordAmount(
                            record
                        ),

                    0
                );


        /*
         * Pending records.
         */

        const pendingCount =
            allowanceRecords

                .filter(
                    record =>

                        getRecordStatus(
                            record
                        )

                            .toLowerCase() ===
                        "pending"
                )

                .length;


        /*
         * Unique scholars.
         */

        const scholarIds =
            new Set();


        allowanceRecords.forEach(
            record => {

                const id =
                    getRecordScholarId(
                        record
                    );


                if (id) {

                    scholarIds.add(
                        id
                    );

                }

            }
        );


        setText(
            totalReleased,
            formatCurrency(
                releasedAmount
            )
        );


        setText(
            pendingAllowances,
            pendingCount
        );


        setText(
            totalAllowanceRecords,
            allowanceRecords.length
        );


        setText(
            scholarsCovered,
            scholarIds.size
        );

    }


    /* =====================================================
       OPEN ALLOWANCE MODAL
    ===================================================== */

    function openAllowanceModal(
        record
    ) {

        if (!record) {

            return;

        }


        selectedRecord =
            record;


        selectedScholar =
            getScholarForRecord(
                record
            );


        /*
         * Dynamic scholar name.
         */

        const scholarName =
            getRecordScholarName(
                record
            );


        const scholarId =
            getRecordScholarId(
                record
            ) ||

            selectedScholar?.scholar_id ||

            "—";


        /*
         * Dynamic school.
         */

        const school =
            getRecordSchool(
                record
            );


        const status =
            getRecordStatus(
                record
            );


        const frequency =
            getRecordFrequency(
                record
            );


        const amount =
            getRecordAmount(
                record
            );


        const date =
            getRecordDate(
                record
            );


        const recorded =
            record?.created_at ||

            record?.recorded_at ||

            record?.date_created ||

            "";


        /*
         * Dynamic scholar photo.
         */

        const photo =
            getRecordPhoto(
                record
            );


        if (modalScholarAvatar) {

            if (photo) {

                modalScholarAvatar.innerHTML = `

                    <img
                        src="${escapeHTML(
                            photo
                        )}"
                        alt="${escapeHTML(
                            scholarName
                        )}"
                        onerror="
                            this.style.display='none';
                            this.parentElement.textContent='${escapeHTML(
                                getInitials(
                                    scholarName
                                )
                            )}';
                        "
                    >

                `;

            }

            else {

                modalScholarAvatar.textContent =
                    getInitials(
                        scholarName
                    );

            }

        }


        setText(
            modalScholarName,
            scholarName
        );


        setText(
            modalScholarId,
            scholarId
        );


        setText(
            modalScholarSchool,
            school
        );


        setText(
            modalAllowanceAmount,
            formatCurrency(
                amount
            )
        );


        setText(
            modalAllowanceFrequency,
            frequency
        );


        setText(
            modalAllowanceDate,
            formatDate(
                date
            )
        );


        setText(
            modalAllowanceRecorded,
            recorded
                ? formatDateTime(
                    recorded
                )
                : "—"
        );


        setText(
            modalAllowanceRemarks,
            getRecordRemarks(
                record
            )
        );


        /*
         * Status badge.
         */

        if (modalAllowanceStatus) {

            modalAllowanceStatus.textContent =
                status;


            modalAllowanceStatus.className =

                "allowance-status " +

                getStatusClass(
                    status
                );

        }


        /*
         * Open modal.
         */

        if (!allowanceModal) {
            return;
        }


        allowanceModal.classList.add(
            "active"
        );


        allowanceModal.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.classList.add(
            "allowance-modal-open"
        );

    }


   /* =====================================================
   DELETE ALLOWANCE RECORD
===================================================== */

async function deleteAllowanceRecord(
    record
) {

    if (!record) {
        return;
    }


    const recordId =
        Number(
            record.id
        );


    if (!recordId) {

        showAllowanceToast(
            "Unable to delete this allowance record.",
            "error"
        );

        return;

    }


    /*
     * Show custom confirmation modal.
     */

    showDeleteConfirmation(
        record
    );

}


/* =====================================================
   CUSTOM DELETE CONFIRMATION
===================================================== */

function showDeleteConfirmation(
    record
) {

    /*
     * Remove existing confirmation modal
     * if one already exists.
     */

    const existingModal =
        document.getElementById(
            "allowanceDeleteConfirm"
        );


    if (existingModal) {

        existingModal.remove();

    }


    const scholarName =
        getRecordScholarName(
            record
        );


    const amount =
        formatCurrency(
            getRecordAmount(
                record
            )
        );


    const date =
        formatDate(
            getRecordDate(
                record
            )
        );


    /*
     * Create modal dynamically.
     */

    const modal =
        document.createElement(
            "div"
        );


    modal.id =
        "allowanceDeleteConfirm";


    modal.className =
        "allowance-confirm-overlay";


    modal.innerHTML = `

        <div
            class="allowance-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="allowanceConfirmTitle"
        >

            <!-- ICON -->

            <div
                class="allowance-confirm-icon"
            >

                <i
                    class="fa-solid fa-trash-can"
                ></i>

            </div>


            <!-- CONTENT -->

            <div
                class="allowance-confirm-content"
            >

                <span
                    class="allowance-confirm-label"
                >
                    DELETE ALLOWANCE
                </span>


                <h3
                    id="allowanceConfirmTitle"
                >
                    Delete allowance record?
                </h3>


                <p>
                    You are about to permanently delete
                    the allowance record for
                    <strong>
                        ${escapeHTML(
                            scholarName
                        )}
                    </strong>.
                </p>


                <!-- DETAILS -->

                <div
                    class="allowance-confirm-details"
                >

                    <div>

                        <span>
                            Amount
                        </span>

                        <strong>
                            ${escapeHTML(
                                amount
                            )}
                        </strong>

                    </div>


                    <div>

                        <span>
                            Date Given
                        </span>

                        <strong>
                            ${escapeHTML(
                                date
                            )}
                        </strong>

                    </div>

                </div>


                <div
                    class="allowance-confirm-warning"
                >

                    <i
                        class="fa-solid fa-circle-exclamation"
                    ></i>

                    <span>
                        This action cannot be undone.
                    </span>

                </div>

            </div>


            <!-- ACTIONS -->

            <div
                class="allowance-confirm-actions"
            >

                <button
                    type="button"
                    class="allowance-confirm-cancel"
                    id="cancelAllowanceDelete"
                >
                    Cancel
                </button>


                <button
                    type="button"
                    class="allowance-confirm-delete"
                    id="confirmAllowanceDelete"
                >

                    <i
                        class="fa-solid fa-trash-can"
                    ></i>

                    Delete Record

                </button>

            </div>

        </div>

    `;


    document.body.appendChild(
        modal
    );


    /*
     * Prevent page scrolling.
     */

    document.body.classList.add(
        "allowance-confirm-open"
    );


    /*
     * Cancel button.
     */

    const cancelButton =
        document.getElementById(
            "cancelAllowanceDelete"
        );


    cancelButton?.addEventListener(
        "click",
        closeDeleteConfirmation
    );


    /*
     * Confirm delete button.
     */

    const confirmButton =
        document.getElementById(
            "confirmAllowanceDelete"
        );


    confirmButton?.addEventListener(
        "click",
        async () => {

            await executeAllowanceDelete(
                record,
                confirmButton
            );

        }
    );


    /*
     * Click outside modal.
     */

    modal.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                modal
            ) {

                closeDeleteConfirmation();

            }

        }
    );


    /*
     * Escape key.
     */

    document.addEventListener(
        "keydown",
        handleDeleteEscape
    );


    /*
     * Small delay allows CSS animation.
     */

    requestAnimationFrame(
        () => {

            modal.classList.add(
                "active"
            );

        }
    );

}


/* =====================================================
   CLOSE DELETE CONFIRMATION
===================================================== */

function closeDeleteConfirmation() {

    const modal =
        document.getElementById(
            "allowanceDeleteConfirm"
        );


    if (!modal) {
        return;
    }


    modal.classList.remove(
        "active"
    );


    setTimeout(
        () => {

            modal.remove();

        },
        200
    );


    document.body.classList.remove(
        "allowance-confirm-open"
    );


    document.removeEventListener(
        "keydown",
        handleDeleteEscape
    );

}


/* =====================================================
   ESCAPE DELETE MODAL
===================================================== */

function handleDeleteEscape(
    event
) {

    if (
        event.key ===
        "Escape"
    ) {

        closeDeleteConfirmation();

    }

}


/* =====================================================
   EXECUTE DATABASE DELETE
===================================================== */

async function executeAllowanceDelete(
    record,
    confirmButton
) {

    const recordId =
        Number(
            record?.id
        );


    if (!recordId) {

        showAllowanceToast(
            "Invalid allowance record.",
            "error"
        );

        closeDeleteConfirmation();

        return;

    }


    /*
     * Disable button while deleting.
     */

    if (confirmButton) {

        confirmButton.disabled =
            true;


        confirmButton.innerHTML = `

            <i
                class="fa-solid fa-spinner fa-spin"
            ></i>

            Deleting...

        `;

    }


    try {

        const formData =
            new FormData();


        formData.append(
            "id",
            recordId
        );


        const response =
            await fetch(
                API.deleteAllowance,
                {
                    method:
                        "POST",

                    body:
                        formData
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
                "Unable to delete allowance record."
            );

        }


        /*
         * Remove record from local state.
         */

        allowanceRecords =
            allowanceRecords.filter(
                item =>
                    Number(
                        item.id
                    ) !==
                    recordId
            );


        /*
         * Close confirmation modal.
         */

        closeDeleteConfirmation();


        /*
         * Refresh table.
         */

        applyFilters();


        /*
         * Refresh statistics.
         */

        updateStatistics();


        /*
         * Get updated database summary.
         */

        await loadAllowanceSummary();


        /*
         * Success notification.
         */

        showAllowanceToast(
            "Allowance record deleted successfully.",
            "success"
        );


    }

    catch (error) {

        console.error(
            "Delete allowance error:",
            error
        );


        if (confirmButton) {

            confirmButton.disabled =
                false;


            confirmButton.innerHTML = `

                <i
                    class="fa-solid fa-trash-can"
                ></i>

                Delete Record

            `;

        }


        showAllowanceToast(
            error.message ||
            "Unable to delete allowance record.",
            "error"
        );

    }

}


/* =====================================================
   ALLOWANCE TOAST
===================================================== */

function showAllowanceToast(
    message,
    type = "success"
) {

    const existingToast =
        document.getElementById(
            "allowanceToast"
        );


    if (existingToast) {

        existingToast.remove();

    }


    const toast =
        document.createElement(
            "div"
        );


    toast.id =
        "allowanceToast";


    toast.className =
        `allowance-toast allowance-toast-${type}`;


    toast.innerHTML = `

        <div
            class="allowance-toast-icon"
        >

            <i
                class="fa-solid ${
                    type === "success"
                        ? "fa-check"
                        : "fa-circle-exclamation"
                }"
            ></i>

        </div>


        <div
            class="allowance-toast-content"
        >

            <strong>
                ${
                    type === "success"
                        ? "Success"
                        : "Error"
                }
            </strong>

            <span>
                ${escapeHTML(
                    message
                )}
            </span>

        </div>


        <button
            type="button"
            class="allowance-toast-close"
            aria-label="Close notification"
        >

            <i
                class="fa-solid fa-xmark"
            ></i>

        </button>

    `;


    document.body.appendChild(
        toast
    );


    requestAnimationFrame(
        () => {

            toast.classList.add(
                "active"
            );

        }
    );


    const closeButton =
        toast.querySelector(
            ".allowance-toast-close"
        );


    closeButton?.addEventListener(
        "click",
        () => {

            removeAllowanceToast(
                toast
            );

        }
    );


    setTimeout(
        () => {

            removeAllowanceToast(
                toast
            );

        },
        3500
    );

}


/* =====================================================
   REMOVE TOAST
===================================================== */

function removeAllowanceToast(
    toast
) {

    if (!toast) {
        return;
    }


    toast.classList.remove(
        "active"
    );


    setTimeout(
        () => {

            toast.remove();

        },
        200
    );

}

    /* =====================================================
       CLOSE MODAL
    ===================================================== */

    function closeModal() {

        if (!allowanceModal) {
            return;
        }


        allowanceModal.classList.remove(
            "active"
        );


        allowanceModal.setAttribute(
            "aria-hidden",
            "true"
        );


        selectedRecord =
            null;


        selectedScholar =
            null;


        document.body.classList.remove(
            "allowance-modal-open"
        );

    }


    /* =====================================================
       FILTER EVENTS
    ===================================================== */

    searchInput?.addEventListener(
        "input",
        applyFilters
    );


    statusFilter?.addEventListener(
        "change",
        applyFilters
    );


    frequencyFilter?.addEventListener(
        "change",
        applyFilters
    );


    dateFilter?.addEventListener(
        "change",
        applyFilters
    );


    resetBtn?.addEventListener(
        "click",
        () => {

            if (searchInput) {

                searchInput.value =
                    "";

            }


            if (statusFilter) {

                statusFilter.value =
                    "all";

            }


            if (frequencyFilter) {

                frequencyFilter.value =
                    "all";

            }


            if (dateFilter) {

                dateFilter.value =
                    "";

            }


            applyFilters();

        }
    );


    /* =====================================================
       MODAL EVENTS
    ===================================================== */

    closeAllowanceModal?.addEventListener(
        "click",
        closeModal
    );


    closeAllowanceModalBottom?.addEventListener(
        "click",
        closeModal
    );


    allowanceModalOverlay?.addEventListener(
        "click",
        closeModal
    );


    allowanceModal?.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                allowanceModal
            ) {

                closeModal();

            }

        }
    );


    /* =====================================================
       ESC KEY
    ===================================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key ===
                "Escape"
            ) {

                if (
                    allowanceModal?.classList.contains(
                        "active"
                    )
                ) {

                    closeModal();

                }

            }

        }
    );


    /* =====================================================
       EXPORT
    ===================================================== */

    function exportAllowanceRecords() {

        if (
            !filteredRecords.length
        ) {

            alert(
                "There are no allowance records to export."
            );

            return;

        }


        const rows = [

            [

                "#",

                "Scholar",

                "Scholar ID",

                "Frequency",

                "Amount",

                "Date Given",

                "Status",

                "Remarks"

            ]

        ];


        filteredRecords.forEach(
            (
                record,
                index
            ) => {

                rows.push([

                    index + 1,

                    getRecordScholarName(
                        record
                    ),

                    getRecordScholarId(
                        record
                    ),

                    getRecordFrequency(
                        record
                    ),

                    getRecordAmount(
                        record
                    ),

                    getRecordDate(
                        record
                    ),

                    getRecordStatus(
                        record
                    ),

                    getRecordRemarks(
                        record
                    )

                ]);

            }
        );


        const csv =

            rows

                .map(
                    row =>

                        row

                            .map(
                                value =>

                                    `"${String(
                                        value
                                    )
                                    .replace(
                                        /"/g,
                                        '""'
                                    )}"`
                            )

                            .join(",")

                )

                .join("\n");


        const blob =
            new Blob(
                [csv],
                {
                    type:
                        "text/csv;charset=utf-8;"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        const link =
            document.createElement(
                "a"
            );


        link.href =
            url;


        link.download =
            "admin-allowance-records.csv";


        document.body.appendChild(
            link
        );


        link.click();


        link.remove();


        URL.revokeObjectURL(
            url
        );

    }


    /* =====================================================
       OPTIONAL EXPORT BUTTON
       Works if the HTML contains:
       id="exportAllowanceBtn"
    ===================================================== */

    document
        .getElementById(
            "exportAllowanceBtn"
        )
        ?.addEventListener(
            "click",
            exportAllowanceRecords
        );


    /* =====================================================
       AUTOMATIC DATABASE REFRESH

       Staff may add an allowance while Admin page
       is already open. Refresh every 30 seconds.
    ===================================================== */

    let refreshTimer = null;


    async function refreshAllowanceData() {

        try {

            /*
             * Reload scholars because a new scholar
             * may have been added.
             */

            await loadScholars();


            /*
             * Reload allowance records.
             */

            await loadAllowanceRecords();


            /*
             * Reload database summary.
             */

            await loadAllowanceSummary();


            /*
             * Keep current search/filter values.
             */

            applyFilters();


            console.log(
                "Admin allowance data refreshed."
            );

        }

        catch (error) {

            console.error(
                "Admin allowance refresh error:",
                error
            );

        }

    }


    /* =====================================================
       REFRESH EVERY 30 SECONDS
    ===================================================== */

    refreshTimer =
        setInterval(
            () => {

                if (
                    document.visibilityState ===
                    "visible"
                ) {

                    refreshAllowanceData();

                }

            },
            30000
        );


    /* =====================================================
       REFRESH WHEN RETURNING TO PAGE
    ===================================================== */

    document.addEventListener(
        "visibilitychange",
        () => {

            if (
                document.visibilityState ===
                "visible"
            ) {

                refreshAllowanceData();

            }

        }
    );


    /* =====================================================
       INITIALIZE
    ===================================================== */

    async function initialize() {

        console.log(
            "======================================"
        );


        console.log(
            "JPIC.IDC ADMIN ALLOWANCE MONITORING"
        );


        console.log(
            "DATABASE INITIALIZATION"
        );


        console.log(
            "======================================"
        );


        /*
         * 1. Load scholars.
         */

        await loadScholars();


        /*
         * 2. Load allowance records.
         */

        await loadAllowanceRecords();


        /*
         * 3. Apply initial filters.
         */

        applyFilters();


        /*
         * 4. Load statistics directly
         *    from MySQL summary endpoint.
         */

        await loadAllowanceSummary();


        console.log(
            "Admin allowance monitoring initialized."
        );

    }


    initialize();

});