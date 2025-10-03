// Update dynamic content values and attach shared interactions after DOM loads.
document.addEventListener("DOMContentLoaded", () => {
  const yearElements = document.querySelectorAll(".js-current-year");
  const currentYear = new Date().getFullYear();

  yearElements.forEach((element) => {
    element.textContent = String(currentYear);
  });

  const header = document.querySelector(".site-header");
  const navToggle = document.querySelector(".nav-toggle");
  const primaryNav = document.querySelector(".primary-nav");

  if (header && navToggle && primaryNav) {
    const navLinks = primaryNav.querySelectorAll("a");

    const setNavState = (isOpen) => {
      header.dataset.navOpen = String(isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
      document.body.classList.toggle("has-nav-open", isOpen);
    };

    navToggle.addEventListener("click", () => {
      const willOpen = header.dataset.navOpen !== "true";
      setNavState(willOpen);
      if (willOpen) {
        primaryNav.querySelector("a")?.focus();
      }
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        setNavState(false);
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && header.dataset.navOpen === "true") {
        setNavState(false);
        navToggle.focus();
      }
    });
  }

  const profileTriggers = document.querySelectorAll(".profile-trigger");
  if (profileTriggers.length) {
    const focusableSelectors = [
      'a[href]',
      'button:not([disabled])',
      'textarea',
      'input',
      'select',
      '[tabindex]:not([tabindex="-1"])',
    ].join(",");

    const modalRoot = document.createElement("div");
    modalRoot.className = "modal";
    modalRoot.setAttribute("data-modal", "profile");
    modalRoot.setAttribute("hidden", "");
    modalRoot.innerHTML = `
      <div class="modal__overlay" data-modal-overlay></div>
      <div class="modal__dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-body" tabindex="-1">
        <button class="modal__close" type="button" data-modal-close>
          <span aria-hidden="true">&times;</span>
          <span class="sr-only">Close profile dialog</span>
        </button>
        <div class="modal__header">
          <h2 class="modal__title" id="modal-title"></h2>
          <p class="modal__subtitle" data-modal-subtitle></p>
        </div>
        <div class="modal__body" id="modal-body" data-modal-body></div>
      </div>
    `;
    document.body.appendChild(modalRoot);

    const modalDialog = modalRoot.querySelector(".modal__dialog");
    const modalOverlay = modalRoot.querySelector("[data-modal-overlay]");
    const modalClose = modalRoot.querySelector("[data-modal-close]");
    const modalTitle = modalRoot.querySelector("#modal-title");
    const modalSubtitle = modalRoot.querySelector("[data-modal-subtitle]");
    const modalBody = modalRoot.querySelector("[data-modal-body]");

    let lastFocusedElement = null;
    let focusableElements = [];

    const setFocusableElements = () => {
      focusableElements = Array.from(
        modalDialog.querySelectorAll(focusableSelectors)
      ).filter((element) => element.offsetParent !== null || element === modalClose);

      if (!focusableElements.includes(modalClose)) {
        focusableElements.unshift(modalClose);
      }
    };

    const closeModal = () => {
      if (modalRoot.hasAttribute("hidden")) {
        return;
      }

      modalRoot.classList.remove("is-open");
      document.body.classList.remove("has-modal-open");
      document.removeEventListener("keydown", handleKeydown);

      window.setTimeout(() => {
        modalRoot.setAttribute("hidden", "");
        modalBody.innerHTML = "";
        modalSubtitle.textContent = "";
        modalSubtitle.hidden = true;
        if (lastFocusedElement) {
          lastFocusedElement.focus();
        }
        lastFocusedElement = null;
      }, 320);
    };

    const handleKeydown = (event) => {
      if (event.key === "Escape") {
        closeModal();
        return;
      }

      if (event.key !== "Tab" || focusableElements.length === 0) {
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === firstElement) {
          event.preventDefault();
          lastElement.focus();
        }
      } else if (document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    const openModal = (trigger) => {
      const sourceCard = trigger.closest(".profile-card");
      if (!sourceCard) {
        return;
      }

      const targetId = trigger.getAttribute("data-profile-target");
      const detailsSource = targetId ? document.getElementById(targetId) : null;

      const titleText = sourceCard.querySelector("h3")?.textContent?.trim();
      const subtitleHTML = sourceCard
        .querySelector(".role")
        ?.innerHTML?.trim();

      const summaryParagraphs = Array.from(
        sourceCard.querySelectorAll(":scope > p:not(.role)")
      );

      const summaryHTML = summaryParagraphs
        .map((paragraph) => `<p>${paragraph.innerHTML}</p>`)
        .join("");
      const detailHTML = detailsSource ? detailsSource.innerHTML : "";

      modalTitle.textContent = titleText || "Team profile";
      if (subtitleHTML) {
        modalSubtitle.innerHTML = subtitleHTML;
        modalSubtitle.hidden = false;
      } else {
        modalSubtitle.textContent = "";
        modalSubtitle.hidden = true;
      }

      modalBody.innerHTML = summaryHTML + detailHTML;

      lastFocusedElement = trigger;
      modalRoot.removeAttribute("hidden");
      window.requestAnimationFrame(() => {
        modalRoot.classList.add("is-open");
        document.body.classList.add("has-modal-open");
        setFocusableElements();
        modalDialog.focus();
      });

      document.addEventListener("keydown", handleKeydown);
    };

    modalOverlay.addEventListener("click", () => {
      closeModal();
    });

    modalClose.addEventListener("click", () => {
      closeModal();
    });

    profileTriggers.forEach((trigger) => {
      trigger.addEventListener("click", () => openModal(trigger));
    });
  }

  const contactForm = document.querySelector("[data-contact-form]");
  if (contactForm) {
    const params = new URLSearchParams(window.location.search);
    const subjectField = contactForm.querySelector("#contact-subject");
    if (subjectField && params.has("subject")) {
      subjectField.value = params.get("subject");
    }
  }

  const officeTabsRoot = document.querySelector("[data-office-tabs]");
  if (officeTabsRoot) {
    const tabButtons = Array.from(
      officeTabsRoot.querySelectorAll(".office-tab")
    );
    const tabPanels = Array.from(
      officeTabsRoot.querySelectorAll('[role="tabpanel"]')
    );

    const activateTab = (tab) => {
      const targetId = tab.getAttribute("data-office-target");

      tabButtons.forEach((button) => {
        const isSelected = button === tab;
        button.classList.toggle("is-active", isSelected);
        button.setAttribute("aria-selected", String(isSelected));
        button.setAttribute("tabindex", isSelected ? "0" : "-1");
      });

      tabPanels.forEach((panel) => {
        if (panel.id === targetId) {
          panel.removeAttribute("hidden");
          panel.classList.add("is-active");
        } else {
          panel.setAttribute("hidden", "");
          panel.classList.remove("is-active");
        }
      });
    };

    const focusTabByIndex = (index) => {
      const safeIndex = (index + tabButtons.length) % tabButtons.length;
      const targetTab = tabButtons[safeIndex];
      targetTab.focus();
      activateTab(targetTab);
    };

    tabButtons.forEach((tab, index) => {
      tab.addEventListener("click", () => activateTab(tab));
      tab.addEventListener("keydown", (event) => {
        switch (event.key) {
          case "ArrowRight":
          case "ArrowDown":
            event.preventDefault();
            focusTabByIndex(index + 1);
            break;
          case "ArrowLeft":
          case "ArrowUp":
            event.preventDefault();
            focusTabByIndex(index - 1);
            break;
          case "Home":
            event.preventDefault();
            focusTabByIndex(0);
            break;
          case "End":
            event.preventDefault();
            focusTabByIndex(tabButtons.length - 1);
            break;
          default:
            break;
        }
      });
    });

    const activeTab = tabButtons.find((button) =>
      button.classList.contains("is-active")
    );
    if (activeTab) {
      activateTab(activeTab);
    }
  }
});
