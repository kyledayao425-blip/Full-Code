/*=====================================================
            JPIC.IDC STAFF PORTAL
                GLOBAL MAIN.JS
=====================================================*/


/*=====================================================
                PAGE LOAD ANIMATION
=====================================================*/

window.addEventListener("load", () => {

    document.body.classList.add("page-loaded");

});


/*=====================================================
                SIDEBAR PAGE TRANSITION
=====================================================*/

/*=====================================================
                PAGE TRANSITIONS
=====================================================*/

document.querySelectorAll("a[href]").forEach(link => {

    const href = link.getAttribute("href");

    if (
        !href ||
        href === "#" ||
        href.startsWith("javascript") ||
        href.startsWith("http") ||
        link.classList.contains("logout")
    ) {
        return;
    }

    link.addEventListener("click", function (e) {

        e.preventDefault();

        document.body.classList.add("page-exit");

        setTimeout(() => {

            window.location.href = href;

        }, 300);

    });

});

/*=====================================================
                PROFILE DROPDOWN
=====================================================*/

const profileCard = document.getElementById("profileCard");
const profileMenu = document.getElementById("profileMenu");
const profileArrow = document.querySelector(".profile-arrow");

if (profileCard && profileMenu) {

    profileCard.addEventListener("click", function (e) {

        e.stopPropagation();

        profileMenu.classList.toggle("show");

        if (profileArrow) {

            profileArrow.classList.toggle("rotate");

        }

    });

    document.addEventListener("click", function () {

        profileMenu.classList.remove("show");

        if (profileArrow) {

            profileArrow.classList.remove("rotate");

        }

    });

}

/*=====================================================
                    LOGOUT
=====================================================*/

const logoutButton = document.querySelector(".logout");

if (logoutButton) {

    logoutButton.addEventListener("click", function (e) {

        e.preventDefault();

        if (confirm("Are you sure you want to log out?")) {

            document.body.classList.add("page-exit");

            setTimeout(() => {

                window.location.href = this.href;

            }, 300);

        }

    });

}


/*=====================================================
                SETTINGS BUTTON
=====================================================*/

const settingsButton = document.querySelector(".settings");

if (settingsButton) {

    settingsButton.addEventListener("click", () => {

        window.location.href = "staff-settings.html";

    });

}


/*=====================================================
                AUTO ACTIVE SIDEBAR
=====================================================*/

const currentPage = window.location.pathname.split("/").pop();

document.querySelectorAll(".menu li").forEach(item => {

    item.classList.remove("active");

});

document.querySelectorAll(".menu a").forEach(link => {

    if (link.getAttribute("href") === currentPage) {

        link.parentElement.classList.add("active");

    }

});


/*=====================================================
                SIDEBAR RIPPLE EFFECT
=====================================================*/

document.querySelectorAll(".menu a").forEach(button => {

    button.addEventListener("click", function (e) {

        const ripple = document.createElement("span");

        ripple.className = "ripple";

        const rect = this.getBoundingClientRect();

        ripple.style.left = (e.clientX - rect.left) + "px";
        ripple.style.top = (e.clientY - rect.top) + "px";

        this.appendChild(ripple);

        setTimeout(() => {

            ripple.remove();

        }, 600);

    });

});


/*=====================================================
                CARD HOVER EFFECT
=====================================================*/

document.querySelectorAll(".card").forEach(card => {

    card.addEventListener("mouseenter", () => {

        card.style.transform = "translateY(-6px)";

    });

    card.addEventListener("mouseleave", () => {

        card.style.transform = "";

    });

});


/*=====================================================
                TABLE ROW HOVER
=====================================================*/

document.querySelectorAll("tbody tr").forEach(row => {

    row.addEventListener("mouseenter", () => {

        row.style.background = "#F8FCF9";

    });

    row.addEventListener("mouseleave", () => {

        row.style.background = "";

    });

});


/*=====================================================
                AUTO CURRENT DATE
=====================================================*/

const dateSelect = document.querySelector(".date-box select");

if (dateSelect) {

    const today = new Date();

    const options = {

        month: "short",
        day: "numeric",
        year: "numeric"

    };

    dateSelect.innerHTML = `

        <option>

            ${today.toLocaleDateString("en-US", options)}

        </option>

    `;

}


/*=====================================================
                GLOBAL UTILITIES
=====================================================*/

/* Smooth Scroll */

document.documentElement.style.scrollBehavior = "smooth";


/* Disable Dragging Images */

document.querySelectorAll("img").forEach(img => {

    img.setAttribute("draggable", "false");

});


/*=====================================================
                CONSOLE LOG
=====================================================*/

console.log("========================================");
console.log(" JPIC.IDC Staff Portal Initialized");
console.log(" Global main.js Loaded Successfully");
console.log("========================================");