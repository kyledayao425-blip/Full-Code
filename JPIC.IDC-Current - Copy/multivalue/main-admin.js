/*=====================================================
        JPIC.IDC ADMIN PORTAL
        ADMIN MAIN.JS
======================================================*/


/*=====================================================
        DOM READY
======================================================*/

document.addEventListener("DOMContentLoaded", () => {


    /*=================================================
                    INITIALIZATION
    =================================================*/

    initializePage();

    initializePageTransition();

    initializeSidebar();

    initializeProfileDropdown();

    initializeLogout();

    initializeDate();

    initializeNotification();

    initializeProfileButton();

    initializeSidebarRipple();

    initializeHoverEffects();

    initializeImages();


    /*=================================================
                    GLOBAL UTILITIES
    =================================================*/

    document.documentElement.style.scrollBehavior = "smooth";


    /*=================================================
                    GLOBAL LOG
    =================================================*/

    console.log("====================================");
    console.log("JPIC.IDC Admin Portal Initialized");
    console.log("admin-main.js Loaded Successfully");
    console.log("====================================");

});


/*=====================================================
                PAGE INITIALIZATION
======================================================*/

function initializePage() {

    /*
        The new global CSS keeps the body visible
        by default.

        We only remove any old transition class
        that might still exist from another page.
    */

    document.body.classList.remove("page-exit");

}


/*=====================================================
                PAGE TRANSITION
======================================================*/

function initializePageTransition() {

    const links =
        document.querySelectorAll(
            'a[href]'
        );


    links.forEach(link => {

        link.addEventListener("click", function(event) {

            const href =
                this.getAttribute("href");


            /*-----------------------------------------
                    IGNORE INVALID LINKS
            -----------------------------------------*/

            if (
                !href ||
                href === "#" ||
                href.startsWith("javascript:") ||
                href.startsWith("http://") ||
                href.startsWith("https://") ||
                href.startsWith("mailto:") ||
                href.startsWith("tel:") ||
                href.startsWith("#") ||
                this.classList.contains("logout")
            ) {

                return;

            }


            /*-----------------------------------------
                    IGNORE DOWNLOAD LINKS
            -----------------------------------------*/

            if (
                this.hasAttribute("download")
            ) {

                return;

            }


            /*-----------------------------------------
                    IGNORE NEW TAB LINKS
            -----------------------------------------*/

            if (
                this.target === "_blank"
            ) {

                return;

            }


            /*-----------------------------------------
                    IGNORE SAME PAGE
            -----------------------------------------*/

            const currentURL =
                window.location.href;


            const targetURL =
                new URL(
                    href,
                    window.location.href
                );


            if (
                targetURL.href === currentURL
            ) {

                return;

            }


            /*-----------------------------------------
                    START TRANSITION
            -----------------------------------------*/

            event.preventDefault();


            document.body.classList.add(
                "page-exit"
            );


            setTimeout(() => {

                window.location.href =
                    targetURL.href;

            }, 250);

        });

    });

}


/*=====================================================
                SIDEBAR ACTIVE MENU
======================================================*/

function initializeSidebar() {

    const menuLinks =
        document.querySelectorAll(
            ".sidebar-menu a"
        );


    if (!menuLinks.length) {

        return;

    }


    /*
        Get only the current filename.
        Example:

        /admin/admin-dashboard.html
        becomes:

        admin-dashboard.html
    */

    let currentPage =
        window.location.pathname
            .split("/")
            .pop();


    /*
        If the URL doesn't contain a filename,
        use the dashboard as default.
    */

    if (!currentPage) {

        currentPage =
            "admin-dashboard.html";

    }


    menuLinks.forEach(link => {

        const href =
            link.getAttribute("href");


        if (!href) {

            return;

        }


        const linkPage =
            href
                .split("?")[0]
                .split("#")[0]
                .split("/")
                .pop();


        link.classList.remove("active");


        if (
            linkPage === currentPage
        ) {

            link.classList.add("active");

        }

    });

}


/*=====================================================
                PROFILE DROPDOWN
======================================================*/

function initializeProfileDropdown() {

    const profileCard =
        document.getElementById(
            "profileDropdown"
        );


    const profileMenu =
        document.getElementById(
            "profileMenu"
        );


    const profileArrow =
        profileCard
            ? profileCard.querySelector(".arrow")
            : null;


    if (
        !profileCard ||
        !profileMenu
    ) {

        return;

    }


    /*-----------------------------------------------
                OPEN / CLOSE
    ------------------------------------------------*/

    profileCard.addEventListener(
        "click",
        function(event) {

            /*
                Prevent the document click listener
                from immediately closing the menu.
            */

            event.stopPropagation();


            const isOpen =
                profileMenu.classList.contains(
                    "show"
                );


            if (isOpen) {

                closeProfileMenu();

            } else {

                openProfileMenu();

            }

        }
    );


    /*-----------------------------------------------
                MENU CLICK
    ------------------------------------------------*/

    profileMenu.addEventListener(
        "click",
        function(event) {

            /*
                Keep clicks inside the menu
                from triggering the outside-click
                listener.
            */

            event.stopPropagation();

        }
    );


    /*-----------------------------------------------
                OUTSIDE CLICK
    ------------------------------------------------*/

    document.addEventListener(
        "click",
        function() {

            closeProfileMenu();

        }
    );


    /*-----------------------------------------------
                ESCAPE KEY
    ------------------------------------------------*/

    document.addEventListener(
        "keydown",
        function(event) {

            if (
                event.key === "Escape"
            ) {

                closeProfileMenu();

            }

        }
    );


    function openProfileMenu() {

        profileMenu.classList.add(
            "show"
        );


        if (profileArrow) {

            profileArrow.classList.add(
                "rotate"
            );

        }

    }


    function closeProfileMenu() {

        profileMenu.classList.remove(
            "show"
        );


        if (profileArrow) {

            profileArrow.classList.remove(
                "rotate"
            );

        }

    }

}


/*=====================================================
                    LOGOUT
======================================================*/

function initializeLogout() {

    const logoutLinks =
        document.querySelectorAll(
            ".logout"
        );


    if (!logoutLinks.length) {

        return;

    }


    logoutLinks.forEach(logout => {

        logout.addEventListener(
            "click",
            function(event) {

                event.preventDefault();


                const destination =
                    this.getAttribute("href");


                /*
                    Simple confirmation before
                    leaving the Admin Portal.
                */

                const confirmed =
                    window.confirm(
                        "Are you sure you want to log out?"
                    );


                if (!confirmed) {

                    return;

                }


                /*
                    Close profile menu.
                */

                const profileMenu =
                    document.getElementById(
                        "profileMenu"
                    );


                const profileArrow =
                    document.querySelector(
                        ".admin-profile .arrow"
                    );


                if (profileMenu) {

                    profileMenu.classList.remove(
                        "show"
                    );

                }


                if (profileArrow) {

                    profileArrow.classList.remove(
                        "rotate"
                    );

                }


                /*
                    Page transition.
                */

                document.body.classList.add(
                    "page-exit"
                );


                setTimeout(() => {

                    window.location.href =
                        destination;

                }, 250);

            }
        );

    });

}


/*=====================================================
                    AUTO DATE
======================================================*/

function initializeDate() {

    const dateInputs =
        document.querySelectorAll(
            ".calendar input[type='date']"
        );


    if (!dateInputs.length) {

        return;

    }


    const today =
        new Date();


    const yyyy =
        today.getFullYear();


    const mm =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");


    const dd =
        String(
            today.getDate()
        ).padStart(2, "0");


    const formattedDate =
        `${yyyy}-${mm}-${dd}`;


    dateInputs.forEach(input => {

        /*
            Only set today's date when
            there isn't already a value.
        */

        if (!input.value) {

            input.value =
                formattedDate;

        }

    });

}


/*=====================================================
                NOTIFICATION
======================================================*/

function initializeNotification() {

    const notification =
        document.querySelector(
            ".notification"
        );


    if (!notification) {

        return;

    }


    notification.addEventListener(
        "click",
        function(event) {

            event.stopPropagation();


            /*
                Instead of using alert(),
                provide a subtle active state.
            */

            this.classList.toggle(
                "active"
            );


            /*
                Remove the notification indicator
                after opening it.

                This can later be replaced with
                a real notification dropdown.
            */

            const dot =
                this.querySelector(
                    ".notification-dot"
                );


            if (dot) {

                dot.style.display =
                    "none";

            }

        }
    );

}


/*=====================================================
                PROFILE BUTTON
======================================================*/

function initializeProfileButton() {

    const profileButton =
        document.querySelector(
            ".profile-btn"
        );


    if (!profileButton) {

        return;

    }


    profileButton.addEventListener(
        "click",
        function(event) {

            event.preventDefault();


            /*
                The top-right profile button
                redirects to the Admin Profile page.
            */

            document.body.classList.add(
                "page-exit"
            );


            setTimeout(() => {

                window.location.href =
                    "admin-profile.html";

            }, 250);

        }
    );

}


/*=====================================================
                SIDEBAR RIPPLE EFFECT
======================================================*/

function initializeSidebarRipple() {

    const menuLinks =
        document.querySelectorAll(
            ".sidebar-menu a"
        );


    menuLinks.forEach(link => {

        link.addEventListener(
            "click",
            function(event) {

                /*
                    Ignore keyboard clicks where
                    mouse coordinates are unavailable.
                */

                if (
                    event.clientX === 0 &&
                    event.clientY === 0
                ) {

                    return;

                }


                const ripple =
                    document.createElement(
                        "span"
                    );


                ripple.className =
                    "ripple";


                const rect =
                    this.getBoundingClientRect();


                const x =
                    event.clientX -
                    rect.left;


                const y =
                    event.clientY -
                    rect.top;


                ripple.style.left =
                    `${x}px`;


                ripple.style.top =
                    `${y}px`;


                this.appendChild(
                    ripple
                );


                setTimeout(() => {

                    ripple.remove();

                }, 600);

            }
        );

    });

}


/*=====================================================
                SHARED HOVER EFFECTS
======================================================*/

function initializeHoverEffects() {


    /*-----------------------------------------------
                DASHBOARD CARDS
    ------------------------------------------------*/

    const cards =
        document.querySelectorAll(
            ".dashboard-card"
        );


    cards.forEach(card => {

        card.addEventListener(
            "mouseenter",
            function() {

                this.classList.add(
                    "is-hovered"
                );

            }
        );


        card.addEventListener(
            "mouseleave",
            function() {

                this.classList.remove(
                    "is-hovered"
                );

            }
        );

    });


    /*-----------------------------------------------
                TABLE ROWS
    ------------------------------------------------*/

    const rows =
        document.querySelectorAll(
            "tbody tr"
        );


    rows.forEach(row => {

        row.addEventListener(
            "mouseenter",
            function() {

                this.classList.add(
                    "is-hovered"
                );

            }
        );


        row.addEventListener(
            "mouseleave",
            function() {

                this.classList.remove(
                    "is-hovered"
                );

            }
        );

    });

}


/*=====================================================
                IMAGE SETTINGS
======================================================*/

function initializeImages() {

    const images =
        document.querySelectorAll(
            "img"
        );


    images.forEach(image => {

        image.setAttribute(
            "draggable",
            "false"
        );


        /*
            Prevent broken-image layout
            from becoming visually awkward.
        */

        image.addEventListener(
            "error",
            function() {

                this.classList.add(
                    "image-error"
                );

            }
        );

    });

}


/*=====================================================
                PAGE VISIBILITY
======================================================*/

window.addEventListener(
    "pageshow",
    function() {

        /*
            If the browser restores a page
            from its cache, make sure the page
            is visible again.
        */

        document.body.classList.remove(
            "page-exit"
        );

    }
);


/*=====================================================
                    END
======================================================*/