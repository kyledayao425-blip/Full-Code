/* =========================================================
   JPIC.IDC
   STAFF ALLOWANCE MONITORING
   DATABASE CONNECTED JAVASCRIPT

   Maintained Features:
   - Scholar loading
   - Allowance table
   - Search
   - Frequency filter
   - Status filter
   - Summary cards
   - Scholar profile modal
   - Allowance history modal
   - Export
   - Next allowance calculation

   Added:
   - + Allowance modal
   - Save allowance to MySQL
   - Refresh allowance records after saving
   - Refresh summary after saving
   - Automatically show newly saved record in history
   - View individual allowance record
   - View previous/older allowance records

   Monthly Allowance Revision:
   - Frequency is automatically Monthly
   - Amount is automatically ₱500
   - Allowance date can be selected manually
   - Current/past months cannot be selected
   - Months already recorded are locked
   - Selected date is saved to MySQL
   - Next allowance automatically moves to the next available month
   - Prevents selecting an already recorded month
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

        save:
            "../php/save-allowance.php"

    };


    /* =====================================================
       ELEMENTS
    ===================================================== */

    const tableBody =
        document.getElementById("allowanceTableBody");

    const emptyState =
        document.getElementById("emptyState");

    const recordSummary =
        document.getElementById("recordSummary");

    const recordsFooterText =
        document.getElementById("recordsFooterText");


    /* =====================================================
       SUMMARY
    ===================================================== */

    const totalReleased =
        document.getElementById("totalReleased");

    const pendingCount =
        document.getElementById("pendingCount");

    const recordCount =
        document.getElementById("recordCount");

    const scholarCount =
        document.getElementById("scholarCount");


    /* =====================================================
       FILTERS
    ===================================================== */

    const searchInput =
        document.getElementById("allowanceSearch");

    const frequencyFilter =
        document.getElementById("frequencyFilter");

    const statusFilter =
        document.getElementById("statusFilter");

    const exportBtn =
        document.getElementById("exportBtn");


    /* =====================================================
       PROFILE MODAL
    ===================================================== */

    const profileModal =
        document.getElementById("allowanceProfileModal");

    const closeProfileModalBtn =
        document.getElementById("closeProfileModal");

    const profileScholarAvatar =
        document.getElementById("profileScholarAvatar");

    const profileScholarName =
        document.getElementById("profileScholarName");

    const profileScholarId =
        document.getElementById("profileScholarId");

    const profileScholarSchool =
        document.getElementById("profileScholarSchool");

    const profileAllowance =
        document.getElementById("profileAllowance");

    const profileFrequency =
        document.getElementById("profileFrequency");

    const profileLastGiven =
        document.getElementById("profileLastGiven");

    const profileNextAllowance =
        document.getElementById("profileNextAllowance");

    const profileStatus =
        document.getElementById("profileStatus");

    const profileRemarks =
        document.getElementById("profileRemarks");

    const viewAllowanceRecordBtn =
        document.getElementById(
            "viewAllowanceRecordBtn"
        );

    const addAllowanceFromProfileBtn =
        document.getElementById(
            "addAllowanceFromProfileBtn"
        );

    /*
     * Allowance Months button.
     *
     * This matches your existing HTML:
     *
     * <button
     *     type="button"
     *     class="modal-secondary-btn"
     *     id="viewAllowanceMonthsBtn">
     *
     *     <i class="fa-solid fa-calendar-days"></i>
     *
     *     Allowance Months
     *
     * </button>
     */

    const viewAllowanceMonthsBtn =
        document.getElementById(
            "viewAllowanceMonthsBtn"
        );


    /* =====================================================
       HISTORY MODAL
    ===================================================== */

    const historyModal =
        document.getElementById(
            "allowanceHistoryModal"
        );

    const closeHistoryBtn =
        document.getElementById(
            "closeAllowanceHistoryModal"
        );

    const closeHistoryFooterBtn =
        document.getElementById(
            "closeHistoryFooterBtn"
        );

    const historyScholarName =
        document.getElementById(
            "historyScholarName"
        );

    const historyScholarId =
        document.getElementById(
            "historyScholarId"
        );

    const historyCurrentStatus =
        document.getElementById(
            "historyCurrentStatus"
        );

    const allowanceHistoryList =
        document.getElementById(
            "allowanceHistoryList"
        );


    /* =====================================================
       ALLOWANCE ENTRY MODAL
    ===================================================== */

    const entryModal =
        document.getElementById(
            "allowanceEntryModal"
        );

    const closeAllowanceEntryModalBtn =
        document.getElementById(
            "closeAllowanceEntryModal"
        );

    const cancelAllowanceEntryBtn =
        document.getElementById(
            "cancelAllowanceEntryBtn"
        );

    const allowanceEntryForm =
        document.getElementById(
            "allowanceEntryForm"
        );

    const saveAllowanceBtn =
        document.getElementById(
            "saveAllowanceBtn"
        );


    const entryScholarName =
        document.getElementById(
            "entryScholarName"
        );

    const entryScholarId =
        document.getElementById(
            "entryScholarId"
        );

    const entryScholar =
        document.getElementById(
            "entryScholar"
        );

    const entryFrequency =
        document.getElementById(
            "entryFrequency"
        );

    const entryAmount =
        document.getElementById(
            "entryAmount"
        );

    const entryDateGiven =
        document.getElementById(
            "entryDateGiven"
        );

    const entryStatus =
        document.getElementById(
            "entryStatus"
        );

    const entryRemarks =
        document.getElementById(
            "entryRemarks"
        );


    /* =====================================================
       TOAST
    ===================================================== */

    const toast =
        document.getElementById(
            "allowanceToast"
        );

    const toastTitle =
        document.getElementById(
            "toastTitle"
        );

    const toastMessage =
        document.getElementById(
            "toastMessage"
        );


    /* =====================================================
       STATE
    ===================================================== */

    let scholars = [];

    let allowanceRecords = [];

    let filteredScholars = [];

    let selectedScholar = null;

    let isSavingAllowance = false;


    /*
     * Stores the exact records currently displayed
     * inside the history modal.
     */

    let historyRecordMap = new Map();


    /*
     * Currently selected individual allowance record.
     */

    let selectedAllowanceRecord = null;


    /*
     * Allowance month calendar state.
     */

    let allowanceCalendarModal = null;


    /* =====================================================
       MONTHLY ALLOWANCE SETTINGS
    ===================================================== */

    const MONTHLY_ALLOWANCE_FREQUENCY =
        "Monthly";


    const MONTHLY_ALLOWANCE_AMOUNT =
        500;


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


    function setValue(
        element,
        value
    ) {

        if (!element) {
            return;
        }

        element.value =
            value ?? "";

    }


    function escapeHTML(value) {

        return String(value ?? "")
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


    function formatCurrency(amount) {

        const value =
            Number(amount || 0);

        return value.toLocaleString(
            "en-PH",
            {
                style: "currency",
                currency: "PHP",
                minimumFractionDigits: 2
            }
        );

    }


    function formatDate(date) {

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

            return date;

        }


        return parsed.toLocaleDateString(
            "en-US",
            {
                month: "long",
                day: "numeric",
                year: "numeric"
            }
        );

    }


    function getTodayDate() {

        const today =
            new Date();


        const year =
            today.getFullYear();


        const month =
            String(
                today.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const day =
            String(
                today.getDate()
            ).padStart(
                2,
                "0"
            );


        return `${year}-${month}-${day}`;

    }


    /*
     * Converts a date into:
     *
     * YYYY-MM
     */

    function getMonthKey(date) {

        if (!date) {
            return "";
        }


        const parsed =
            new Date(date);


        if (
            Number.isNaN(
                parsed.getTime()
            )
        ) {

            return "";

        }


        const year =
            parsed.getFullYear();


        const month =
            String(
                parsed.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        return `${year}-${month}`;

    }


    /*
     * Creates a date using local time.
     */

    function createLocalDate(
        year,
        month,
        day
    ) {

        return new Date(
            year,
            month,
            day
        );

    }


    /*
     * Converts Date object to:
     *
     * YYYY-MM-DD
     */

    function formatDateInput(
        date
    ) {

        if (!(date instanceof Date)) {
            return "";
        }


        const year =
            date.getFullYear();


        const month =
            String(
                date.getMonth() + 1
            ).padStart(
                2,
                "0"
            );


        const day =
            String(
                date.getDate()
            ).padStart(
                2,
                "0"
            );


        return `${year}-${month}-${day}`;

    }


    /*
     * Returns first day of current month.
     */

    function getCurrentMonthDate() {

        const today =
            new Date();


        return createLocalDate(
            today.getFullYear(),
            today.getMonth(),
            1
        );

    }


    /*
     * Returns next month.
     */

    function getNextMonthDate(
        date
    ) {

        const source =
            date instanceof Date
                ? date
                : new Date();


        return createLocalDate(
            source.getFullYear(),
            source.getMonth() + 1,
            1
        );

    }


    /*
     * Determines first available allowance date.
     */

    function calculateNextAllowanceDate(
        scholar
    ) {

        const records =
            getScholarRecords(
                scholar
            );


        if (!records.length) {

            return getCurrentMonthDate();

        }


        let latestDate =
            null;


        records.forEach(
            record => {

                const date =
                    new Date(
                        getRecordDate(
                            record
                        )
                    );


                if (
                    Number.isNaN(
                        date.getTime()
                    )
                ) {

                    return;

                }


                if (
                    !latestDate ||

                    date.getTime() >
                    latestDate.getTime()
                ) {

                    latestDate =
                        date;

                }

            }
        );


        if (!latestDate) {

            return getCurrentMonthDate();

        }


        return getNextMonthDate(
            latestDate
        );

    }


    /*
     * Determines whether current month is locked.
     */

    function isCurrentMonthLocked(
        scholar
    ) {

        const currentMonth =
            getMonthKey(
                new Date()
            );


        const records =
            getScholarRecords(
                scholar
            );


        return records.some(
            record => {

                const recordMonth =
                    getMonthKey(
                        getRecordDate(
                            record
                        )
                    );


                return (
                    recordMonth ===
                    currentMonth
                );

            }
        );

    }


    /*
     * Checks whether a specific month has
     * already been recorded.
     */

    function isMonthLocked(
        scholar,
        monthDate
    ) {

        const targetMonth =
            getMonthKey(
                monthDate
            );


        if (!targetMonth) {
            return false;
        }


        const records =
            getScholarRecords(
                scholar
            );


        return records.some(
            record => {

                return (
                    getMonthKey(
                        getRecordDate(
                            record
                        )
                    ) ===
                    targetMonth
                );

            }
        );

    }


    /*
     * Validates allowance date.
     */

    function validateAllowanceDate(
        scholar,
        dateValue
    ) {

        if (!scholar) {

            return {
                valid: false,
                message:
                    "No scholar selected."
            };

        }


        if (!dateValue) {

            return {
                valid: false,
                message:
                    "Please select an allowance date."
            };

        }


        const parts =
            String(
                dateValue
            ).split("-");


        if (parts.length !== 3) {

            return {
                valid: false,
                message:
                    "Invalid allowance date."
            };

        }


        const year =
            Number(parts[0]);


        const month =
            Number(parts[1]) - 1;


        const day =
            Number(parts[2]);


        const selectedDate =
            createLocalDate(
                year,
                month,
                day
            );


        if (
            Number.isNaN(
                selectedDate.getTime()
            )
        ) {

            return {
                valid: false,
                message:
                    "Invalid allowance date."
            };

        }


        const currentMonth =
            getCurrentMonthDate();


        const selectedMonth =
            createLocalDate(
                selectedDate.getFullYear(),
                selectedDate.getMonth(),
                1
            );


        /*
         * Previous months cannot be selected.
         */

        if (
            selectedMonth.getTime() <
            currentMonth.getTime()
        ) {

            return {
                valid: false,
                message:
                    "This month has already passed. You cannot provide an allowance for an outdated month."
            };

        }


        /*
         * Duplicate month protection.
         */

        if (
            isMonthLocked(
                scholar,
                selectedMonth
            )
        ) {

            return {
                valid: false,
                message:
                    `${formatDate(selectedMonth)} is already recorded for this scholar.`
            };

        }


        return {
            valid: true,
            date: selectedDate
        };

    }


    function getScholarName(scholar) {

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


    function getInitials(name) {

        return String(name)

            .split(" ")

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


    function getRecordScholarId(record) {

        return String(

            record?.scholar_id ??

            record?.scholarId ??

            record?.scholar_code ??

            record?.scholarCode ??

            ""

        );

    }


    function getRecordDate(record) {

        return (

            record?.date_given ??

            record?.date ??

            record?.given_date ??

            record?.created_at ??

            ""

        );

    }


    function getRecordStatus(record) {

        return (

            record?.status ||

            "Pending"

        );

    }


    function getRecordAmount(record) {

        return Number(
            record?.amount || 0
        );

    }


    function getHistoryRecordKey(
        record,
        index = 0
    ) {

        if (
            record &&
            record.id !== undefined &&
            record.id !== null
        ) {

            return String(
                record.id
            );

        }


        return [

            getRecordScholarId(record),

            getRecordDate(record),

            getRecordAmount(record),

            record?.frequency || "",

            index

        ].join("|");

    }


    /* =====================================================
       TOAST
    ===================================================== */

    function showToast(
        title,
        message
    ) {

        if (!toast) {
            return;
        }


        setText(
            toastTitle,
            title
        );


        setText(
            toastMessage,
            message
        );


        toast.classList.add(
            "show"
        );


        setTimeout(
            () => {

                toast.classList.remove(
                    "show"
                );

            },
            3000
        );

    }


    /* =====================================================
       FETCH JSON
    ===================================================== */

    async function fetchJSON(url) {

        const response =
            await fetch(

                `${url}${url.includes("?") ? "&" : "?"}_=${Date.now()}`,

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
                !Array.isArray(
                    data.scholars
                )
            ) {

                throw new Error(
                    "Invalid scholar response."
                );

            }


            scholars =
                data.scholars;


            console.log(
                "Scholars loaded:",
                scholars
            );


            if (scholarCount) {

                scholarCount.textContent =
                    scholars.length;

            }


            filteredScholars =
                [...scholars];


            renderTable();

        }

        catch (error) {

            console.error(
                "Scholar loading error:",
                error
            );


            scholars = [];

            filteredScholars = [];


            renderEmptyState(
                "Unable to load scholars."
            );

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
                "Allowance API:",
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


            console.log(
                "Allowance records loaded:",
                allowanceRecords
            );


            renderTable();

        }

        catch (error) {

            console.error(
                "Allowance loading error:",
                error
            );


            allowanceRecords = [];

            renderTable();

        }

    }


    /* =====================================================
       LOAD SUMMARY
    ===================================================== */

    async function loadSummary() {

        try {

            const data =
                await fetchJSON(
                    API.summary
                );


            console.log(
                "Allowance summary:",
                data
            );


            const summary =
                data.summary || {};


            setText(
                totalReleased,
                formatCurrency(
                    summary.total_released || 0
                )
            );


            setText(
                pendingCount,
                summary.pending_count || 0
            );


            setText(
                recordCount,
                summary.record_count || 0
            );


            setText(
                scholarCount,
                scholars.length
            );

        }

        catch (error) {

            console.error(
                "Summary loading error:",
                error
            );


            setText(
                totalReleased,
                formatCurrency(0)
            );


            setText(
                pendingCount,
                "0"
            );


            setText(
                recordCount,
                allowanceRecords.length
            );


            setText(
                scholarCount,
                scholars.length
            );

        }

    }


    /* =====================================================
       FIND SCHOLAR
    ===================================================== */

    function findScholar(scholarId) {

        return scholars.find(

            scholar =>

                String(
                    scholar.id
                ) === String(
                    scholarId
                )

                ||

                String(
                    scholar.scholar_id
                ) === String(
                    scholarId
                )

        );

    }


    /* =====================================================
       GET SCHOLAR RECORDS
    ===================================================== */

    function getScholarRecords(
        scholar
    ) {

        if (!scholar) {
            return [];
        }


        return allowanceRecords

            .filter(
                record => {

                    const recordId =
                        getRecordScholarId(
                            record
                        );


                    return (

                        recordId ===
                        String(
                            scholar.scholar_id
                        )

                        ||

                        recordId ===
                        String(
                            scholar.id
                        )

                    );

                }
            )

            .sort(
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

    }


    /* =====================================================
       GET LATEST RECORD
    ===================================================== */

    function getLatestRecord(
        scholar
    ) {

        const records =
            getScholarRecords(
                scholar
            );


        return records.length
            ? records[0]
            : null;

    }


    /* =====================================================
       RENDER TABLE
    ===================================================== */

    function renderTable() {

        if (!tableBody) {
            return;
        }


        if (
            !filteredScholars.length
        ) {

            renderEmptyState(
                "No scholars found."
            );

            return;

        }


        if (emptyState) {

            emptyState.style.display =
                "none";

        }


        tableBody.innerHTML =

            filteredScholars

                .map(
                    (
                        scholar,
                        index
                    ) => {

                        const records =
                            getScholarRecords(
                                scholar
                            );


                        const latestRecord =
                            records.length
                                ? records[0]
                                : null;


                        const name =
                            getScholarName(
                                scholar
                            );


                        const scholarId =
                            scholar.scholar_id ||
                            "—";


                        const frequency =
                            latestRecord?.frequency ||
                            "—";


                        const amount =
                            latestRecord

                                ? formatCurrency(
                                    getRecordAmount(
                                        latestRecord
                                    )
                                )

                                : "₱0.00";


                        const date =
                            latestRecord

                                ? formatDate(
                                    getRecordDate(
                                        latestRecord
                                    )
                                )

                                : "—";


                        const status =
                            latestRecord?.status ||
                            "No Record";


                        const statusClass =
                            latestRecord

                                ? getStatusClass(
                                    status
                                )

                                : "status-none";


                        return `

                            <tr>

                                <td>
                                    ${index + 1}
                                </td>

                                <td>

                                    <div class="scholar-cell">

                                        <div class="table-avatar">

                                            ${escapeHTML(
                                                getInitials(
                                                    name
                                                )
                                            )}

                                        </div>

                                        <div>

                                            <strong>
                                                ${escapeHTML(
                                                    name
                                                )}
                                            </strong>

                                        </div>

                                    </div>

                                </td>

                                <td>
                                    ${escapeHTML(
                                        scholarId
                                    )}
                                </td>

                                <td>
                                    ${escapeHTML(
                                        frequency
                                    )}
                                </td>

                                <td>

                                    <strong>
                                        ${amount}
                                    </strong>

                                </td>

                                <td>
                                    ${escapeHTML(
                                        date
                                    )}
                                </td>

                                <td>

                                    <span
                                        class="status-badge ${statusClass}"
                                    >
                                        ${escapeHTML(
                                            status
                                        )}
                                    </span>

                                </td>

                                <td>

                                    <button
                                        type="button"
                                        class="action-btn"
                                        data-scholar-id="${escapeHTML(
                                            scholar.scholar_id ||
                                            scholar.id ||
                                            ""
                                        )}"
                                        aria-label="Scholar allowance actions"
                                    >

                                        <i
                                            class="fa-solid fa-ellipsis"
                                        ></i>

                                    </button>

                                </td>

                            </tr>

                        `;

                    }
                )

                .join("");


        tableBody
            .querySelectorAll(
                ".action-btn"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            openScholarProfile(
                                button.dataset.scholarId
                            );

                        }
                    );

                }
            );


        updateRecordText();

    }


    /* =====================================================
       EMPTY STATE
    ===================================================== */

    function renderEmptyState(
        message = "No scholars found"
    ) {

        if (!tableBody) {
            return;
        }


        tableBody.innerHTML = `

            <tr>

                <td
                    colspan="8"
                    style="text-align:center;"
                >

                    <div class="allowance-empty">

                        <div class="empty-icon">

                            <i
                                class="fa-solid fa-receipt"
                            ></i>

                        </div>

                        <strong>
                            ${escapeHTML(
                                message
                            )}
                        </strong>

                        <span>
                            Try changing your search or filters.
                        </span>

                    </div>

                </td>

            </tr>

        `;


        updateRecordText();

    }


    /* =====================================================
       RECORD TEXT
    ===================================================== */

    function updateRecordText() {

        const count =
            filteredScholars.length;


        if (recordSummary) {

            recordSummary.textContent =
                `${count} scholar${count === 1 ? "" : "s"}`;

        }


        if (recordsFooterText) {

            recordsFooterText.textContent =
                `Showing ${count} scholar${count === 1 ? "" : "s"}`;

        }

    }


    /* =====================================================
       FILTERS
    ===================================================== */

    function setupFilters() {

        searchInput?.addEventListener(
            "input",
            applyFilters
        );


        frequencyFilter?.addEventListener(
            "change",
            applyFilters
        );


        statusFilter?.addEventListener(
            "change",
            applyFilters
        );

    }


    function applyFilters() {

        const keyword =
            String(
                searchInput?.value || ""
            )
                .toLowerCase()
                .trim();


        const frequency =
            String(
                frequencyFilter?.value || ""
            )
                .toLowerCase();


        const status =
            String(
                statusFilter?.value || ""
            )
                .toLowerCase();


        filteredScholars =
            scholars.filter(
                scholar => {

                    const name =
                        getScholarName(
                            scholar
                        );


                    const scholarId =
                        scholar.scholar_id ||
                        "";


                    const latestRecord =
                        getLatestRecord(
                            scholar
                        );


                    const recordFrequency =
                        String(
                            latestRecord?.frequency ||
                            ""
                        )
                            .toLowerCase();


                    const recordStatus =
                        String(
                            latestRecord?.status ||
                            "no record"
                        )
                            .toLowerCase();


                    const matchesSearch =
                        !keyword ||

                        name
                            .toLowerCase()
                            .includes(
                                keyword
                            )

                        ||

                        String(
                            scholarId
                        )
                            .toLowerCase()
                            .includes(
                                keyword
                            );


                    const matchesFrequency =
                        !frequency ||

                        recordFrequency ===
                        frequency;


                    const matchesStatus =
                        !status ||

                        recordStatus ===
                        status;


                    return (

                        matchesSearch &&

                        matchesFrequency &&

                        matchesStatus

                    );

                }
            );


        renderTable();

    }


    /* =====================================================
       STATUS CLASS
    ===================================================== */

    function getStatusClass(status) {

        if (!status) {

            return "status-none";

        }


        return (

            "status-" +

            String(status)

                .toLowerCase()

                .replace(
                    /\s+/g,
                    "-"
                )

        );

    }


    /* =====================================================
       NEXT ALLOWANCE
    ===================================================== */

    function calculateNextAllowance(
        record
    ) {

        if (!record) {

            return formatDate(
                getCurrentMonthDate()
            );

        }


        const givenDate =
            new Date(
                getRecordDate(
                    record
                )
            );


        if (
            Number.isNaN(
                givenDate.getTime()
            )
        ) {

            return "—";

        }


        const nextDate =
            getNextMonthDate(
                givenDate
            );


        return formatDate(
            nextDate
        );

    }


    /* =====================================================
       OPEN SCHOLAR PROFILE
    ===================================================== */

    function openScholarProfile(
        scholarId
    ) {

        const scholar =
            findScholar(
                scholarId
            );


        if (!scholar) {

            showToast(
                "Error",
                "Scholar information could not be found."
            );

            return;

        }


        selectedScholar =
            scholar;


        const latestRecord =
            getLatestRecord(
                scholar
            );


        const name =
            getScholarName(
                scholar
            );


        setText(
            profileScholarName,
            name
        );


        setText(
            profileScholarId,
            scholar.scholar_id || "—"
        );


        setText(
            profileScholarSchool,
            scholar.school_name || "—"
        );


        setText(
            profileScholarAvatar,
            getInitials(
                name
            )
        );


        setText(
            profileAllowance,

            latestRecord

                ? formatCurrency(
                    getRecordAmount(
                        latestRecord
                    )
                )

                : formatCurrency(
                    MONTHLY_ALLOWANCE_AMOUNT
                )
        );


        setText(
            profileFrequency,

            MONTHLY_ALLOWANCE_FREQUENCY
        );


        setText(
            profileLastGiven,

            latestRecord

                ? formatDate(
                    getRecordDate(
                        latestRecord
                    )
                )

                : "—"
        );


        setText(
            profileNextAllowance,

            calculateNextAllowance(
                latestRecord
            )
        );


        setText(
            profileStatus,

            latestRecord?.status ||

            "No Record"
        );


        setText(
            profileRemarks,

            latestRecord?.remarks ||

            "No remarks."
        );


        if (profileStatus) {

            profileStatus.className =

                "status-badge " +

                getStatusClass(
                    latestRecord?.status
                );

        }


        if (profileModal) {

            profileModal.classList.add(
                "active"
            );


            profileModal.setAttribute(
                "aria-hidden",
                "false"
            );


            document.body.classList.add(
                "allowance-modal-open"
            );

        }

    }


    /* =====================================================
       CLOSE PROFILE
    ===================================================== */

    function closeProfile() {

        if (!profileModal) {
            return;
        }


        profileModal.classList.remove(
            "active"
        );


        profileModal.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.classList.remove(
            "allowance-modal-open"
        );

    }


    /* =====================================================
       OPEN HISTORY
    ===================================================== */

    async function openAllowanceHistory(
        scholar
    ) {

        if (!scholar) {
            return;
        }


        selectedScholar =
            scholar;


        setText(
            historyScholarName,
            `${getScholarName(scholar)}'s allowance records`
        );


        setText(
            historyScholarId,
            scholar.scholar_id || "—"
        );


        if (allowanceHistoryList) {

            allowanceHistoryList.innerHTML = `

                <div class="history-empty">

                    <i class="fa-solid fa-spinner fa-spin"></i>

                    <strong>
                        Loading allowance history...
                    </strong>

                    <span>
                        Retrieving all allowance records.
                    </span>

                </div>

            `;

        }


        closeProfile();


        if (historyModal) {

            historyModal.classList.add(
                "active"
            );


            historyModal.setAttribute(
                "aria-hidden",
                "false"
            );


            document.body.classList.add(
                "allowance-modal-open"
            );

        }


        try {

            const url =
                `${API.history}?scholar_id=${encodeURIComponent(
                    scholar.scholar_id
                )}`;


            const data =
                await fetchJSON(
                    url
                );


            console.log(
                "Complete allowance history:",
                data
            );


            let history = [];


            if (
                Array.isArray(
                    data.records
                )
            ) {

                history =
                    data.records;

            }

            else if (
                Array.isArray(
                    data.history
                )
            ) {

                history =
                    data.history;

            }

            else if (
                Array.isArray(
                    data.allowances
                )
            ) {

                history =
                    data.allowances;

            }


            renderHistory(
                history
            );

        }

        catch (error) {

            console.error(
                "Allowance history error:",
                error
            );


            renderHistory(
                getScholarRecords(
                    scholar
                )
            );

        }

    }


    /* =====================================================
       RENDER HISTORY
    ===================================================== */

    function renderHistory(
        records
    ) {

        const history =
            Array.isArray(records)
                ? records
                : [];


        const sorted =
            [...history].sort(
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


        const latest =
            sorted[0];


        setText(
            historyCurrentStatus,

            latest?.status ||

            "No Record"
        );


        if (!allowanceHistoryList) {
            return;
        }


        historyRecordMap.clear();


        if (!sorted.length) {

            allowanceHistoryList.innerHTML = `

                <div class="history-empty">

                    <i
                        class="fa-regular fa-clock"
                    ></i>

                    <strong>
                        No allowance history yet.
                    </strong>

                    <span>
                        Previous allowance transactions
                        will appear here.
                    </span>

                </div>

            `;

            return;

        }


        allowanceHistoryList.innerHTML =

            sorted
                .map(
                    (
                        record,
                        index
                    ) => {

                        const recordKey =
                            getHistoryRecordKey(
                                record,
                                index
                            );


                        historyRecordMap.set(
                            recordKey,
                            record
                        );


                        const status =
                            getRecordStatus(
                                record
                            );


                        return `

                            <div
                                class="history-record"
                                data-record-id="${escapeHTML(
                                    recordKey
                                )}"
                            >

                                <div class="history-record-icon">

                                    <i class="fa-solid fa-hand-holding-dollar"></i>

                                </div>


                                <div class="history-record-content">

                                    <div class="history-record-top">

                                        <strong>
                                            ${formatCurrency(
                                                getRecordAmount(
                                                    record
                                                )
                                            )}
                                        </strong>

                                        <span
                                            class="status-badge ${getStatusClass(
                                                status
                                            )}"
                                        >
                                            ${escapeHTML(
                                                status
                                            )}
                                        </span>

                                    </div>


                                    <div class="history-record-details">

                                        <span>

                                            <i class="fa-regular fa-calendar"></i>

                                            ${escapeHTML(
                                                formatDate(
                                                    getRecordDate(
                                                        record
                                                    )
                                                )
                                            )}

                                        </span>


                                        <span>

                                            <i class="fa-solid fa-repeat"></i>

                                            ${escapeHTML(
                                                record.frequency || "—"
                                            )}

                                        </span>

                                    </div>


                                    ${
                                        record.remarks
                                            ? `
                                                <p>
                                                    ${escapeHTML(
                                                        record.remarks
                                                    )}
                                                </p>
                                            `
                                            : ""
                                    }


                                    <button
                                        type="button"
                                        class="history-view-record-btn"
                                        data-record-key="${escapeHTML(
                                            recordKey
                                        )}"
                                    >

                                        <i class="fa-regular fa-eye"></i>

                                        View Record

                                    </button>

                                </div>

                            </div>

                        `;

                    }
                )
                .join("");


        allowanceHistoryList
            .querySelectorAll(
                ".history-view-record-btn"
            )
            .forEach(
                button => {

                    button.addEventListener(
                        "click",
                        () => {

                            const recordKey =
                                button.dataset.recordKey;


                            const record =
                                historyRecordMap.get(
                                    recordKey
                                );


                            if (!record) {

                                showToast(
                                    "Record Error",
                                    "The selected allowance record could not be found."
                                );

                                return;

                            }


                            openAllowanceRecord(
                                record
                            );

                        }
                    );

                }
            );

    }


    /* =====================================================
       CREATE INDIVIDUAL RECORD MODAL
    ===================================================== */

    function createAllowanceRecordModal() {

        let recordModal =
            document.getElementById(
                "allowanceRecordModal"
            );


        if (recordModal) {
            return recordModal;
        }


        recordModal =
            document.createElement(
                "div"
            );


        recordModal.id =
            "allowanceRecordModal";


        recordModal.className =
            "allowance-record-modal";


        recordModal.setAttribute(
            "aria-hidden",
            "true"
        );


        Object.assign(
            recordModal.style,
            {
                position: "fixed",
                inset: "0",
                width: "100%",
                height: "100%",
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
                boxSizing: "border-box",
                background: "rgba(6, 38, 24, 0.48)",
                zIndex: "99999",
                overflowY: "auto"
            }
        );


        recordModal.innerHTML = `

            <div
                class="allowance-record-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="allowanceRecordTitle"
            >

                <div class="allowance-record-header">

                    <div class="allowance-record-header-icon">

                        <i class="fa-solid fa-receipt"></i>

                    </div>


                    <div class="allowance-record-header-text">

                        <h3 id="allowanceRecordTitle">
                            Allowance Record
                        </h3>

                        <p id="allowanceRecordSubtitle">
                            Individual allowance transaction
                        </p>

                    </div>


                    <button
                        type="button"
                        class="allowance-record-close"
                        id="closeAllowanceRecordModal"
                        aria-label="Close allowance record"
                    >

                        <i class="fa-solid fa-xmark"></i>

                    </button>

                </div>


                <div class="allowance-record-body">

                    <div class="allowance-record-person">

                        <div
                            class="allowance-record-avatar"
                            id="recordDetailAvatar"
                        >
                            --
                        </div>


                        <div>

                            <strong id="recordDetailScholarName">
                                Scholar Name
                            </strong>

                            <span id="recordDetailScholarId">
                                Scholar ID
                            </span>

                        </div>

                    </div>


                    <div class="allowance-record-amount">

                        <span>
                            Allowance Amount
                        </span>

                        <strong id="recordDetailAmount">
                            ₱0.00
                        </strong>

                    </div>


                    <div class="allowance-record-grid">

                        <div class="allowance-record-field">

                            <span>
                                Date Given
                            </span>

                            <strong id="recordDetailDate">
                                —
                            </strong>

                        </div>


                        <div class="allowance-record-field">

                            <span>
                                Frequency
                            </span>

                            <strong id="recordDetailFrequency">
                                —
                            </strong>

                        </div>


                        <div class="allowance-record-field">

                            <span>
                                Status
                            </span>

                            <strong id="recordDetailStatus">
                                —
                            </strong>

                        </div>


                        <div class="allowance-record-field">

                            <span>
                                Record ID
                            </span>

                            <strong id="recordDetailId">
                                —
                            </strong>

                        </div>

                    </div>


                    <div class="allowance-record-remarks">

                        <span>
                            Remarks
                        </span>

                        <p id="recordDetailRemarks">
                            No remarks.
                        </p>

                    </div>

                </div>


                <div class="allowance-record-footer">

                    <button
                        type="button"
                        class="modal-secondary-btn"
                        id="closeAllowanceRecordFooterBtn"
                    >
                        Close
                    </button>

                </div>

            </div>

        `;


        document.body.appendChild(
            recordModal
        );


        const dialog =
            recordModal.querySelector(
                ".allowance-record-dialog"
            );


        if (dialog) {

            Object.assign(
                dialog.style,
                {
                    width: "min(560px, 100%)",
                    maxWidth: "560px",
                    maxHeight: "calc(100vh - 40px)",
                    overflowY: "auto",
                    background: "#ffffff",
                    borderRadius: "18px",
                    boxShadow: "0 24px 70px rgba(0,0,0,0.25)",
                    position: "relative",
                    margin: "auto",
                    boxSizing: "border-box"
                }
            );

        }


        const header =
            recordModal.querySelector(
                ".allowance-record-header"
            );


        if (header) {

            Object.assign(
                header.style,
                {
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "20px 22px",
                    borderBottom: "1px solid #e5ebe7",
                    boxSizing: "border-box"
                }
            );

        }


        const headerText =
            recordModal.querySelector(
                ".allowance-record-header-text"
            );


        if (headerText) {

            Object.assign(
                headerText.style,
                {
                    flex: "1",
                    minWidth: "0"
                }
            );

        }


        const headerIcon =
            recordModal.querySelector(
                ".allowance-record-header-icon"
            );


        if (headerIcon) {

            Object.assign(
                headerIcon.style,
                {
                    width: "42px",
                    height: "42px",
                    minWidth: "42px",
                    borderRadius: "12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#e5f5ec",
                    color: "#087443",
                    fontSize: "17px"
                }
            );

        }


        const closeButton =
            recordModal.querySelector(
                "#closeAllowanceRecordModal"
            );


        if (closeButton) {

            Object.assign(
                closeButton.style,
                {
                    width: "36px",
                    height: "36px",
                    border: "0",
                    borderRadius: "10px",
                    background: "#f2f5f3",
                    color: "#68756e",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: "0"
                }
            );

        }


        const body =
            recordModal.querySelector(
                ".allowance-record-body"
            );


        if (body) {

            Object.assign(
                body.style,
                {
                    padding: "22px",
                    boxSizing: "border-box"
                }
            );

        }


        const person =
            recordModal.querySelector(
                ".allowance-record-person"
            );


        if (person) {

            Object.assign(
                person.style,
                {
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    marginBottom: "20px"
                }
            );

        }


        const avatar =
            recordModal.querySelector(
                ".allowance-record-avatar"
            );


        if (avatar) {

            Object.assign(
                avatar.style,
                {
                    width: "48px",
                    height: "48px",
                    minWidth: "48px",
                    borderRadius: "50%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#e5f5ec",
                    color: "#087443",
                    fontWeight: "700"
                }
            );

        }


        const amountBox =
            recordModal.querySelector(
                ".allowance-record-amount"
            );


        if (amountBox) {

            Object.assign(
                amountBox.style,
                {
                    padding: "18px",
                    borderRadius: "14px",
                    background: "#f5f9f6",
                    border: "1px solid #dce8e1",
                    marginBottom: "16px"
                }
            );

        }


        const amountValue =
            recordModal.querySelector(
                "#recordDetailAmount"
            );


        if (amountValue) {

            Object.assign(
                amountValue.style,
                {
                    display: "block",
                    marginTop: "5px",
                    fontSize: "26px",
                    fontWeight: "700",
                    color: "#062618"
                }
            );

        }


        const grid =
            recordModal.querySelector(
                ".allowance-record-grid"
            );


        if (grid) {

            Object.assign(
                grid.style,
                {
                    display: "grid",
                    gridTemplateColumns:
                        "repeat(2, minmax(0, 1fr))",
                    gap: "12px",
                    marginBottom: "16px"
                }
            );

        }


        recordModal
            .querySelectorAll(
                ".allowance-record-field"
            )
            .forEach(
                field => {

                    Object.assign(
                        field.style,
                        {
                            padding: "14px",
                            border: "1px solid #e1e9e4",
                            borderRadius: "12px",
                            background: "#ffffff",
                            boxSizing: "border-box"
                        }
                    );

                }
            );


        const remarks =
            recordModal.querySelector(
                ".allowance-record-remarks"
            );


        if (remarks) {

            Object.assign(
                remarks.style,
                {
                    padding: "14px",
                    borderRadius: "12px",
                    background: "#f8faf9",
                    border: "1px solid #e1e9e4"
                }
            );

        }


        const footer =
            recordModal.querySelector(
                ".allowance-record-footer"
            );


        if (footer) {

            Object.assign(
                footer.style,
                {
                    display: "flex",
                    justifyContent: "flex-end",
                    padding: "16px 22px",
                    borderTop: "1px solid #e5ebe7"
                }
            );

        }


        closeButton?.addEventListener(
            "click",
            closeAllowanceRecord
        );


        document
            .getElementById(
                "closeAllowanceRecordFooterBtn"
            )
            ?.addEventListener(
                "click",
                closeAllowanceRecord
            );


        recordModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    recordModal
                ) {

                    closeAllowanceRecord();

                }

            }
        );


        return recordModal;

    }


    /* =====================================================
       VIEW INDIVIDUAL ALLOWANCE RECORD
    ===================================================== */

    function openAllowanceRecord(
        record
    ) {

        if (!record) {

            showToast(
                "Record Error",
                "Allowance record could not be found."
            );

            return;

        }


        selectedAllowanceRecord =
            record;


        const recordModal =
            createAllowanceRecordModal();


        const recordScholar =
            findScholar(
                getRecordScholarId(
                    record
                )
            );


        const scholarName =
            recordScholar

                ? getScholarName(
                    recordScholar
                )

                : "Unknown Scholar";


        const scholarId =
            getRecordScholarId(
                record
            ) ||

            recordScholar?.scholar_id ||

            "—";


        const status =
            getRecordStatus(
                record
            );


        setText(
            document.getElementById(
                "recordDetailAvatar"
            ),
            getInitials(
                scholarName
            )
        );


        setText(
            document.getElementById(
                "recordDetailScholarName"
            ),
            scholarName
        );


        setText(
            document.getElementById(
                "recordDetailScholarId"
            ),
            scholarId
        );


        setText(
            document.getElementById(
                "recordDetailAmount"
            ),
            formatCurrency(
                getRecordAmount(
                    record
                )
            )
        );


        setText(
            document.getElementById(
                "recordDetailDate"
            ),
            formatDate(
                getRecordDate(
                    record
                )
            )
        );


        setText(
            document.getElementById(
                "recordDetailFrequency"
            ),
            record.frequency ||
            MONTHLY_ALLOWANCE_FREQUENCY
        );


        const detailStatus =
            document.getElementById(
                "recordDetailStatus"
            );


        setText(
            detailStatus,
            status
        );


        if (detailStatus) {

            detailStatus.className =
                "status-badge " +
                getStatusClass(
                    status
                );

        }


        setText(
            document.getElementById(
                "recordDetailId"
            ),
            record.id ?? "—"
        );


        setText(
            document.getElementById(
                "recordDetailRemarks"
            ),
            record.remarks ||
            "No remarks."
        );


        if (historyModal) {

            historyModal.style.zIndex =
                "9990";

        }


        recordModal.style.zIndex =
            "99999";


        recordModal.style.display =
            "flex";


        recordModal.classList.add(
            "active"
        );


        recordModal.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.classList.add(
            "allowance-modal-open"
        );

    }


    /* =====================================================
       CLOSE INDIVIDUAL ALLOWANCE RECORD
    ===================================================== */

    function closeAllowanceRecord() {

        const recordModal =
            document.getElementById(
                "allowanceRecordModal"
            );


        if (!recordModal) {
            return;
        }


        recordModal.classList.remove(
            "active"
        );


        recordModal.setAttribute(
            "aria-hidden",
            "true"
        );


        recordModal.style.display =
            "none";


        selectedAllowanceRecord =
            null;


        if (
            historyModal?.classList.contains(
                "active"
            )
        ) {

            document.body.classList.add(
                "allowance-modal-open"
            );

            return;

        }


        const anotherModalOpen =

            profileModal?.classList.contains(
                "active"
            )

            ||

            entryModal?.classList.contains(
                "active"
            )

            ||

            allowanceCalendarModal?.classList.contains(
                "active"
            );


        if (!anotherModalOpen) {

            document.body.classList.remove(
                "allowance-modal-open"
            );

        }

    }


    /* =====================================================
       CLOSE HISTORY
    ===================================================== */

    function closeHistory() {

        if (!historyModal) {
            return;
        }


        historyModal.classList.remove(
            "active"
        );


        historyModal.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.classList.remove(
            "allowance-modal-open"
        );

    }


    /* =====================================================
       ALLOWANCE MONTHS CALENDAR
    ===================================================== */

    /*
     * Creates the Allowance Months modal.
     *
     * The modal is created only once.
     * It uses inline styling so it does not
     * interfere with the existing page CSS.
     */

    function createAllowanceMonthsModal() {

        if (allowanceCalendarModal) {
            return allowanceCalendarModal;
        }


        allowanceCalendarModal =
            document.createElement("div");


        allowanceCalendarModal.id =
            "allowanceMonthsModal";


        allowanceCalendarModal.className =
            "allowance-months-modal";


        allowanceCalendarModal.setAttribute(
            "aria-hidden",
            "true"
        );


        allowanceCalendarModal.innerHTML = `

            <div
                class="allowance-months-dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="allowanceMonthsTitle"
            >

                <!-- HEADER -->

                <div class="allowance-months-header">

                    <div class="allowance-months-header-icon">

                        <i class="fa-solid fa-calendar-days"></i>

                    </div>


                    <div class="allowance-months-header-text">

                        <h3 id="allowanceMonthsTitle">
                            Allowance Months
                        </h3>

                        <p id="allowanceMonthsSubtitle">
                            Monthly allowance schedule
                        </p>

                    </div>


                    <button
                        type="button"
                        class="allowance-months-close"
                        id="closeAllowanceMonthsModal"
                        aria-label="Close allowance months"
                    >

                        <i class="fa-solid fa-xmark"></i>

                    </button>

                </div>


                <!-- BODY -->

                <div class="allowance-months-body">

                    <!-- SCHOLAR -->

                    <div class="allowance-months-scholar">

                        <div
                            class="allowance-months-avatar"
                            id="allowanceMonthsAvatar"
                        >
                            --
                        </div>


                        <div class="allowance-months-scholar-info">

                            <strong
                                id="allowanceMonthsScholarName"
                            >
                                Scholar Name
                            </strong>

                            <span
                                id="allowanceMonthsScholarId"
                            >
                                Scholar ID
                            </span>

                        </div>

                    </div>


                    <!-- YEAR -->

                    <div class="allowance-months-title-row">

                        <div class="allowance-months-title">

                            <span>
                                Allowance Schedule
                            </span>

                            <strong
                                id="allowanceMonthsYear"
                            >
                                2026
                            </strong>

                        </div>


                        <span
                            class="allowance-months-amount"
                        >
                            ₱500 / Month
                        </span>

                    </div>


                    <!-- MONTHS -->

                    <div
                        class="allowance-months-list"
                        id="allowanceMonthsList"
                    ></div>


                    <!-- LEGEND -->

                    <div class="allowance-months-legend">

                        <div class="allowance-legend-item">

                            <span
                                class="
                                    legend-dot
                                    legend-released
                                "
                            ></span>

                            <span>
                                Released
                            </span>

                        </div>


                        <div class="allowance-legend-item">

                            <span
                                class="
                                    legend-dot
                                    legend-available
                                "
                            ></span>

                            <span>
                                Available
                            </span>

                        </div>


                        <div class="allowance-legend-item">

                            <span
                                class="
                                    legend-dot
                                    legend-undated
                                "
                            ></span>

                            <span>
                                Undated
                            </span>

                        </div>


                        <div class="allowance-legend-item">

                            <span
                                class="
                                    legend-dot
                                    legend-outdated
                                "
                            ></span>

                            <span>
                                Outdated
                            </span>

                        </div>

                    </div>

                </div>


                <!-- FOOTER -->

                <div class="allowance-months-footer">

                    <button
                        type="button"
                        class="modal-secondary-btn"
                        id="closeAllowanceMonthsFooterBtn"
                    >
                        Close
                    </button>

                </div>

            </div>

        `;


        document.body.appendChild(
            allowanceCalendarModal
        );


        /* =================================================
           MODAL BASE
        ================================================= */

        Object.assign(
            allowanceCalendarModal.style,
            {
                position: "fixed",
                inset: "0",
                width: "100%",
                height: "100%",
                display: "none",
                alignItems: "center",
                justifyContent: "center",
                padding: "20px",
                boxSizing: "border-box",
                background:
                    "rgba(6, 38, 24, 0.48)",
                backdropFilter:
                    "blur(3px)",
                WebkitBackdropFilter:
                    "blur(3px)",
                zIndex: "99990",
                overflowY: "auto"
            }
        );


        /* =================================================
           DIALOG
        ================================================= */

        const dialog =
            allowanceCalendarModal.querySelector(
                ".allowance-months-dialog"
            );


        if (dialog) {

            Object.assign(
                dialog.style,
                {
                    width:
                        "min(560px, 100%)",

                    maxWidth:
                        "560px",

                    maxHeight:
                        "calc(100vh - 40px)",

                    display:
                        "flex",

                    flexDirection:
                        "column",

                    background:
                        "#ffffff",

                    borderRadius:
                        "18px",

                    boxShadow:
                        "0 24px 70px rgba(0, 0, 0, 0.24)",

                    overflow:
                        "hidden",

                    boxSizing:
                        "border-box",

                    margin:
                        "auto"
                }
            );

        }


        /* =================================================
           HEADER
        ================================================= */

        const header =
            allowanceCalendarModal.querySelector(
                ".allowance-months-header"
            );


        if (header) {

            Object.assign(
                header.style,
                {
                    display:
                        "flex",

                    alignItems:
                        "center",

                    gap:
                        "12px",

                    padding:
                        "18px 20px",

                    borderBottom:
                        "1px solid #e5ebe7",

                    background:
                        "#ffffff",

                    flexShrink:
                        "0"
                }
            );

        }


        const headerIcon =
            allowanceCalendarModal.querySelector(
                ".allowance-months-header-icon"
            );


        if (headerIcon) {

            Object.assign(
                headerIcon.style,
                {
                    width:
                        "38px",

                    height:
                        "38px",

                    minWidth:
                        "38px",

                    borderRadius:
                        "10px",

                    display:
                        "flex",

                    alignItems:
                        "center",

                    justifyContent:
                        "center",

                    background:
                        "#e9f5ee",

                    color:
                        "#087443",

                    fontSize:
                        "15px"
                }
            );

        }


        const headerText =
            allowanceCalendarModal.querySelector(
                ".allowance-months-header-text"
            );


        if (headerText) {

            Object.assign(
                headerText.style,
                {
                    flex:
                        "1",

                    minWidth:
                        "0"
                }
            );

        }


        const headerTitle =
            allowanceCalendarModal.querySelector(
                "#allowanceMonthsTitle"
            );


        if (headerTitle) {

            Object.assign(
                headerTitle.style,
                {
                    margin:
                        "0",

                    color:
                        "#062618",

                    fontSize:
                        "16px",

                    lineHeight:
                        "1.3",

                    fontWeight:
                        "700"
                }
            );

        }


        const headerSubtitle =
            allowanceCalendarModal.querySelector(
                "#allowanceMonthsSubtitle"
            );


        if (headerSubtitle) {

            Object.assign(
                headerSubtitle.style,
                {
                    margin:
                        "3px 0 0",

                    color:
                        "#6b7770",

                    fontSize:
                        "12px",

                    lineHeight:
                        "1.4"
                }
            );

        }


        const closeButton =
            allowanceCalendarModal.querySelector(
                "#closeAllowanceMonthsModal"
            );


        if (closeButton) {

            Object.assign(
                closeButton.style,
                {
                    width:
                        "36px",

                    height:
                        "36px",

                    minWidth:
                        "36px",

                    border:
                        "0",

                    borderRadius:
                        "10px",

                    background:
                        "#f3f6f4",

                    color:
                        "#65736b",

                    cursor:
                        "pointer",

                    display:
                        "flex",

                    alignItems:
                        "center",

                    justifyContent:
                        "center",

                    fontSize:
                        "13px"
                }
            );

        }


        /* =================================================
           BODY
        ================================================= */

        const body =
            allowanceCalendarModal.querySelector(
                ".allowance-months-body"
            );


        if (body) {

            Object.assign(
                body.style,
                {
                    padding:
                        "18px 20px",

                    overflowY:
                        "auto",

                    flex:
                        "1",

                    minHeight:
                        "0",

                    boxSizing:
                        "border-box"
                }
            );

        }


        /* =================================================
           SCHOLAR
        ================================================= */

        const scholarBox =
            allowanceCalendarModal.querySelector(
                ".allowance-months-scholar"
            );


        if (scholarBox) {

            Object.assign(
                scholarBox.style,
                {
                    display:
                        "flex",

                    alignItems:
                        "center",

                    gap:
                        "11px",

                    padding:
                        "12px",

                    marginBottom:
                        "16px",

                    background:
                        "#f7faf8",

                    border:
                        "1px solid #e3ebe6",

                    borderRadius:
                        "12px",

                    boxSizing:
                        "border-box"
                }
            );

        }


        const avatar =
            allowanceCalendarModal.querySelector(
                ".allowance-months-avatar"
            );


        if (avatar) {

            Object.assign(
                avatar.style,
                {
                    width:
                        "42px",

                    height:
                        "42px",

                    minWidth:
                        "42px",

                    borderRadius:
                        "50%",

                    display:
                        "flex",

                    alignItems:
                        "center",

                    justifyContent:
                        "center",

                    background:
                        "#e4f3eb",

                    color:
                        "#087443",

                    fontSize:
                        "13px",

                    fontWeight:
                        "700"
                }
            );

        }


        const scholarInfo =
            allowanceCalendarModal.querySelector(
                ".allowance-months-scholar-info"
            );


        if (scholarInfo) {

            Object.assign(
                scholarInfo.style,
                {
                    minWidth:
                        "0",

                    display:
                        "flex",

                    flexDirection:
                        "column",

                    gap:
                        "2px"
                }
            );

        }


        const scholarName =
            allowanceCalendarModal.querySelector(
                "#allowanceMonthsScholarName"
            );


        if (scholarName) {

            Object.assign(
                scholarName.style,
                {
                    color:
                        "#062618",

                    fontSize:
                        "13px",

                    lineHeight:
                        "1.3",

                    fontWeight:
                        "700"
                }
            );

        }


        const scholarId =
            allowanceCalendarModal.querySelector(
                "#allowanceMonthsScholarId"
            );


        if (scholarId) {

            Object.assign(
                scholarId.style,
                {
                    color:
                        "#7a867f",

                    fontSize:
                        "10px",

                    lineHeight:
                        "1.3"
                }
            );

        }


        /* =================================================
           TITLE ROW
        ================================================= */

        const titleRow =
            allowanceCalendarModal.querySelector(
                ".allowance-months-title-row"
            );


        if (titleRow) {

            Object.assign(
                titleRow.style,
                {
                    display:
                        "flex",

                    alignItems:
                        "center",

                    justifyContent:
                        "space-between",

                    gap:
                        "10px",

                    marginBottom:
                        "10px",

                    padding:
                        "0 2px"
                }
            );

        }


        const title =
            allowanceCalendarModal.querySelector(
                ".allowance-months-title"
            );


        if (title) {

            Object.assign(
                title.style,
                {
                    display:
                        "flex",

                    alignItems:
                        "baseline",

                    gap:
                        "7px"
                }
            );

        }


        const year =
            allowanceCalendarModal.querySelector(
                "#allowanceMonthsYear"
            );


        if (year) {

            Object.assign(
                year.style,
                {
                    color:
                        "#062618",

                    fontSize:
                        "15px",

                    fontWeight:
                        "700"
                }
            );

        }


        const amount =
            allowanceCalendarModal.querySelector(
                ".allowance-months-amount"
            );


        if (amount) {

            Object.assign(
                amount.style,
                {
                    padding:
                        "5px 9px",

                    borderRadius:
                        "7px",

                    background:
                        "#e9f5ee",

                    color:
                        "#087443",

                    fontSize:
                        "11px",

                    fontWeight:
                        "700",

                    whiteSpace:
                        "nowrap"
                }
            );

        }


        /* =================================================
           MONTH LIST
        ================================================= */

        const monthList =
            allowanceCalendarModal.querySelector(
                ".allowance-months-list"
            );


        if (monthList) {

            Object.assign(
                monthList.style,
                {
                    display:
                        "flex",

                    flexDirection:
                        "column",

                    gap:
                        "7px",

                    width:
                        "100%",

                    boxSizing:
                        "border-box"
                }
            );

        }


        /* =================================================
           LEGEND
        ================================================= */

        const legend =
            allowanceCalendarModal.querySelector(
                ".allowance-months-legend"
            );


        if (legend) {

            Object.assign(
                legend.style,
                {
                    display:
                        "flex",

                    flexWrap:
                        "wrap",

                    gap:
                        "12px",

                    marginTop:
                        "16px",

                    paddingTop:
                        "13px",

                    borderTop:
                        "1px solid #e7ece9"
                }
            );

        }


        allowanceCalendarModal
            .querySelectorAll(
                ".allowance-legend-item"
            )
            .forEach(
                item => {

                    Object.assign(
                        item.style,
                        {
                            display:
                                "flex",

                            alignItems:
                                "center",

                            gap:
                                "5px",

                            color:
                                "#68756e",

                            fontSize:
                                "10px"
                        }
                    );

                }
            );


        allowanceCalendarModal
            .querySelectorAll(
                ".legend-dot"
            )
            .forEach(
                dot => {

                    Object.assign(
                        dot.style,
                        {
                            width:
                                "7px",

                            height:
                                "7px",

                            borderRadius:
                                "50%",

                            display:
                                "inline-block"
                        }
                    );

                }
            );


        const releasedDot =
            allowanceCalendarModal.querySelector(
                ".legend-released"
            );


        if (releasedDot) {

            releasedDot.style.background =
                "#087443";

        }


        const availableDot =
            allowanceCalendarModal.querySelector(
                ".legend-available"
            );


        if (availableDot) {

            availableDot.style.background =
                "#d39a18";

        }


        const undatedDot =
            allowanceCalendarModal.querySelector(
                ".legend-undated"
            );


        if (undatedDot) {

            undatedDot.style.background =
                "#8b9690";

        }


        const outdatedDot =
            allowanceCalendarModal.querySelector(
                ".legend-outdated"
            );


        if (outdatedDot) {

            outdatedDot.style.background =
                "#b8c0bb";

        }


        /* =================================================
           FOOTER
        ================================================= */

        const footer =
            allowanceCalendarModal.querySelector(
                ".allowance-months-footer"
            );


        if (footer) {

            Object.assign(
                footer.style,
                {
                    display:
                        "flex",

                    justifyContent:
                        "flex-end",

                    padding:
                        "14px 20px",

                    borderTop:
                        "1px solid #e5ebe7",

                    background:
                        "#ffffff",

                    flexShrink:
                        "0"
                }
            );

        }


        /* =================================================
           CLOSE EVENTS
        ================================================= */

        document
            .getElementById(
                "closeAllowanceMonthsModal"
            )
            ?.addEventListener(
                "click",
                closeAllowanceMonths
            );


        document
            .getElementById(
                "closeAllowanceMonthsFooterBtn"
            )
            ?.addEventListener(
                "click",
                closeAllowanceMonths
            );


        /* =================================================
           CLICK OUTSIDE
        ================================================= */

        allowanceCalendarModal.addEventListener(
            "click",
            event => {

                if (
                    event.target ===
                    allowanceCalendarModal
                ) {

                    closeAllowanceMonths();

                }

            }
        );


        return allowanceCalendarModal;

    }


    /* =====================================================
       CALENDAR HELPERS
    ===================================================== */

    function getCalendarYear() {

        return new Date().getFullYear();

    }


    function getMonthName(
        monthIndex
    ) {

        return new Date(
            2000,
            monthIndex,
            1
        ).toLocaleDateString(
            "en-US",
            {
                month: "long"
            }
        );

    }


    /*
     * Gets a record for a specific year/month.
     */

    function getRecordForMonth(
        scholar,
        year,
        monthIndex
    ) {

        const records =
            getScholarRecords(
                scholar
            );


        return records.find(
            record => {

                const recordDate =
                    getRecordDate(
                        record
                    );


                if (!recordDate) {
                    return false;
                }


                const date =
                    new Date(
                        recordDate
                    );


                if (
                    Number.isNaN(
                        date.getTime()
                    )
                ) {

                    return false;

                }


                return (

                    date.getFullYear() ===
                    year

                    &&

                    date.getMonth() ===
                    monthIndex

                );

            }
        );

    }


    /*
     * Gets an undated allowance record.
     *
     * This is only used for displaying the
     * undated state and does NOT cause every
     * month to become undated.
     */

    function getUndatedAllowanceRecord(
        scholar
    ) {

        const records =
            getScholarRecords(
                scholar
            );


        return records.find(
            record => {

                return !getRecordDate(
                    record
                );

            }
        );

    }


    /*
     * Determines visual state of each month.
     *
     * RELEASED:
     * Record exists with valid date.
     *
     * AVAILABLE:
     * Current/future month with no record.
     *
     * OUTDATED:
     * Previous month with no record.
     *
     * UNDATED:
     * Only shown for a special undated
     * record and only once.
     */

    function getAllowanceMonthState(
        scholar,
        year,
        monthIndex
    ) {

        const record =
            getRecordForMonth(
                scholar,
                year,
                monthIndex
            );


        /*
         * Existing dated record.
         */

        if (record) {

            return {
                state: "released",
                record: record
            };

        }


        const today =
            new Date();


        const currentYear =
            today.getFullYear();


        const currentMonth =
            today.getMonth();


        const monthDate =
            createLocalDate(
                year,
                monthIndex,
                1
            );


        const currentMonthDate =
            createLocalDate(
                currentYear,
                currentMonth,
                1
            );


        /*
         * Previous months.
         */

        if (
            monthDate.getTime() <
            currentMonthDate.getTime()
        ) {

            return {
                state: "outdated",
                record: null
            };

        }


        /*
         * Current/future months.
         */

        return {
            state: "available",
            record: null
        };

    }


    /* =====================================================
       RENDER ALLOWANCE MONTHS
    ===================================================== */

    function renderAllowanceMonths(
        scholar
    ) {

        const list =
            document.getElementById(
                "allowanceMonthsList"
            );


        if (!list || !scholar) {
            return;
        }


        const year =
            getCalendarYear();


        setText(
            document.getElementById(
                "allowanceMonthsYear"
            ),
            year
        );


        /*
         * Build all 12 months.
         */

        const months =
            Array.from(
                {
                    length: 12
                },
                (
                    _,
                    monthIndex
                ) => {

                    const monthName =
                        getMonthName(
                            monthIndex
                        );


                    const monthState =
                        getAllowanceMonthState(
                            scholar,
                            year,
                            monthIndex
                        );


                    const state =
                        monthState.state;


                    const record =
                        monthState.record;


                    let statusLabel =
                        "Available";


                    let dateText =
                        "Allowance can be recorded";


                    if (
                        state ===
                        "released"
                    ) {

                        statusLabel =
                            "Released";


                        dateText =
                            formatDate(
                                getRecordDate(
                                    record
                                )
                            );

                    }


                    else if (
                        state ===
                        "outdated"
                    ) {

                        statusLabel =
                            "Outdated";


                        dateText =
                            "No allowance recorded";

                    }


                    return `

                        <div
                            class="allowance-month-item month-${state}"
                            data-month="${monthIndex}"
                        >

                            <div class="allowance-month-main">

                                <div
                                    class="
                                        allowance-month-calendar-icon
                                    "
                                >

                                    <i
                                        class="
                                            fa-regular
                                            fa-calendar
                                        "
                                    ></i>

                                </div>


                                <div
                                    class="
                                        allowance-month-info
                                    "
                                >

                                    <strong>
                                        ${escapeHTML(
                                            monthName
                                        )}
                                    </strong>

                                    <span>
                                        ${escapeHTML(
                                            dateText
                                        )}
                                    </span>

                                </div>

                            </div>


                            <div
                                class="
                                    allowance-month-status
                                "
                            >

                                <span
                                    class="
                                        allowance-month-status-dot
                                    "
                                ></span>

                                <strong>
                                    ${escapeHTML(
                                        statusLabel
                                    )}
                                </strong>

                            </div>

                        </div>

                    `;

                }
            );


        list.innerHTML =
            months.join("");


        /* =================================================
           STYLE EACH MONTH
        ================================================= */

        list
            .querySelectorAll(
                ".allowance-month-item"
            )
            .forEach(
                monthElement => {

                    Object.assign(
                        monthElement.style,
                        {
                            display:
                                "flex",

                            alignItems:
                                "center",

                            justifyContent:
                                "space-between",

                            gap:
                                "12px",

                            width:
                                "100%",

                            minHeight:
                                "58px",

                            padding:
                                "9px 11px",

                            border:
                                "1px solid #e4ebe7",

                            borderRadius:
                                "11px",

                            background:
                                "#ffffff",

                            boxSizing:
                                "border-box",

                            transition:
                                "background 0.15s ease, border-color 0.15s ease, transform 0.15s ease"
                        }
                    );


                    const main =
                        monthElement.querySelector(
                            ".allowance-month-main"
                        );


                    if (main) {

                        Object.assign(
                            main.style,
                            {
                                display:
                                    "flex",

                                alignItems:
                                    "center",

                                gap:
                                    "10px",

                                minWidth:
                                    "0",

                                flex:
                                    "1"
                            }
                        );

                    }


                    const icon =
                        monthElement.querySelector(
                            ".allowance-month-calendar-icon"
                        );


                    if (icon) {

                        Object.assign(
                            icon.style,
                            {
                                width:
                                    "34px",

                                height:
                                    "34px",

                                minWidth:
                                    "34px",

                                borderRadius:
                                    "9px",

                                display:
                                    "flex",

                                alignItems:
                                    "center",

                                justifyContent:
                                    "center",

                                background:
                                    "#f2f6f3",

                                color:
                                    "#7a867f",

                                fontSize:
                                    "13px"
                            }
                        );

                    }


                    const info =
                        monthElement.querySelector(
                            ".allowance-month-info"
                        );


                    if (info) {

                        Object.assign(
                            info.style,
                            {
                                display:
                                    "flex",

                                flexDirection:
                                    "column",

                                gap:
                                    "2px",

                                minWidth:
                                    "0"
                            }
                        );

                    }


                    const monthTitle =
                        monthElement.querySelector(
                            ".allowance-month-info strong"
                        );


                    if (monthTitle) {

                        Object.assign(
                            monthTitle.style,
                            {
                                color:
                                    "#062618",

                                fontSize:
                                    "13px",

                                lineHeight:
                                    "1.3",

                                fontWeight:
                                    "700"
                            }
                        );

                    }


                    const date =
                        monthElement.querySelector(
                            ".allowance-month-info span"
                        );


                    if (date) {

                        Object.assign(
                            date.style,
                            {
                                color:
                                    "#7a867f",

                                fontSize:
                                    "10px",

                                lineHeight:
                                    "1.3"
                            }
                        );

                    }


                    const status =
                        monthElement.querySelector(
                            ".allowance-month-status"
                        );


                    if (status) {

                        Object.assign(
                            status.style,
                            {
                                display:
                                    "flex",

                                alignItems:
                                    "center",

                                gap:
                                    "6px",

                                flexShrink:
                                    "0"
                            }
                        );

                    }


                    const statusDot =
                        monthElement.querySelector(
                            ".allowance-month-status-dot"
                        );


                    if (statusDot) {

                        Object.assign(
                            statusDot.style,
                            {
                                width:
                                    "7px",

                                height:
                                    "7px",

                                borderRadius:
                                    "50%",

                                display:
                                    "inline-block",

                                flexShrink:
                                    "0"
                            }
                        );

                    }


                    const statusText =
                        monthElement.querySelector(
                            ".allowance-month-status strong"
                        );


                    if (statusText) {

                        Object.assign(
                            statusText.style,
                            {
                                fontSize:
                                    "10px",

                                fontWeight:
                                    "700",

                                lineHeight:
                                    "1.2"
                            }
                        );

                    }

                }
            );


        /* =================================================
           RELEASED MONTHS
        ================================================= */

        list
            .querySelectorAll(
                ".month-released"
            )
            .forEach(
                monthElement => {

                    const statusDot =
                        monthElement.querySelector(
                            ".allowance-month-status-dot"
                        );


                    const statusText =
                        monthElement.querySelector(
                            ".allowance-month-status strong"
                        );


                    if (statusDot) {

                        statusDot.style.background =
                            "#087443";

                    }


                    if (statusText) {

                        statusText.style.color =
                            "#087443";

                    }


                    monthElement.style.background =
                        "#f7fbf8";


                    monthElement.style.borderColor =
                        "#d7e8dd";


                    monthElement.style.cursor =
                        "pointer";


                    monthElement.addEventListener(
                        "mouseenter",
                        () => {

                            monthElement.style.borderColor =
                                "#a9cdb8";

                        }
                    );


                    monthElement.addEventListener(
                        "mouseleave",
                        () => {

                            monthElement.style.borderColor =
                                "#d7e8dd";

                        }
                    );


                    const monthIndex =
                        Number(
                            monthElement.dataset.month
                        );


                    const record =
                        getRecordForMonth(
                            scholar,
                            year,
                            monthIndex
                        );


                    if (!record) {
                        return;
                    }


                    monthElement.addEventListener(
                        "click",
                        () => {

                            closeAllowanceMonths();


                            openAllowanceRecord(
                                record
                            );

                        }
                    );

                }
            );


        /* =================================================
           AVAILABLE MONTHS
        ================================================= */

        list
            .querySelectorAll(
                ".month-available"
            )
            .forEach(
                monthElement => {

                    const statusDot =
                        monthElement.querySelector(
                            ".allowance-month-status-dot"
                        );


                    const statusText =
                        monthElement.querySelector(
                            ".allowance-month-status strong"
                        );


                    if (statusDot) {

                        statusDot.style.background =
                            "#d39a18";

                    }


                    if (statusText) {

                        statusText.style.color =
                            "#9b710e";

                    }


                    monthElement.style.background =
                        "#fffdf7";


                    monthElement.style.borderColor =
                        "#eee4c9";


                    monthElement.style.cursor =
                        "pointer";


                    monthElement.setAttribute(
                        "role",
                        "button"
                    );


                    monthElement.setAttribute(
                        "tabindex",
                        "0"
                    );


                    const monthIndex =
                        Number(
                            monthElement.dataset.month
                        );


                    const selectedDate =
                        createLocalDate(
                            year,
                            monthIndex,
                            1
                        );


                    const openEntry =
                        () => {

                            /*
                             * Safety check before opening.
                             */

                            if (
                                isMonthLocked(
                                    scholar,
                                    selectedDate
                                )
                            ) {

                                showToast(
                                    "Month Locked",
                                    `${getMonthName(monthIndex)} is already recorded.`
                                );

                                return;

                            }


                            closeAllowanceMonths();


                            /*
                             * Close profile when moving
                             * into the entry form.
                             */

                            closeProfile();


                            openAllowanceEntry(
                                selectedDate
                            );

                        };


                    monthElement.addEventListener(
                        "click",
                        openEntry
                    );


                    monthElement.addEventListener(
                        "keydown",
                        event => {

                            if (
                                event.key ===
                                "Enter"

                                ||

                                event.key ===
                                " "
                            ) {

                                event.preventDefault();

                                openEntry();

                            }

                        }
                    );


                    monthElement.addEventListener(
                        "mouseenter",
                        () => {

                            monthElement.style.borderColor =
                                "#d8bd72";

                            monthElement.style.transform =
                                "translateY(-1px)";

                        }
                    );


                    monthElement.addEventListener(
                        "mouseleave",
                        () => {

                            monthElement.style.borderColor =
                                "#eee4c9";

                            monthElement.style.transform =
                                "translateY(0)";

                        }
                    );

                }
            );


        /* =================================================
           OUTDATED MONTHS
        ================================================= */

        list
            .querySelectorAll(
                ".month-outdated"
            )
            .forEach(
                monthElement => {

                    const statusDot =
                        monthElement.querySelector(
                            ".allowance-month-status-dot"
                        );


                    const statusText =
                        monthElement.querySelector(
                            ".allowance-month-status strong"
                        );


                    if (statusDot) {

                        statusDot.style.background =
                            "#b8c0bb";

                    }


                    if (statusText) {

                        statusText.style.color =
                            "#87918b";

                    }


                    monthElement.style.background =
                        "#f8faf9";


                    monthElement.style.borderColor =
                        "#e6ebe8";


                    const icon =
                        monthElement.querySelector(
                            ".allowance-month-calendar-icon"
                        );


                    if (icon) {

                        icon.style.background =
                            "#f0f3f1";

                        icon.style.color =
                            "#a0aaa4";

                    }

                }
            );

    }


    /* =====================================================
       OPEN ALLOWANCE MONTHS
    ===================================================== */

    function openAllowanceMonths() {

        if (!selectedScholar) {

            showToast(
                "Allowance Months",
                "Please select a scholar first."
            );

            return;

        }


        const modal =
            createAllowanceMonthsModal();


        const name =
            getScholarName(
                selectedScholar
            );


        setText(
            document.getElementById(
                "allowanceMonthsScholarName"
            ),
            name
        );


        setText(
            document.getElementById(
                "allowanceMonthsScholarId"
            ),
            selectedScholar.scholar_id ||
            "—"
        );


        setText(
            document.getElementById(
                "allowanceMonthsAvatar"
            ),
            getInitials(
                name
            )
        );


        setText(
            document.getElementById(
                "allowanceMonthsSubtitle"
            ),
            "Monthly allowance schedule"
        );


        renderAllowanceMonths(
            selectedScholar
        );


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
            "allowance-modal-open"
        );

    }


    /* =====================================================
       CLOSE ALLOWANCE MONTHS
    ===================================================== */

    function closeAllowanceMonths() {

        if (!allowanceCalendarModal) {
            return;
        }


        allowanceCalendarModal.classList.remove(
            "active"
        );


        allowanceCalendarModal.setAttribute(
            "aria-hidden",
            "true"
        );


        allowanceCalendarModal.style.display =
            "none";


        const anotherModalOpen =

            profileModal?.classList.contains(
                "active"
            )

            ||

            historyModal?.classList.contains(
                "active"
            )

            ||

            entryModal?.classList.contains(
                "active"
            );


        if (!anotherModalOpen) {

            document.body.classList.remove(
                "allowance-modal-open"
            );

        }

    }


    /* =====================================================
       ALLOWANCE MONTHS BUTTON
    ===================================================== */

    viewAllowanceMonthsBtn?.addEventListener(
        "click",
        () => {

            openAllowanceMonths();

        }
    );


    /* =====================================================
       OPEN ALLOWANCE ENTRY MODAL
    ===================================================== */

    function openAllowanceEntry(
        selectedMonthDate = null
    ) {

        if (!selectedScholar) {

            showToast(
                "Allowance",
                "Please select a scholar first."
            );

            return;

        }


        if (!entryModal) {

            showToast(
                "Allowance",
                "The allowance entry form is not available."
            );

            return;

        }


        /*
         * Determine next available month.
         */

        const nextAllowanceDate =
            calculateNextAllowanceDate(
                selectedScholar
            );


        let availableDate =
            new Date(
                nextAllowanceDate
            );


        /*
         * If a month was selected from
         * Allowance Months, use that month.
         */

        if (
            selectedMonthDate instanceof Date
            &&
            !Number.isNaN(
                selectedMonthDate.getTime()
            )
        ) {

            availableDate =
                createLocalDate(
                    selectedMonthDate.getFullYear(),
                    selectedMonthDate.getMonth(),
                    1
                );

        }


        /*
         * Safety check.
         */

        if (
            isMonthLocked(
                selectedScholar,
                availableDate
            )
        ) {

            showToast(
                "Month Locked",
                `${formatDate(availableDate)} already has an allowance record.`
            );

            return;

        }


        /*
         * Scholar information.
         */

        const name =
            getScholarName(
                selectedScholar
            );


        setText(
            entryScholarName,
            name
        );


        setText(
            entryScholarId,
            selectedScholar.scholar_id || "—"
        );


        setValue(
            entryScholar,
            selectedScholar.scholar_id || ""
        );


        /*
         * Monthly only.
         */

        setValue(
            entryFrequency,
            MONTHLY_ALLOWANCE_FREQUENCY
        );


        /*
         * Fixed ₱500.
         */

        setValue(
            entryAmount,
            MONTHLY_ALLOWANCE_AMOUNT
        );


        /*
         * Selected month.
         */

        setValue(
            entryDateGiven,
            formatDateInput(
                availableDate
            )
        );


        /*
         * Default status.
         */

        setValue(
            entryStatus,
            "Released"
        );


        /*
         * Clear remarks.
         */

        setValue(
            entryRemarks,
            ""
        );


        /*
         * Keep frequency locked.
         */

        if (entryFrequency) {

            entryFrequency.value =
                MONTHLY_ALLOWANCE_FREQUENCY;


            entryFrequency.disabled =
                true;

        }


        /*
         * Keep amount locked.
         */

        if (entryAmount) {

            entryAmount.value =
                MONTHLY_ALLOWANCE_AMOUNT;


            entryAmount.readOnly =
                true;

        }


        /*
         * Date is selectable.
         */

        if (entryDateGiven) {

            const today =
                new Date();


            const currentMonthStart =
                createLocalDate(
                    today.getFullYear(),
                    today.getMonth(),
                    1
                );


            entryDateGiven.min =
                formatDateInput(
                    currentMonthStart
                );


            entryDateGiven.value =
                formatDateInput(
                    availableDate
                );


            entryDateGiven.readOnly =
                false;


            entryDateGiven.disabled =
                false;

        }


        /*
         * Display modal.
         */

        entryModal.classList.add(
            "active"
        );


        entryModal.setAttribute(
            "aria-hidden",
            "false"
        );


        document.body.classList.add(
            "allowance-modal-open"
        );

    }


    /* =====================================================
       CLOSE ALLOWANCE ENTRY MODAL
    ===================================================== */

    function closeAllowanceEntry() {

        if (!entryModal) {
            return;
        }


        entryModal.classList.remove(
            "active"
        );


        entryModal.setAttribute(
            "aria-hidden",
            "true"
        );


        document.body.classList.remove(
            "allowance-modal-open"
        );


        isSavingAllowance =
            false;


        if (saveAllowanceBtn) {

            saveAllowanceBtn.disabled =
                false;


            saveAllowanceBtn.innerHTML = `

                <i class="fa-solid fa-floppy-disk"></i>

                Save Allowance

            `;

        }

    }


    /* =====================================================
       ALLOWANCE DATE CHANGE
    ===================================================== */

    entryDateGiven?.addEventListener(
        "change",
        () => {

            if (!selectedScholar) {
                return;
            }


            const selectedDate =
                entryDateGiven.value;


            const validation =
                validateAllowanceDate(
                    selectedScholar,
                    selectedDate
                );


            if (!validation.valid) {

                showToast(
                    "Date Not Available",
                    validation.message
                );


                /*
                 * Restore automatically
                 * suggested date.
                 */

                const nextAllowanceDate =
                    calculateNextAllowanceDate(
                        selectedScholar
                    );


                let availableDate =
                    new Date(
                        nextAllowanceDate
                    );


                let safetyCounter = 0;


                while (
                    isMonthLocked(
                        selectedScholar,
                        availableDate
                    )
                    &&
                    safetyCounter < 120
                ) {

                    availableDate =
                        getNextMonthDate(
                            availableDate
                        );


                    safetyCounter++;

                }


                entryDateGiven.value =
                    formatDateInput(
                        availableDate
                    );

            }

        }
    );


    /* =====================================================
       SAVE ALLOWANCE
    ===================================================== */

    async function saveAllowance() {

        if (isSavingAllowance) {
            return;
        }


        if (!selectedScholar) {

            showToast(
                "Error",
                "No scholar selected."
            );

            return;

        }


        /*
         * System-controlled values.
         */

        const scholarId =
            String(
                entryScholar?.value ||

                selectedScholar.scholar_id ||

                ""
            ).trim();


        const frequency =
            MONTHLY_ALLOWANCE_FREQUENCY;


        const amount =
            MONTHLY_ALLOWANCE_AMOUNT;


        /*
         * Selected date.
         */

        const dateGiven =
            String(
                entryDateGiven?.value || ""
            ).trim();


        const dateParts =
            dateGiven.split("-");


        let dateObject = null;


        if (
            dateParts.length === 3
        ) {

            dateObject =
                createLocalDate(
                    Number(dateParts[0]),
                    Number(dateParts[1]) - 1,
                    Number(dateParts[2])
                );

        }


        const status =
            String(
                entryStatus?.value ||
                "Released"
            ).trim();


        const remarks =
            String(
                entryRemarks?.value ||
                ""
            ).trim();


        /* =================================================
           VALIDATION
        ================================================= */

        if (!scholarId) {

            showToast(
                "Validation Error",
                "Scholar ID is required."
            );

            return;

        }


        if (
            frequency !==
            MONTHLY_ALLOWANCE_FREQUENCY
        ) {

            showToast(
                "Validation Error",
                "Allowance frequency must be Monthly."
            );

            return;

        }


        if (
            amount !==
            MONTHLY_ALLOWANCE_AMOUNT
        ) {

            showToast(
                "Validation Error",
                "Monthly allowance amount must be ₱500."
            );

            return;

        }


        if (!dateGiven) {

            showToast(
                "Validation Error",
                "Please select an allowance date."
            );

            return;

        }


        const dateValidation =
            validateAllowanceDate(
                selectedScholar,
                dateGiven
            );


        if (!dateValidation.valid) {

            showToast(
                "Date Not Available",
                dateValidation.message
            );

            return;

        }


        dateObject =
            dateValidation.date;


        if (
            isMonthLocked(
                selectedScholar,
                dateObject
            )
        ) {

            showToast(
                "Month Locked",
                `${formatDate(dateObject)} is already recorded.`
            );

            return;

        }


        isSavingAllowance =
            true;


        if (saveAllowanceBtn) {

            saveAllowanceBtn.disabled =
                true;


            saveAllowanceBtn.innerHTML = `

                <i
                    class="fa-solid fa-spinner fa-spin"
                ></i>

                Saving...

            `;

        }


        try {

            const response =
                await fetch(
                    API.save,
                    {
                        method: "POST",

                        headers: {

                            "Content-Type":
                                "application/json",

                            "Accept":
                                "application/json"

                        },

                        body:
                            JSON.stringify({

                                scholar_id:
                                    scholarId,

                                frequency:
                                    MONTHLY_ALLOWANCE_FREQUENCY,

                                amount:
                                    MONTHLY_ALLOWANCE_AMOUNT,

                                date_given:
                                    dateGiven,

                                status:
                                    status ||
                                    "Released",

                                remarks:
                                    remarks

                            })

                    }
                );


            const data =
                await response.json();


            console.log(
                "Save allowance response:",
                data
            );


            if (
                !response.ok ||
                data.success === false
            ) {

                throw new Error(

                    data.message ||

                    `Unable to save allowance. HTTP ${response.status}`

                );

            }


            /*
             * Reload records so the newly saved
             * month immediately becomes locked.
             */

            await loadAllowanceRecords();


            /*
             * Refresh dashboard summary.
             */

            await loadSummary();


            /*
             * Close entry.
             */

            closeAllowanceEntry();


            /*
             * Success message.
             */

            showToast(
                "Allowance Saved",
                `${formatDate(dateGiven)} allowance has been recorded.`
            );


            /*
             * Open updated history.
             */

            await openAllowanceHistory(
                selectedScholar
            );

        }

        catch (error) {

            console.error(
                "Save allowance error:",
                error
            );


            showToast(
                "Save Failed",
                error.message ||
                "Unable to save the allowance record."
            );

        }

        finally {

            isSavingAllowance =
                false;


            if (saveAllowanceBtn) {

                saveAllowanceBtn.disabled =
                    false;


                saveAllowanceBtn.innerHTML = `

                    <i
                        class="fa-solid fa-floppy-disk"
                    ></i>

                    Save Allowance

                `;

            }

        }

    }


    /* =====================================================
       PROFILE EVENTS
    ===================================================== */

    closeProfileModalBtn?.addEventListener(
        "click",
        closeProfile
    );


    profileModal?.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                profileModal
            ) {

                closeProfile();

            }

        }
    );


    /* =====================================================
       HISTORY EVENTS
    ===================================================== */

    closeHistoryBtn?.addEventListener(
        "click",
        closeHistory
    );


    closeHistoryFooterBtn?.addEventListener(
        "click",
        closeHistory
    );


    historyModal?.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                historyModal
            ) {

                closeHistory();

            }

        }
    );


    /* =====================================================
       VIEW ALL ALLOWANCE RECORDS
    ===================================================== */

    viewAllowanceRecordBtn?.addEventListener(
        "click",
        () => {

            if (!selectedScholar) {
                return;
            }


            openAllowanceHistory(
                selectedScholar
            );

        }
    );


    /* =====================================================
       + ALLOWANCE
    ===================================================== */

    addAllowanceFromProfileBtn?.addEventListener(
        "click",
        () => {

            openAllowanceEntry();

        }
    );


    /* =====================================================
       ALLOWANCE ENTRY EVENTS
    ===================================================== */

    closeAllowanceEntryModalBtn?.addEventListener(
        "click",
        closeAllowanceEntry
    );


    cancelAllowanceEntryBtn?.addEventListener(
        "click",
        closeAllowanceEntry
    );


    entryModal?.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                entryModal
            ) {

                closeAllowanceEntry();

            }

        }
    );


    allowanceEntryForm?.addEventListener(
        "submit",
        event => {

            event.preventDefault();

            saveAllowance();

        }
    );


    if (
        saveAllowanceBtn &&
        !allowanceEntryForm
    ) {

        saveAllowanceBtn.addEventListener(
            "click",
            saveAllowance
        );

    }


    /* =====================================================
       ESC KEY
    ===================================================== */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key !== "Escape"
            ) {

                return;

            }


            /*
             * Individual record modal first.
             */

            const recordModal =
                document.getElementById(
                    "allowanceRecordModal"
                );


            if (
                recordModal?.classList.contains(
                    "active"
                )
            ) {

                closeAllowanceRecord();

                return;

            }


            /*
             * Allowance Months modal.
             */

            if (
                allowanceCalendarModal?.classList.contains(
                    "active"
                )
            ) {

                closeAllowanceMonths();

                return;

            }


            /*
             * Entry modal.
             */

            if (
                entryModal?.classList.contains(
                    "active"
                )
            ) {

                closeAllowanceEntry();

                return;

            }


            /*
             * Profile modal.
             */

            if (
                profileModal?.classList.contains(
                    "active"
                )
            ) {

                closeProfile();

                return;

            }


            /*
             * History modal.
             */

            if (
                historyModal?.classList.contains(
                    "active"
                )
            ) {

                closeHistory();

            }

        }
    );


    /* =====================================================
       EXPORT
    ===================================================== */

    exportBtn?.addEventListener(
        "click",
        () => {

            if (!allowanceRecords.length) {

                showToast(
                    "Export",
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
                    "Status"
                ]

            ];


            allowanceRecords.forEach(
                (
                    record,
                    index
                ) => {

                    const scholar =
                        findScholar(
                            getRecordScholarId(
                                record
                            )
                        );


                    rows.push([

                        index + 1,

                        getScholarName(
                            scholar
                        ),

                        scholar?.scholar_id ||

                        getRecordScholarId(
                            record
                        ),

                        record.frequency ||

                        "",

                        getRecordAmount(
                            record
                        ),

                        getRecordDate(
                            record
                        ),

                        record.status ||

                        ""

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
                                        ).replace(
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
                "allowance-records.csv";


            document.body.appendChild(
                link
            );


            link.click();


            link.remove();


            URL.revokeObjectURL(
                url
            );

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
            "JPIC.IDC ALLOWANCE MONITORING"
        );


        console.log(
            "DATABASE INITIALIZATION"
        );


        console.log(
            "======================================"
        );


        /*
         * STEP 1
         * Load scholars.
         */

        await loadScholars();


        /*
         * STEP 2
         * Load allowance records.
         */

        await loadAllowanceRecords();


        /*
         * STEP 3
         * Load dashboard summary.
         */

        await loadSummary();


        /*
         * STEP 4
         * Setup filters.
         */

        setupFilters();


        console.log(
            "Allowance monitoring initialized."
        );

    }


    initialize();

});