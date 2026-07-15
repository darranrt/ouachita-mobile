"use strict";

/* =========================================================
   OUACHITA FINANCIAL
   Home Dashboard Interactions
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const dashboardPage = document.querySelector(".dashboard-page");
  const customerGreeting = document.querySelector("#customer-greeting");

  const balanceVisibilityButton = document.querySelector(
    "#balance-visibility-button"
  );

  const notificationButton = document.querySelector(
    "#notification-button"
  );

  const notificationPanel = document.querySelector(
    "#notification-panel"
  );

  const notificationBackdrop = notificationPanel?.querySelector(
    ".dashboard-panel__backdrop"
  );

  const notificationCloseButton = notificationPanel?.querySelector(
    ".panel-close-button"
  );

  const notificationIndicator = document.querySelector(
    ".notification-indicator"
  );

    initializeSavedBankData();

  window.addEventListener(
    "ouachitaBankStateChanged",
    renderBankData
  );

  const profileButton = document.querySelector("#profile-button");
  const quickActionButtons = document.querySelectorAll(".quick-action");
  const accountCards = document.querySelectorAll(".account-card");

  const AUTHENTICATION_KEY = "ouachitaAuthenticated";
  const CUSTOMER_NAME_KEY = "ouachitaCustomerName";
  const BALANCE_VISIBILITY_KEY = "ouachitaBalancesHidden";
  const NOTIFICATION_READ_KEY = "ouachitaNotificationsRead";

  initializeAuthentication();
  initializeCustomerGreeting();
  initializeBalanceVisibility();
  initializeNotifications();
  initializeQuickActions();
  initializeAccountCards();
  initializeProfileButton();
  initializeSectionLinks();

  /**
   * Confirms that the user signed in before viewing the dashboard.
   *
   * For classroom development, add ?preview=true to the home page URL
   * to open the dashboard without signing in.
   */
  function initializeAuthentication() {
    const queryParameters = new URLSearchParams(window.location.search);
    const previewMode = queryParameters.get("preview") === "true";

    if (previewMode) {
      return;
    }

    try {
      const isAuthenticated =
        sessionStorage.getItem(AUTHENTICATION_KEY) === "true";

      if (!isAuthenticated) {
        window.location.replace("index.html");
      }
    } catch (error) {
      console.warn(
        "Authentication status could not be checked.",
        error
      );
    }
  }

  /**
   * Loads the customer's first name from the login session.
   */
  function initializeCustomerGreeting() {
    if (!customerGreeting) {
      return;
    }

    try {
      const storedName =
        sessionStorage.getItem(CUSTOMER_NAME_KEY);

      if (storedName) {
        customerGreeting.textContent = storedName;
      }
    } catch (error) {
      console.warn(
        "Customer information could not be loaded.",
        error
      );
    }

    updateGreetingByTime();
  }

  /**
   * Updates the greeting based on the current time.
   */
  function updateGreetingByTime() {
    const greetingLabel = document.querySelector(
      ".dashboard-header__eyebrow"
    );

    if (!greetingLabel) {
      return;
    }

    const currentHour = new Date().getHours();
    let greeting = "Good evening";

    if (currentHour < 12) {
      greeting = "Good morning";
    } else if (currentHour < 17) {
      greeting = "Good afternoon";
    }

    greetingLabel.textContent = greeting;
  }

  /**
   * Initializes the balance privacy control.
   */
  function initializeBalanceVisibility() {
    if (!balanceVisibilityButton || !dashboardPage) {
      return;
    }

    const balancesWereHidden =
      readLocalPreference(BALANCE_VISIBILITY_KEY) === "true";

    updateBalanceVisibility(balancesWereHidden);

    balanceVisibilityButton.addEventListener("click", () => {
      const balancesAreCurrentlyHidden =
        dashboardPage.classList.contains("balance-hidden");

      const shouldHideBalances =
        !balancesAreCurrentlyHidden;

      updateBalanceVisibility(shouldHideBalances);

      saveLocalPreference(
        BALANCE_VISIBILITY_KEY,
        String(shouldHideBalances)
      );
    });
  }

  /**
   * Shows or masks all values with the data-balance attribute.
   *
   * @param {boolean} shouldHide
   */
 /**
 * Shows or masks all live account balances.
 *
 * @param {boolean} shouldHide
 */
function updateBalanceVisibility(shouldHide) {
  if (!dashboardPage || !balanceVisibilityButton) {
    return;
  }

  dashboardPage.classList.toggle(
    "balance-hidden",
    shouldHide
  );

  const liveBalanceElements = document.querySelectorAll(
    [
      "[data-total-balance]",
      "[data-account-balance]",
      "[data-available-credit]"
    ].join(",")
  );

  liveBalanceElements.forEach((element) => {
    const currentSavedValue =
      element.dataset.savedValue;

    if (!currentSavedValue) {
      element.dataset.savedValue =
        element.textContent.trim();
    }

    element.textContent = shouldHide
      ? maskBalance(element.dataset.savedValue)
      : element.dataset.savedValue;
  });

  balanceVisibilityButton.setAttribute(
    "aria-pressed",
    String(shouldHide)
  );

  balanceVisibilityButton.setAttribute(
    "aria-label",
    shouldHide
      ? "Show account balances"
      : "Hide account balances"
  );

  balanceVisibilityButton.innerHTML = shouldHide
    ? createHiddenEyeIcon()
    : createVisibleEyeIcon();
}
  /**
   * Replaces a currency amount with privacy dots.
   *
   * @param {string} balance
   * @returns {string}
   */
  function maskBalance(balance) {
    const characterCount = Math.min(
      Math.max(balance.length - 3, 5),
      8
    );

    return "•".repeat(characterCount);
  }

  /**
   * Initializes notification-panel behavior.
   */
  function initializeNotifications() {
    if (
      !notificationButton ||
      !notificationPanel ||
      !notificationCloseButton ||
      !notificationBackdrop
    ) {
      return;
    }

    const notificationsWereRead =
      readLocalPreference(NOTIFICATION_READ_KEY) === "true";

    if (notificationsWereRead && notificationIndicator) {
      notificationIndicator.hidden = true;
    }

    notificationButton.addEventListener("click", () => {
      openNotificationPanel();
    });

    notificationCloseButton.addEventListener("click", () => {
      closeNotificationPanel();
    });

    notificationBackdrop.addEventListener("click", () => {
      closeNotificationPanel();
    });

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        notificationPanel.getAttribute("aria-hidden") === "false"
      ) {
        closeNotificationPanel();
      }
    });
  }

  /**
   * Opens the notification panel.
   */
  function openNotificationPanel() {
    if (!notificationPanel) {
      return;
    }

    notificationPanel.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    if (notificationIndicator) {
      notificationIndicator.hidden = true;
    }

    saveLocalPreference(NOTIFICATION_READ_KEY, "true");

    window.setTimeout(() => {
      notificationCloseButton?.focus();
    }, 250);
  }

  /**
   * Closes the notification panel.
   */
  function closeNotificationPanel() {
    if (!notificationPanel) {
      return;
    }

    notificationPanel.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    window.setTimeout(() => {
      notificationButton?.focus();
    }, 200);
  }

  /**
   * Routes dashboard quick actions.
   */
  function initializeQuickActions() {
    quickActionButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.action;

        switch (action) {
          case "transfer":
            navigateTo("move-money.html?view=transfer");
            break;

          case "pay-bills":
            navigateTo("move-money.html?view=bills");
            break;

          case "deposit":
            navigateTo("deposit.html");
            break;

          case "statements":
            navigateTo("accounts.html?view=statements");
            break;

          default:
            showTemporaryMessage(
              "This service is not available yet."
            );
        }
      });
    });
  }

  /**
   * Makes the account cards clickable and keyboard-accessible.
   */
  function initializeAccountCards() {
    accountCards.forEach((card) => {
      card.addEventListener("click", () => {
        openAccount(card);
      });

      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openAccount(card);
        }
      });
    });
  }

  /**
   * Opens the correct account-detail route.
   *
   * @param {Element} card
   */
  function openAccount(card) {
    const accountType = card.dataset.account;

    if (!accountType) {
      return;
    }

    navigateTo(
      `accounts.html?account=${encodeURIComponent(accountType)}`
    );
  }

  /**
   * Opens the profile area.
   */
  function initializeProfileButton() {
    if (!profileButton) {
      return;
    }

    profileButton.addEventListener("click", () => {
      navigateTo("more.html?view=profile");
    });
  }

  /**
   * Connects general dashboard links.
   */
  function initializeSectionLinks() {
    const sectionLinks = document.querySelectorAll(".section-link");
    const balanceDetailsButton = document.querySelector(
      ".balance-details-link"
    );

    sectionLinks.forEach((button) => {
      const parentSection = button.closest("section");

      button.addEventListener("click", () => {
        if (parentSection?.classList.contains("accounts-section")) {
          navigateTo("accounts.html");
          return;
        }

        if (parentSection?.classList.contains("activity-section")) {
          navigateTo("accounts.html?view=transactions");
          return;
        }

        showTemporaryMessage(
          "Additional details will appear here."
        );
      });
    });

    balanceDetailsButton?.addEventListener("click", () => {
      navigateTo("accounts.html");
    });

    document
      .querySelector(".spending-card__footer button")
      ?.addEventListener("click", () => {
        navigateTo("accounts.html?view=insights");
      });
  }

  /**
   * Navigates to another project page.
   *
   * @param {string} destination
   */
  function navigateTo(destination) {
    window.location.href = destination;
  }

  /**
   * Displays a small dashboard message.
   *
   * @param {string} message
   */
  function showTemporaryMessage(message) {
    const existingToast = document.querySelector(
      ".dashboard-toast"
    );

    existingToast?.remove();

    const toast = document.createElement("div");
    toast.className = "dashboard-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.textContent = message;

    document.body.appendChild(toast);

    window.requestAnimationFrame(() => {
      toast.classList.add("dashboard-toast--visible");
    });

    window.setTimeout(() => {
      toast.classList.remove("dashboard-toast--visible");

      window.setTimeout(() => {
        toast.remove();
      }, 250);
    }, 2200);
  }

  /**
   * Reads a saved local interface preference.
   *
   * @param {string} key
   * @returns {string|null}
   */
  function readLocalPreference(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn(
        `Preference "${key}" could not be loaded.`,
        error
      );

      return null;
    }
  }

  /**
   * Saves a local interface preference.
   *
   * @param {string} key
   * @param {string} value
   */
  function saveLocalPreference(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn(
        `Preference "${key}" could not be saved.`,
        error
      );
    }
  }

  /**
   * Returns the visible-eye SVG.
   *
   * @returns {string}
   */
  function createVisibleEyeIcon() {
    return `
      <svg
        viewBox="0 0 24 24"
        width="21"
        height="21"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path
          d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"
        ></path>
        <circle cx="12" cy="12" r="3"></circle>
      </svg>
    `;
  }

  /**
   * Returns the hidden-eye SVG.
   *
   * @returns {string}
   */
  function createHiddenEyeIcon() {
    return `
      <svg
        viewBox="0 0 24 24"
        width="21"
        height="21"
        fill="none"
        stroke="currentColor"
        stroke-width="1.8"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M3 3l18 18"></path>
        <path d="M10.6 10.7a2 2 0 0 0 2.7 2.7"></path>
        <path
          d="M9.9 4.2A11.8 11.8 0 0 1 12 4c6.5 0 10 8 10 8a18.6 18.6 0 0 1-2.7 3.8"
        ></path>
        <path
          d="M6.6 6.6C3.6 8.4 2 12 2 12s3.5 8 10 8a10.6 10.6 0 0 0 5.4-1.5"
        ></path>
      </svg>
    `;
  }

  /**
   * Confirms shared banking data loaded and renders it.
   */
  function initializeSavedBankData() {
    if (!window.OuachitaBank) {
      console.error(
        "OuachitaBank is unavailable. Make sure bank-data.js loads before dashboard.js."
      );

      return;
    }

    renderBankData();
  }

  /**
   * Renders all saved balances on the Home page.
   */
  function renderBankData() {
    if (!window.OuachitaBank) {
      return;
    }

    const accounts = OuachitaBank.getAccounts();

    renderAccountBalance(
      "checking",
      accounts.checking
    );

    renderAccountBalance(
      "savings",
      accounts.savings
    );

    renderAccountBalance(
      "credit",
      accounts.credit
    );

    renderTotalBalance(accounts);
    renderAvailableCredit(accounts.credit);
  }

  /**
   * Updates every visible balance for one account.
   *
   * @param {string} accountId
   * @param {Object} account
   */
  function renderAccountBalance(accountId, account) {
    if (!account) {
      return;
    }

    document
      .querySelectorAll(
        `[data-account-balance="${accountId}"]`
      )
      .forEach((element) => {
        setLiveBalance(
          element,
          account.balance
        );
      });
  }

  /**
   * Updates the combined checking and savings balance.
   *
   * @param {Object} accounts
   */
  function renderTotalBalance(accounts) {
    const totalBalance =
      Number(accounts.checking?.balance ?? 0) +
      Number(accounts.savings?.balance ?? 0);

    document
      .querySelectorAll("[data-total-balance]")
      .forEach((element) => {
        setLiveBalance(
          element,
          totalBalance
        );
      });
  }

  /**
   * Updates the credit card's available credit.
   *
   * @param {Object} creditAccount
   */
  function renderAvailableCredit(creditAccount) {
    if (!creditAccount) {
      return;
    }

    const availableCredit = Number(
      creditAccount.availableCredit ??
      (
        Number(creditAccount.creditLimit ?? 0) -
        Number(creditAccount.balance ?? 0)
      )
    );

    document
      .querySelectorAll("[data-available-credit]")
      .forEach((element) => {
        setLiveBalance(
          element,
          availableCredit
        );
      });
  }

  /**
   * Writes a live balance while respecting privacy mode.
   *
   * @param {HTMLElement} element
   * @param {number} amount
   */
  function setLiveBalance(element, amount) {
    const formattedAmount =
      OuachitaBank.formatCurrency(amount);

    element.dataset.savedValue = formattedAmount;

    const balancesAreHidden =
      dashboardPage?.classList.contains(
        "balance-hidden"
      );

    element.textContent = balancesAreHidden
      ? maskBalance(formattedAmount)
      : formattedAmount;
  }
});