class Menu {
    constructor(menuElem) {
        this.menu = menuElem || document.querySelector(".menu");
        if (!this.menu) {
            console.warn("Menu element not found");
            return;
        }
        this.isMobile = false;

        this.currentState = "closed";
        this.triggers = [];
        this.dropdowns = [];

        this.init();
    }

    init() {
        console.log("Menu is initialized");

        this.triggers = Array.from(document.querySelectorAll("[data-menu]"));
        if (!this.menu.id) this.menu.id = "claw-menu";

        this.triggers.forEach((trigger) => {
            this.setupEvents(trigger);
        });

        this.setupDropdowns();
        this.updateTriggers();

        document.addEventListener("click", this.handleOutsideClick.bind(this));
        document.addEventListener("click", this.handleDropdownOutsideClick.bind(this));
        window.addEventListener("resize", this.resizeInit.bind(this));
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape" || this.currentState !== "open" || document.querySelector(".modal.show")) return;
            event.preventDefault();
            this.close();
            this.triggers[0]?.focus();
        });
    }

    setupEvents(trigger) {
        trigger.addEventListener("click", (e) => {
            e.preventDefault();
            const expectedState = trigger.getAttribute("data-menu");

            if (expectedState === this.currentState) {
                this.toggle(trigger);
            }
        });
    }

    setupDropdowns() {
        this.dropdowns = Array.from(this.menu.querySelectorAll(".menu-dropdown"));

        this.dropdowns.forEach((dropdown) => {
            const trigger = dropdown.querySelector(":scope > a");
            if (!trigger) return;

            trigger.setAttribute("aria-haspopup", "true");
            trigger.setAttribute("aria-expanded", "false");

            trigger.addEventListener("click", (event) => {
                if (!this.isMobileLayout()) return;

                event.preventDefault();
                const isOpen = dropdown.classList.contains("open");

                this.closeDropdowns();

                if (!isOpen) {
                    dropdown.classList.add("open");
                    trigger.setAttribute("aria-expanded", "true");
                }
            });
        });
    }

    closeDropdowns() {
        this.dropdowns.forEach((dropdown) => {
            dropdown.classList.remove("open");
            dropdown.querySelector(":scope > a")?.setAttribute("aria-expanded", "false");
        });
    }

    handleDropdownOutsideClick(event) {
        if (!this.isMobileLayout()) return;
        if (event.target.closest(".menu-dropdown")) return;

        this.closeDropdowns();
    }

    isMobileLayout() {
        return window.matchMedia("(max-width: 999.98px)").matches;
    }

    handleOutsideClick(event) {
        if (this.currentState !== "open") return;

        const isClickInsideMenu = this.menu.contains(event.target);
        const isClickOnTrigger = this.triggers.some((trigger) =>
            trigger.contains(event.target),
        );

        if (!isClickInsideMenu && !isClickOnTrigger) {
            this.close();
        }
    }

    updateTriggers() {
        this.triggers.forEach((trigger) => {
            trigger.setAttribute("data-menu", this.currentState);
            trigger.setAttribute("aria-expanded", String(this.currentState === "open"));
            trigger.setAttribute("aria-controls", this.menu.id);
        });

        this.triggers.forEach((trigger) => {
            const icon = trigger.querySelector("svg");
            if (icon) {
                icon.innerHTML = this.currentState === "open" ? `<use xlink:href="${(import.meta.env?.BASE_URL || "/") + "sprite.svg"}#icon-cross"></use>` : `<use xlink:href="${(import.meta.env?.BASE_URL || "/") + "sprite.svg"}#icon-menu"></use>`;
            }
        });
    }

    open() {
        if (this.currentState === "open") return;

        this.currentState = "open";
        this.menu.classList.add("open");
        document.documentElement.classList.add("menu-is-open");

        this.updateTriggers();
        console.log("Menu opened");
    }

    close() {
        this.closeDropdowns();

        if (this.currentState === "closed") return;

        this.currentState = "closed";
        this.menu.classList.remove("open");
        document.documentElement.classList.remove("menu-is-open");

        this.updateTriggers();
        console.log("Menu closed");
    }

    toggle(trigger) {
        if (this.currentState === "open") {
            this.close();
        } else {
            this.open();
        }
    }

    resizeInit() {
        if (!this.isMobileLayout()) {
            this.closeDropdowns();
            this.close();
        }
    }
}

export default new Menu();
