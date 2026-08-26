/* ==========================================
   STAFF SETTINGS
   JPIC.IDC Scholarship Management System
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    /* ======================================
       ELEMENTS
    ====================================== */

    const menuButtons = document.querySelectorAll(".menu-btn");
    const cards = document.querySelectorAll(".settings-card");
    const switches = document.querySelectorAll(".switch input");
    const inputs = document.querySelectorAll(".input-wrapper input");
    const backBtn = document.querySelector(".back-btn");


    /* ======================================
       PAGE LOAD ANIMATION
    ====================================== */

    cards.forEach((card, index) => {

        card.style.opacity = "0";
        card.style.transform = "translateY(25px)";

        setTimeout(() => {

            card.style.transition = ".45s ease";

            card.style.opacity = "1";
            card.style.transform = "translateY(0)";

        }, index * 150);

    });


    /* ======================================
       SIDEBAR NAVIGATION
    ====================================== */

    menuButtons.forEach(button => {

        button.addEventListener("click", () => {

            menuButtons.forEach(btn =>
                btn.classList.remove("active")
            );

            button.classList.add("active");

            const tab = button.dataset.tab;

            showSection(tab);

        });

    });



    /* ======================================
       SHOW SECTIONS
    ====================================== */

    function showSection(tab){

        cards.forEach(card => {

            card.style.display = "none";

        });


        switch(tab){

            case "general":

                cards[0].style.display="block";

                break;

            case "system":

                cards[1].style.display="block";

                break;

            case "company":

                cards[2].style.display="block";

                break;

        }

        const activeCard =
        document.querySelector(".settings-card:not([style*='display: none'])");

        if(activeCard){

            activeCard.animate([

                {
                    opacity:0,
                    transform:"translateY(20px)"
                },

                {
                    opacity:1,
                    transform:"translateY(0)"
                }

            ],{

                duration:350,
                easing:"ease"

            });

        }

    }



    /* ======================================
       DEFAULT TAB
    ====================================== */

    showSection("general");



    /* ======================================
       SWITCHES
    ====================================== */

    switches.forEach(toggle => {

        toggle.addEventListener("change", function(){

            const setting =
            this.closest(".switch-item")
            .querySelector("h4").innerText;

            if(this.checked){

                toast(setting + " Enabled");

            }

            else{

                toast(setting + " Disabled");

            }

        });

    });



    /* ======================================
       INPUT LOCK
    ====================================== */

    inputs.forEach(input=>{

        input.readOnly=true;

        input.addEventListener("click",()=>{

            toast("Administrator permission required.");

        });

    });



    /* ======================================
       BACK BUTTON
    ====================================== */

    if(backBtn){

        backBtn.addEventListener("click",()=>{

            history.back();

        });

    }



    /* ======================================
       TOAST MESSAGE
    ====================================== */

    function toast(message){

        const notify=document.createElement("div");

        notify.className="toast-message";

        notify.innerHTML=`
            <i class="fas fa-check-circle"></i>
            ${message}
        `;

        document.body.appendChild(notify);

        setTimeout(()=>{

            notify.classList.add("show");

        },100);

        setTimeout(()=>{

            notify.classList.remove("show");

            setTimeout(()=>{

                notify.remove();

            },300);

        },2500);

    }



    /* ======================================
       HOVER EFFECT
    ====================================== */

    cards.forEach(card=>{

        card.addEventListener("mouseenter",()=>{

            card.style.transform="translateY(-4px)";

        });

        card.addEventListener("mouseleave",()=>{

            card.style.transform="translateY(0px)";

        });

    });

});