/* =========================================================
   JPIC.IDC
   ADMIN USER MANAGEMENT
   DATABASE CONNECTED JAVASCRIPT
========================================================= */

console.log("JPIC.IDC admin-users.js loaded");


/* =========================================================
   API
========================================================= */

const USER_API = "../php/admin-users.php";


/* =========================================================
   STATE
========================================================= */

let users = [];

let filteredUsers = [];

let currentPage = 1;

const rowsPerPage = 10;

let selectedUser = null;

let editingUserId = null;


/* =========================================================
   DOM ELEMENTS
========================================================= */

const tableBody =
    document.getElementById("tableBody");

const usersEmpty =
    document.getElementById("usersEmpty");

const searchInput =
    document.getElementById("searchInput");

const roleFilter =
    document.getElementById("roleFilter");

const statusFilter =
    document.getElementById("statusFilter");

const filterBtn =
    document.getElementById("filterBtn");

const filterPanel =
    document.getElementById("filterPanel");

const clearFilters =
    document.getElementById("clearFilters");

const addUserBtn =
    document.getElementById("addUserBtn");

const userForm =
    document.getElementById("userForm");

const drawerOverlay =
    document.getElementById("drawerOverlay");

const userDrawer =
    document.getElementById("userDrawer");

const closeDrawer =
    document.getElementById("closeDrawer");

const cancelUser =
    document.getElementById("cancelUser");

const togglePassword =
    document.getElementById("togglePassword");

const userPassword =
    document.getElementById("userPassword");

const userActionMenu =
    document.getElementById("userActionMenu");

const totalUsers =
    document.getElementById("totalUsers");

const staffUsers =
    document.getElementById("staffUsers");

const adminUsers =
    document.getElementById("adminUsers");

const tableSummary =
    document.getElementById("tableSummary");

const pagination =
    document.querySelector(".pagination");

const userDate =
    document.getElementById("userDate");


/* =========================================================
   FORM ELEMENTS
========================================================= */

const profileType =
    document.getElementById("profileType");

const fullName =
    document.getElementById("fullName");

const email =
    document.getElementById("email");

const contact =
    document.getElementById("contact");

const birthdate =
    document.getElementById("birthdate");

const gender =
    document.getElementById("gender");

const username =
    document.getElementById("username");

const role =
    document.getElementById("role");

const university =
    document.getElementById("university");

const program =
    document.getElementById("program");

const workerId =
    document.getElementById("workerId");


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", function () {

    console.log("Initializing JPIC.IDC User Management");

    initializeDate();

    initializeFilters();

    initializeDrawer();

    initializePasswordToggle();

    initializeActionMenu();

    initializePagination();

    prepareFormFields();

    loadUsers();

});


/* =========================================================
   DATE
========================================================= */

function initializeDate() {

    if (!userDate) {
        return;
    }

    const today =
        new Date();

    const year =
        today.getFullYear();

    const month =
        String(today.getMonth() + 1)
            .padStart(2, "0");

    const day =
        String(today.getDate())
            .padStart(2, "0");

    userDate.value =
        `${year}-${month}-${day}`;
}


/* =========================================================
   PREPARE FORM FIELDS
========================================================= */

/*
   The current HTML contains several fields that are not
   currently stored inside user_accounts.

   We keep them visually available, but prevent them from
   blocking the form because they are not database fields.
*/

function prepareFormFields() {

    const fieldsNotInDatabase = [

        profileType,
        email,
        contact,
        birthdate,
        gender,
        university,
        program,
        workerId

    ];

    fieldsNotInDatabase.forEach(function (field) {

        if (field) {

            field.required = false;

        }

    });

}


/* =========================================================
   LOAD USERS
========================================================= */

async function loadUsers() {

    try {

        const response =
            await fetch(
                `${USER_API}?action=list`,
                {
                    method: "GET",
                    cache: "no-store"
                }
            );

        const text =
            await response.text();

        let result;

        try {

            result =
                JSON.parse(text);

        } catch (error) {

            console.error(
                "Invalid JSON returned by admin-users.php:",
                text
            );

            throw new Error(
                "The server returned an invalid response."
            );

        }


        if (!result.success) {

            throw new Error(
                result.message ||
                "Unable to load users."
            );

        }


        /*
           The correct user API returns:

           {
               success: true,
               users: [...]
           }

           This fallback also supports:

           {
               success: true,
               data: [...]
           }

           but only if the returned records actually look
           like user account records.
        */

        let loadedUsers = [];

        if (Array.isArray(result.users)) {

            loadedUsers =
                result.users;

        } else if (Array.isArray(result.data)) {

            loadedUsers =
                result.data.filter(function (item) {

                    return (
                        item &&
                        (
                            "username" in item ||
                            "full_name" in item ||
                            "role" in item
                        )
                    );

                });

        }


        users =
            loadedUsers.map(normalizeUser);


        filteredUsers =
            [...users];


        currentPage = 1;


        updateStatistics();

        applyFilters();


        console.log(
            "Users loaded:",
            users
        );


    } catch (error) {

        console.error(
            "Load users error:",
            error
        );


        users = [];

        filteredUsers = [];


        updateStatistics();

        renderUsers();


        showMessage(
            error.message ||
            "Unable to load user accounts.",
            "error"
        );

    }

}


/* =========================================================
   NORMALIZE USER
========================================================= */

function normalizeUser(user) {

    return {

        id:
            Number(user.id || 0),

        username:
            user.username || "",

        full_name:
            user.full_name || "",

        role:
            normalizeRole(user.role),

        status:
            normalizeStatus(user.status),

        created_at:
            user.created_at || null,

        last_login:
            user.last_login || null

    };

}


/* =========================================================
   NORMALIZE ROLE
========================================================= */

function normalizeRole(value) {

    const roleValue =
        String(value || "")
            .trim()
            .toLowerCase();


    if (
        roleValue === "admin" ||
        roleValue === "administrator"
    ) {

        return "Administrator";

    }


    if (roleValue === "staff") {

        return "Staff";

    }


    return value || "";

}


/* =========================================================
   NORMALIZE STATUS
========================================================= */

function normalizeStatus(value) {

    const statusValue =
        String(value || "")
            .trim()
            .toLowerCase();


    if (statusValue === "active") {

        return "Active";

    }


    if (statusValue === "inactive") {

        return "Inactive";

    }


    return value || "Active";

}


/* =========================================================
   UPDATE STATISTICS
========================================================= */

function updateStatistics() {

    const total =
        users.length;


    const staff =
        users.filter(function (user) {

            return (
                normalizeRole(user.role) ===
                "Staff"
            );

        }).length;


    const administrators =
        users.filter(function (user) {

            return (
                normalizeRole(user.role) ===
                "Administrator"
            );

        }).length;


    if (totalUsers) {

        totalUsers.textContent =
            total;

    }


    if (staffUsers) {

        staffUsers.textContent =
            staff;

    }


    if (adminUsers) {

        adminUsers.textContent =
            administrators;

    }

}


/* =========================================================
   FILTER INITIALIZATION
========================================================= */

function initializeFilters() {

    if (searchInput) {

        searchInput.addEventListener(
            "input",
            function () {

                currentPage = 1;

                applyFilters();

            }
        );

    }


    if (roleFilter) {

        roleFilter.addEventListener(
            "change",
            function () {

                currentPage = 1;

                applyFilters();

            }
        );

    }


    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            function () {

                currentPage = 1;

                applyFilters();

            }
        );

    }


    if (filterBtn) {

        filterBtn.addEventListener(
            "click",
            function () {

                if (!filterPanel) {
                    return;
                }

                filterPanel.classList.toggle(
                    "show"
                );

            }
        );

    }


    if (clearFilters) {

        clearFilters.addEventListener(
            "click",
            function () {

                if (searchInput) {

                    searchInput.value =
                        "";

                }


                if (roleFilter) {

                    roleFilter.value =
                        "all";

                }


                if (statusFilter) {

                    statusFilter.value =
                        "all";

                }


                currentPage = 1;

                applyFilters();

            }
        );

    }

}


/* =========================================================
   APPLY FILTERS
========================================================= */

function applyFilters() {

    const search =
        searchInput
            ? searchInput.value
                .trim()
                .toLowerCase()
            : "";


    const selectedRole =
        roleFilter
            ? roleFilter.value
            : "all";


    const selectedStatus =
        statusFilter
            ? statusFilter.value
            : "all";


    filteredUsers =
        users.filter(function (user) {

            const fullNameValue =
                String(
                    user.full_name || ""
                ).toLowerCase();


            const usernameValue =
                String(
                    user.username || ""
                ).toLowerCase();


            const roleValue =
                String(
                    user.role || ""
                ).toLowerCase();


            const statusValue =
                String(
                    user.status || ""
                ).toLowerCase();


            const idValue =
                String(
                    user.id || ""
                ).toLowerCase();


            const assignedArea =
                getAssignedArea(user)
                    .toLowerCase();


            const matchesSearch =
                search === "" ||
                fullNameValue.includes(search) ||
                usernameValue.includes(search) ||
                roleValue.includes(search) ||
                statusValue.includes(search) ||
                idValue.includes(search) ||
                assignedArea.includes(search);


            const matchesRole =
                selectedRole === "all" ||
                user.role === selectedRole;


            const matchesStatus =
                selectedStatus === "all" ||
                user.status === selectedStatus;


            return (
                matchesSearch &&
                matchesRole &&
                matchesStatus
            );

        });


    renderUsers();

}


/* =========================================================
   ASSIGNED AREA
========================================================= */

/*
   The current user_accounts table does not have an
   assigned_area column.

   Therefore we use a display-only value.
*/

function getAssignedArea(user) {

    if (
        normalizeRole(user.role) ===
        "Administrator"
    ) {

        return "System Administration";

    }


    if (
        normalizeRole(user.role) ===
        "Staff"
    ) {

        return "Staff Personnel";

    }


    return "System Personnel";

}


/* =========================================================
   RENDER USERS
========================================================= */

function renderUsers() {

    if (!tableBody) {
        return;
    }


    tableBody.innerHTML =
        "";


    const total =
        filteredUsers.length;


    if (total === 0) {

        if (usersEmpty) {

            usersEmpty.style.display =
                "flex";

        }


        if (tableSummary) {

            tableSummary.textContent =
                "Showing 0 Entries";

        }


        updatePagination(
            0
        );

        return;

    }


    if (usersEmpty) {

        usersEmpty.style.display =
            "none";

    }


    const totalPages =
        Math.ceil(
            total / rowsPerPage
        );


    if (
        currentPage >
        totalPages
    ) {

        currentPage =
            totalPages;

    }


    const startIndex =
        (
            currentPage - 1
        ) * rowsPerPage;


    const endIndex =
        Math.min(
            startIndex +
            rowsPerPage,
            total
        );


    const pageUsers =
        filteredUsers.slice(
            startIndex,
            endIndex
        );


    pageUsers.forEach(function (user) {

        const row =
            createUserRow(user);

        tableBody.appendChild(row);

    });


    if (tableSummary) {

        tableSummary.textContent =
            `Showing ${startIndex + 1} to ${endIndex} of ${total} Entries`;

    }


    updatePagination(
        totalPages
    );

}


/* =========================================================
   CREATE USER ROW
========================================================= */

function createUserRow(user) {

    const tr =
        document.createElement("tr");


    tr.dataset.role =
        user.role;


    tr.dataset.status =
        user.status;


    tr.dataset.userId =
        user.id;


    const roleClass =
        normalizeRole(user.role)
            .toLowerCase() ===
        "staff"
            ? "staff"
            : "administrator";


    const statusClass =
        normalizeStatus(user.status)
            .toLowerCase() ===
        "active"
            ? "active"
            : "inactive";


    const lastLogin =
        formatDateTime(
            user.last_login
        );


    tr.innerHTML = `

        <td>

            <div class="user-profile-cell">

                <img
                    src="../image/sample Profile.webp"
                    alt="${escapeHTML(user.full_name)}"
                    onerror="this.style.display='none';"
                >

                <div>

                    <strong>
                        ${escapeHTML(
                            user.full_name ||
                            user.username
                        )}
                    </strong>

                    <span>
                        ID-${String(user.id).padStart(4, "0")}
                    </span>

                </div>

            </div>

        </td>


        <td>

            <span class="role-badge ${roleClass}">

                ${escapeHTML(user.role)}

            </span>

        </td>


        <td>

            ${escapeHTML(
                getAssignedArea(user)
            )}

        </td>


        <td>

            <span class="status-badge ${statusClass}">

                <i class="fa-solid fa-circle"></i>

                ${escapeHTML(user.status)}

            </span>

        </td>


        <td>

            ${escapeHTML(lastLogin)}

        </td>


        <td>

            <button
                class="user-action"
                type="button"
                aria-label="User actions"
                data-user-id="${user.id}">

                <i class="fa-solid fa-ellipsis-vertical"></i>

            </button>

        </td>

    `;


    return tr;

}


/* =========================================================
   ACTION MENU
========================================================= */

function initializeActionMenu() {

    document.addEventListener(
        "click",
        function (event) {

            const actionButton =
                event.target.closest(
                    ".user-action"
                );


            if (actionButton) {

                event.stopPropagation();


                const userId =
                    Number(
                        actionButton.dataset.userId
                    );


                selectedUser =
                    users.find(function (user) {

                        return (
                            Number(user.id) ===
                            userId
                        );

                    });


                if (!selectedUser) {

                    return;

                }


                openActionMenu(
                    actionButton
                );


                return;

            }


            const actionItem =
                event.target.closest(
                    "#userActionMenu button"
                );


            if (actionItem) {

                const action =
                    actionItem.dataset.action;


                handleUserAction(
                    action
                );


                return;

            }


            if (
                userActionMenu &&
                !event.target.closest(
                    ".user-action-menu"
                )
            ) {

                closeActionMenu();

            }

        }
    );

}


/* =========================================================
   OPEN ACTION MENU
========================================================= */

function openActionMenu(button) {

    if (!userActionMenu) {
        return;
    }


    const rect =
        button.getBoundingClientRect();


    userActionMenu.style.position =
        "fixed";


    userActionMenu.style.left =
        `${rect.right - 180}px`;


    userActionMenu.style.top =
        `${rect.bottom + 6}px`;


    userActionMenu.style.display =
        "block";

}


/* =========================================================
   CLOSE ACTION MENU
========================================================= */

function closeActionMenu() {

    if (!userActionMenu) {
        return;
    }


    userActionMenu.style.display =
        "none";

}


/* =========================================================
   HANDLE USER ACTION
========================================================= */

function handleUserAction(action) {

    if (!selectedUser) {

        return;

    }


    closeActionMenu();


    if (action === "view") {

        viewUser(
            selectedUser
        );

        return;

    }


    if (action === "edit") {

        editUser(
            selectedUser
        );

        return;

    }


    if (action === "delete") {

        deleteUser(
            selectedUser
        );

        return;

    }

}


/* =========================================================
   VIEW USER
========================================================= */

function viewUser(user) {

    const message =

        `Name: ${user.full_name || "N/A"}\n` +
        `Username: ${user.username || "N/A"}\n` +
        `Role: ${user.role || "N/A"}\n` +
        `Status: ${user.status || "N/A"}\n` +
        `Created: ${formatDateTime(user.created_at)}\n` +
        `Last Login: ${formatDateTime(user.last_login)}`;


    alert(message);

}


/* =========================================================
   DRAWER INITIALIZATION
========================================================= */

function initializeDrawer() {

    if (addUserBtn) {

        addUserBtn.addEventListener(
            "click",
            function () {

                console.log(
                    "Add User clicked"
                );

                openUserDrawer();

            }
        );

    }


    if (closeDrawer) {

        closeDrawer.addEventListener(
            "click",
            function () {

                closeUserDrawer();

            }
        );

    }


    if (cancelUser) {

        cancelUser.addEventListener(
            "click",
            function () {

                closeUserDrawer();

            }
        );

    }


    if (drawerOverlay) {

        drawerOverlay.addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    drawerOverlay
                ) {

                    closeUserDrawer();

                }

            }
        );

    }


    if (userForm) {

        userForm.addEventListener(
            "submit",
            handleUserSubmit
        );

    }

}


/* =========================================================
   OPEN USER DRAWER
========================================================= */

function openUserDrawer() {

    if (!drawerOverlay) {

        console.error(
            "drawerOverlay not found."
        );

        return;

    }


    if (!userDrawer) {

        console.error(
            "userDrawer not found."
        );

        return;

    }


    drawerOverlay.classList.add(
        "show"
    );


    userDrawer.classList.add(
        "show"
    );


    /*
       Inline fallback makes sure the drawer appears
       even if the existing CSS has a different
       transform/visibility rule.
    */

    drawerOverlay.style.visibility =
        "visible";

    drawerOverlay.style.opacity =
        "1";

    drawerOverlay.style.pointerEvents =
        "auto";

    userDrawer.style.transform =
        "translateX(0)";


    document.body.classList.add(
        "drawer-open"
    );


    closeActionMenu();

}


/* =========================================================
   CLOSE USER DRAWER
========================================================= */

function closeUserDrawer() {

    if (!drawerOverlay) {
        return;
    }


    if (userDrawer) {

        userDrawer.classList.remove(
            "show"
        );

        userDrawer.style.transform =
            "";

    }


    drawerOverlay.classList.remove(
        "show"
    );


    drawerOverlay.style.visibility =
        "";

    drawerOverlay.style.opacity =
        "";

    drawerOverlay.style.pointerEvents =
        "";


    document.body.classList.remove(
        "drawer-open"
    );


    editingUserId =
        null;


    resetUserForm();

}


/* =========================================================
   RESET FORM
========================================================= */

function resetUserForm() {

    if (!userForm) {
        return;
    }


    userForm.reset();


    editingUserId =
        null;


    const drawerTitle =
        userDrawer
            ? userDrawer.querySelector(
                ".drawer-header h2"
            )
            : null;


    const drawerDescription =
        userDrawer
            ? userDrawer.querySelector(
                ".drawer-header p"
            )
            : null;


    const saveButton =
        userDrawer
            ? userDrawer.querySelector(
                ".drawer-save"
            )
            : null;


    if (drawerTitle) {

        drawerTitle.textContent =
            "Add New Profile";

    }


    if (drawerDescription) {

        drawerDescription.textContent =
            "Create a new authorized system user.";

    }


    if (saveButton) {

        saveButton.innerHTML =
            `
            <i class="fa-solid fa-check"></i>
            Save Profile
            `;

    }


    if (userPassword) {

        userPassword.required =
            true;

        userPassword.type =
            "password";

    }


    if (togglePassword) {

        togglePassword.innerHTML =
            `
            <i class="fa-regular fa-eye"></i>
            `;

    }

}


/* =========================================================
   EDIT USER
========================================================= */

function editUser(user) {

    if (!user) {
        return;
    }


    editingUserId =
        Number(user.id);


    if (fullName) {

        fullName.value =
            user.full_name || "";

    }


    if (username) {

        username.value =
            user.username || "";

    }


    if (role) {

        role.value =
            user.role || "";

    }


    if (profileType) {

        profileType.value =
            user.role || "";

    }


    /*
       Password is optional when editing.
    */

    if (userPassword) {

        userPassword.value =
            "";

        userPassword.required =
            false;

        userPassword.placeholder =
            "Leave blank to keep current password";

    }


    const drawerTitle =
        userDrawer
            ? userDrawer.querySelector(
                ".drawer-header h2"
            )
            : null;


    const drawerDescription =
        userDrawer
            ? userDrawer.querySelector(
                ".drawer-header p"
            )
            : null;


    const saveButton =
        userDrawer
            ? userDrawer.querySelector(
                ".drawer-save"
            )
            : null;


    if (drawerTitle) {

        drawerTitle.textContent =
            "Edit User Profile";

    }


    if (drawerDescription) {

        drawerDescription.textContent =
            "Update the selected system user account.";

    }


    if (saveButton) {

        saveButton.innerHTML =
            `
            <i class="fa-solid fa-check"></i>
            Save Changes
            `;

    }


    openUserDrawer();

}


/* =========================================================
   SUBMIT USER
========================================================= */

async function handleUserSubmit(event) {

    event.preventDefault();


    if (!fullName ||
        !username ||
        !role) {

        showMessage(
            "Required user fields are missing.",
            "error"
        );

        return;

    }


    const fullNameValue =
        fullName.value.trim();


    const usernameValue =
        username.value.trim();


    const roleValue =
        role.value;


    const passwordValue =
        userPassword
            ? userPassword.value
            : "";


    if (
        fullNameValue === "" ||
        usernameValue === "" ||
        roleValue === ""
    ) {

        showMessage(
            "Please complete the required fields.",
            "error"
        );

        return;

    }


    /*
       Password is required only for CREATE.
    */

    if (
        editingUserId === null &&
        passwordValue === ""
    ) {

        showMessage(
            "Please enter a password.",
            "error"
        );

        return;

    }


    const formData =
        new FormData();


    if (editingUserId !== null) {

        formData.append(
            "action",
            "update"
        );

        formData.append(
            "id",
            editingUserId
        );

    } else {

        formData.append(
            "action",
            "create"
        );

    }


    /*
       Only fields that actually exist in
       user_accounts are sent to PHP.
    */

    formData.append(
        "username",
        usernameValue
    );


    formData.append(
        "full_name",
        fullNameValue
    );


    formData.append(
        "role",
        roleValue
    );


    /*
       Current form does not have a status
       control, so new/updated accounts remain Active.
    */

    formData.append(
        "status",
        "Active"
    );


    if (
        editingUserId === null ||
        passwordValue !== ""
    ) {

        formData.append(
            "password",
            passwordValue
        );

    }


    try {

        setSaveButtonLoading(
            true
        );


        const response =
            await fetch(
                USER_API,
                {
                    method: "POST",
                    body: formData
                }
            );


        const text =
            await response.text();


        let result;

        try {

            result =
                JSON.parse(text);

        } catch (error) {

            console.error(
                "Invalid PHP response:",
                text
            );

            throw new Error(
                "The server returned an invalid response."
            );

        }


        if (!result.success) {

            throw new Error(
                result.message ||
                "Unable to save user account."
            );

        }


        showMessage(
            result.message ||
            "User account saved successfully.",
            "success"
        );


        closeUserDrawer();


        await loadUsers();


    } catch (error) {

        console.error(
            "Save user error:",
            error
        );


        showMessage(
            error.message ||
            "Unable to save user account.",
            "error"
        );

    } finally {

        setSaveButtonLoading(
            false
        );

    }

}


/* =========================================================
   SAVE BUTTON LOADING
========================================================= */

function setSaveButtonLoading(isLoading) {

    const saveButton =
        userDrawer
            ? userDrawer.querySelector(
                ".drawer-save"
            )
            : null;


    if (!saveButton) {
        return;
    }


    if (isLoading) {

        saveButton.disabled =
            true;

        saveButton.innerHTML =
            `
            <i class="fa-solid fa-spinner fa-spin"></i>
            Saving...
            `;

    } else {

        saveButton.disabled =
            false;


        if (editingUserId !== null) {

            saveButton.innerHTML =
                `
                <i class="fa-solid fa-check"></i>
                Save Changes
                `;

        } else {

            saveButton.innerHTML =
                `
                <i class="fa-solid fa-check"></i>
                Save Profile
                `;

        }

    }

}


/* =========================================================
   DELETE USER
========================================================= */

async function deleteUser(user) {

    if (!user) {
        return;
    }


    const confirmed =
        confirm(
            `Are you sure you want to delete the account for "${user.full_name || user.username}"?`
        );


    if (!confirmed) {
        return;
    }


    const formData =
        new FormData();


    formData.append(
        "action",
        "delete"
    );


    formData.append(
        "id",
        user.id
    );


    try {

        const response =
            await fetch(
                USER_API,
                {
                    method: "POST",
                    body: formData
                }
            );


        const text =
            await response.text();


        let result;

        try {

            result =
                JSON.parse(text);

        } catch (error) {

            console.error(
                "Invalid PHP response:",
                text
            );

            throw new Error(
                "The server returned an invalid response."
            );

        }


        if (!result.success) {

            throw new Error(
                result.message ||
                "Unable to delete user account."
            );

        }


        showMessage(
            result.message ||
            "User account deleted successfully.",
            "success"
        );


        await loadUsers();


    } catch (error) {

        console.error(
            "Delete user error:",
            error
        );


        showMessage(
            error.message ||
            "Unable to delete user account.",
            "error"
        );

    }

}


/* =========================================================
   PASSWORD TOGGLE
========================================================= */

function initializePasswordToggle() {

    if (
        !togglePassword ||
        !userPassword
    ) {

        return;

    }


    togglePassword.addEventListener(
        "click",
        function () {

            const isPassword =
                userPassword.type ===
                "password";


            userPassword.type =
                isPassword
                    ? "text"
                    : "password";


            togglePassword.innerHTML =
                isPassword
                    ?
                    `
                    <i class="fa-regular fa-eye-slash"></i>
                    `
                    :
                    `
                    <i class="fa-regular fa-eye"></i>
                    `;

        }
    );

}


/* =========================================================
   PAGINATION
========================================================= */

function initializePagination() {

    if (!pagination) {
        return;
    }


    pagination.addEventListener(
        "click",
        function (event) {

            const button =
                event.target.closest(
                    "button"
                );


            if (!button) {
                return;
            }


            const page =
                button.dataset.page;


            const totalPages =
                Math.max(
                    1,
                    Math.ceil(
                        filteredUsers.length /
                        rowsPerPage
                    )
                );


            if (page === "prev") {

                if (
                    currentPage >
                    1
                ) {

                    currentPage--;

                }

            } else if (page === "next") {

                if (
                    currentPage <
                    totalPages
                ) {

                    currentPage++;

                }

            } else {

                const selectedPage =
                    Number(page);


                if (
                    selectedPage >= 1 &&
                    selectedPage <= totalPages
                ) {

                    currentPage =
                        selectedPage;

                }

            }


            renderUsers();

        }
    );

}


/* =========================================================
   UPDATE PAGINATION
========================================================= */

function updatePagination(totalPages) {

    if (!pagination) {
        return;
    }


    const buttons =
        pagination.querySelectorAll(
            "button"
        );


    buttons.forEach(function (button) {

        const page =
            button.dataset.page;


        button.classList.remove(
            "active"
        );


        button.disabled =
            false;


        if (page === "prev") {

            button.disabled =
                currentPage <= 1;

            return;

        }


        if (page === "next") {

            button.disabled =
                currentPage >= totalPages;

            return;

        }


        const pageNumber =
            Number(page);


        if (
            pageNumber >
            totalPages
        ) {

            button.style.display =
                "none";

        } else {

            button.style.display =
                "";

        }


        if (
            pageNumber ===
            currentPage
        ) {

            button.classList.add(
                "active"
            );

        }

    });

}


/* =========================================================
   FORMAT DATE / TIME
========================================================= */

function formatDateTime(value) {

    if (
        !value ||
        value === "0000-00-00 00:00:00"
    ) {

        return "Never";

    }


    const date =
        new Date(
            String(value)
                .replace(" ", "T")
        );


    if (
        Number.isNaN(
            date.getTime()
        )
    ) {

        return value;

    }


    return date.toLocaleDateString(
        "en-US",
        {
            month: "short",
            day: "numeric",
            year: "numeric"
        }
    ) +
    " · " +
    date.toLocaleTimeString(
        "en-US",
        {
            hour: "numeric",
            minute: "2-digit"
        }
    );

}


/* =========================================================
   ESCAPE HTML
========================================================= */

function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

}


/* =========================================================
   MESSAGE
========================================================= */

function showMessage(
    message,
    type = "success"
) {

    /*
       Use the existing browser alert for now.
       This avoids changing your existing CSS/UI.
    */

    if (type === "error") {

        alert(
            "Error: " + message
        );

    } else {

        alert(
            message
        );

    }

}


/* =========================================================
   WINDOW RESIZE
========================================================= */

window.addEventListener(
    "resize",
    function () {

        closeActionMenu();

    }
);


/* =========================================================
   FINAL
========================================================= */

console.log(
    "JPIC.IDC Admin User Management initialized."
);