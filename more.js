"use strict";

/* =========================================================
   OUACHITA FINANCIAL
   More Page Interactions
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const editProfileButton = document.querySelector(
    "#edit-profile-button"
  );

  const manageCardsButton = document.querySelector(
    "#manage-cards-button"
  );

  const lockCardButton = document.querySelector(
    "#lock-card-button"
  );

  const replaceCardButton = document.querySelector(
    "#replace-card-button"
  );

  const travelNoticeButton = document.querySelector(
    "#travel-notice-button"
  );

  const walletButton = document.querySelector(
    "#wallet-button"
  );

  const biometricToggle = document.querySelector(
    "#biometric-toggle"
  );

  const paperlessToggle = document.querySelector(
    "#paperless-toggle"
  );

  const settingsActionButtons = Array.from(
    document.querySelectorAll("[data-settings-action]")
  );

  const settingsModal = document.querySelector(
    "#settings-modal"
  );

  const settingsModalBackdrop = settingsModal?.querySelector(
    ".settings-modal__backdrop"
  );

  const settingsModalClose = document.querySelector(
    "#settings-modal-close"
  );

  const settingsModalTitle = document.querySelector(
    "#settings-modal-title"
  );

  const settingsModalContent = document.querySelector(
    "#settings-modal-content"
  );

  const signOutButton = document.querySelector(
    "#sign-out-button"
  );

  const signOutModal = document.querySelector(
    "#sign-out-modal"
  );

  const signOutBackdrop = signOutModal?.querySelector(
    ".sign-out-modal__backdrop"
  );

  const cancelSignOutButton = document.querySelector(
    "#cancel-sign-out-button"
  );

  const confirmSignOutButton = document.querySelector(
    "#confirm-sign-out-button"
  );

  const moreHelpButton = document.querySelector(
    "#more-help-button"
  );

  const CARD_LOCKED_KEY = "ouachitaCardLocked";
  const BIOMETRIC_KEY = "ouachitaBiometricEnabled";
  const PAPERLESS_KEY = "ouachitaPaperlessEnabled";

  let lastFocusedElement = null;

  let supportSecretTapCount = 0;
  let supportSecretResetTimer = null;

  const SUPPORT_SECRET_TAPS_REQUIRED = 5;

  initializePreferences();
  initializeCardControls();
  initializeSettingsActions();
  initializeSettingsModal();
  initializeSignOut();
  initializeUtilityActions();

  /**
   * Restores local preferences.
   */
  function initializePreferences() {
    const cardLocked =
      readPreference(CARD_LOCKED_KEY) === "true";

    const biometricPreference =
      readPreference(BIOMETRIC_KEY);

    const paperlessPreference =
      readPreference(PAPERLESS_KEY);

    updateCardLockState(cardLocked);

    if (biometricToggle) {
      biometricToggle.checked =
        biometricPreference === null
          ? true
          : biometricPreference === "true";
    }

    if (paperlessToggle) {
      paperlessToggle.checked =
        paperlessPreference === null
          ? true
          : paperlessPreference === "true";
    }
  }

  /**
   * Initializes card-control actions.
   */
  function initializeCardControls() {
    lockCardButton?.addEventListener("click", () => {
      const isCurrentlyLocked =
        lockCardButton.getAttribute("aria-pressed") ===
        "true";

      const shouldLock = !isCurrentlyLocked;

      updateCardLockState(shouldLock);

      savePreference(
        CARD_LOCKED_KEY,
        String(shouldLock)
      );

      showToast(
        shouldLock
          ? "Your debit card is now locked."
          : "Your debit card is now unlocked."
      );
    });

    replaceCardButton?.addEventListener("click", () => {
      openSettingsModal(
        "Replace card",
        createReplaceCardContent()
      );
    });

    travelNoticeButton?.addEventListener("click", () => {
      openSettingsModal(
        "Travel notice",
        createTravelNoticeContent()
      );
    });

    walletButton?.addEventListener("click", () => {
      openSettingsModal(
        "Digital wallet",
        createWalletContent()
      );
    });

    manageCardsButton?.addEventListener("click", () => {
      openSettingsModal(
        "Manage cards",
        createManageCardsContent()
      );
    });
  }

  /**
   * Updates the lock-card button.
   *
   * @param {boolean} locked
   */
  function updateCardLockState(locked) {
    if (!lockCardButton) {
      return;
    }

    lockCardButton.setAttribute(
      "aria-pressed",
      String(locked)
    );

    lockCardButton.classList.toggle(
      "card-control-button--locked",
      locked
    );

    const title =
      lockCardButton.querySelector("strong");

    const description =
      lockCardButton.querySelector("small");

    if (title) {
      title.textContent = locked
        ? "Unlock card"
        : "Lock card";
    }

    if (description) {
      description.textContent = locked
        ? "Restore card purchases"
        : "Temporarily disable purchases";
    }
  }

  /**
   * Initializes settings rows and financial tools.
   */
  function initializeSettingsActions() {
    settingsActionButtons.forEach((button) => {
      button.addEventListener("click", (event) => {
        const action =
          button.dataset.settingsAction;

        if (!action) {
          return;
        }

        if (
          action === "biometrics" &&
          event.target instanceof Element &&
          event.target.closest(".settings-toggle")
        ) {
          return;
        }

        if (
          action === "paperless" &&
          event.target instanceof Element &&
          event.target.closest(".settings-toggle")
        ) {
          return;
        }

        openActionPanel(action);
      });
    });

    biometricToggle?.addEventListener(
      "change",
      (event) => {
        event.stopPropagation();

        savePreference(
          BIOMETRIC_KEY,
          String(biometricToggle.checked)
        );

        showToast(
          biometricToggle.checked
            ? "Biometric sign-in enabled."
            : "Biometric sign-in disabled."
        );
      }
    );

    paperlessToggle?.addEventListener(
      "change",
      (event) => {
        event.stopPropagation();

        savePreference(
          PAPERLESS_KEY,
          String(paperlessToggle.checked)
        );

        showToast(
          paperlessToggle.checked
            ? "Paperless statements enabled."
            : "Paperless statements disabled."
        );
      }
    );
  }

  /**
   * Opens a panel for a selected action.
   *
   * @param {string} action
   */
  function openActionPanel(action) {
    const actionPanels = {
      security: {
        title: "Security center",
        content: createSecurityContent()
      },
      alerts: {
        title: "Alerts and notifications",
        content: createAlertsContent()
      },
      biometrics: {
        title: "Biometric sign-in",
        content: createBiometricContent()
      },
      paperless: {
        title: "Paperless statements",
        content: createPaperlessContent()
      },
      documents: {
        title: "Statements and documents",
        content: createDocumentsContent()
      },
      locations: {
        title: "Branch and ATM locations",
        content: createLocationsContent()
      },
      appointments: {
        title: "Schedule an appointment",
        content: createAppointmentContent()
      },
      support: {
        title: "Contact and support",
        content: createSupportContent()
      },
      budget: {
        title: "Monthly budget",
        content: createBudgetContent()
      },
      "savings-goals": {
        title: "Savings goals",
        content: createSavingsGoalsContent()
      },
      "credit-score": {
        title: "Credit score",
        content: createCreditScoreContent()
      },
      insights: {
        title: "Spending insights",
        content: createInsightsContent()
      },
      "personal-info": {
        title: "Personal information",
        content: createPersonalInformationContent()
      },
      privacy: {
        title: "Privacy and legal",
        content: createPrivacyContent()
      }
    };

    const selectedPanel = actionPanels[action];

    if (!selectedPanel) {
      showToast("This feature is not available yet.");
      return;
    }

    openSettingsModal(
      selectedPanel.title,
      selectedPanel.content
    );
  }

  /**
   * Initializes generic settings modal controls.
   */
  function initializeSettingsModal() {
    settingsModalClose?.addEventListener(
      "click",
      closeSettingsModal
    );

    settingsModalBackdrop?.addEventListener(
      "click",
      closeSettingsModal
    );

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        settingsModal?.getAttribute("aria-hidden") ===
          "false"
      ) {
        closeSettingsModal();
      }
    });

    settingsModalContent?.addEventListener(
      "click",
      handleModalAction
    );
  }

  /**
   * Opens the settings sheet.
   *
   * @param {string} title
   * @param {string} content
   */
  function openSettingsModal(title, content) {
    if (
      !settingsModal ||
      !settingsModalTitle ||
      !settingsModalContent
    ) {
      return;
    }

    lastFocusedElement = document.activeElement;

    settingsModalTitle.textContent = title;
    settingsModalContent.innerHTML = content;

    settingsModal.setAttribute(
      "aria-hidden",
      "false"
    );

    document.body.style.overflow = "hidden";

    window.setTimeout(() => {
      settingsModalClose?.focus();
    }, 250);
  }

  /**
   * Closes the settings sheet.
   */
  function closeSettingsModal() {
    if (!settingsModal) {
      return;
    }

    settingsModal.setAttribute(
      "aria-hidden",
      "true"
    );

    document.body.style.overflow = "";

    window.setTimeout(() => {
      if (
        lastFocusedElement instanceof HTMLElement
      ) {
        lastFocusedElement.focus();
      }
    }, 180);
  }

  /**
   * Handles buttons rendered inside modal content.
   *
   * @param {MouseEvent} event
   */
  function handleModalAction(event) {
    if (!(event.target instanceof Element)) {
      return;
    }

    const secretTrigger = event.target.closest(
    "#support-secret-trigger"
    );

    if (secretTrigger) {
     registerSupportSecretTap();
     return;
    }

    const actionButton = event.target.closest(
      "[data-modal-action]"
    );

    if (!(actionButton instanceof HTMLElement)) {
      return;
    }

    const action =
      actionButton.dataset.modalAction;

      if (action === "open-secret-money") {
    openSecretMoneyPanel();
    return;
    }

    if (action === "submit-secret-money") {
    submitSecretMoneyAdjustment();
    return;
    }

    if (!action) {
      return;
    }
    
    /**
 * Counts taps on the hidden support trigger.
 */
function registerSupportSecretTap() {
  supportSecretTapCount += 1;

  window.clearTimeout(
    supportSecretResetTimer
  );

  supportSecretResetTimer =
    window.setTimeout(() => {
      supportSecretTapCount = 0;
    }, 4000);

  if (
    supportSecretTapCount <
    SUPPORT_SECRET_TAPS_REQUIRED
  ) {
    return;
  }

  supportSecretTapCount = 0;

  const secretEntry =
    document.querySelector(
      "#secret-money-entry"
    );

  if (secretEntry) {
    secretEntry.hidden = false;
  }

  showToast(
    "Additional support tools unlocked."
  );
}

/**
 * Opens the hidden money-adjustment form.
 */
function openSecretMoneyPanel() {
  openSettingsModal(
    "Report Fraud Money",
    createSecretMoneyContent()
  );
}

/**
 * Builds the hidden balance-adjustment form.
 *
 * @returns {string}
 */
function createSecretMoneyContent() {
  const accounts =
    window.OuachitaBank
      ? OuachitaBank.getAccounts()
      : {};

  const checkingBalance =
    accounts.checking?.balance ?? 0;

  const savingsBalance =
    accounts.savings?.balance ?? 0;

  return `
    <article class="settings-detail-card">
      <h3>Report Fraud Money</h3>

      <p>
        Apply an internal balance adjustment to a
        selected deposit account.
      </p>
    </article>

    <div class="form-group">
      <label for="secret-money-account">
        Account
      </label>

      <div class="select-wrapper">
        <select id="secret-money-account">
          <option value="checking">
            LifeGreen Checking •••• 4821 —
            ${OuachitaBank.formatCurrency(
              checkingBalance
            )}
          </option>

          <option value="savings">
            Reserve Savings •••• 1753 —
            ${OuachitaBank.formatCurrency(
              savingsBalance
            )}
          </option>
        </select>

        <span aria-hidden="true">⌄</span>
      </div>
    </div>

    <div class="form-group">
      <label for="secret-money-operation">
        Adjustment
      </label>

      <div class="select-wrapper">
        <select id="secret-money-operation">
          <option value="add">
            Add money
          </option>

          <option value="subtract">
            Remove money
          </option>
        </select>

        <span aria-hidden="true">⌄</span>
      </div>
    </div>

    <div class="form-group">
      <label for="secret-money-amount">
        Amount
      </label>

      <div class="currency-input">
        <span aria-hidden="true">$</span>

        <input
          id="secret-money-amount"
          type="number"
          min="0.01"
          step="0.01"
          inputmode="decimal"
          placeholder="0.00"
        >
      </div>
    </div>

    <div class="form-group">
      <label for="secret-money-description">
        Description
      </label>

      <input
        class="standard-input"
        id="secret-money-description"
        type="text"
        maxlength="50"
        value="Fraud money adjustment"
      >
    </div>

    <div
      class="form-message form-message--error"
      id="secret-money-error"
      role="alert"
      aria-live="polite"
      hidden
    ></div>

    <button
      class="button button--primary settings-modal-action"
      type="button"
      data-modal-action="submit-secret-money"
    >
      Apply Adjustment
    </button>
  `;
}

/**
 * Applies the hidden balance adjustment and
 * creates a matching transaction.
 */
function submitSecretMoneyAdjustment() {
  if (!window.OuachitaBank) {
    showSecretMoneyError(
      "Saved banking data is unavailable."
    );

    return;
  }

  const accountSelect =
    document.querySelector(
      "#secret-money-account"
    );

  const operationSelect =
    document.querySelector(
      "#secret-money-operation"
    );

  const amountInput =
    document.querySelector(
      "#secret-money-amount"
    );

  const descriptionInput =
    document.querySelector(
      "#secret-money-description"
    );

  if (
    !(accountSelect instanceof HTMLSelectElement) ||
    !(operationSelect instanceof HTMLSelectElement) ||
    !(amountInput instanceof HTMLInputElement)
  ) {
    return;
  }

  const accountId =
    accountSelect.value;

  const operation =
    operationSelect.value;

  const enteredAmount =
    Number(amountInput.value);

  if (
    !Number.isFinite(enteredAmount) ||
    enteredAmount <= 0
  ) {
    showSecretMoneyError(
      "Enter a valid adjustment amount."
    );

    amountInput.focus();
    return;
  }

  const signedAmount =
    operation === "subtract"
      ? -enteredAmount
      : enteredAmount;

  const description =
    descriptionInput?.value.trim() ||
    "Fraud money adjustment";

  try {
    const today =
      createMoreLocalDateString(
        new Date()
      );

    OuachitaBank.updateState((state) => {
      const account =
        state.accounts[accountId];

      if (!account) {
        throw new Error(
          "The selected account could not be found."
        );
      }

      const nextBalance =
        roundMoreMoney(
          Number(account.balance) +
          signedAmount
        );

      if (nextBalance < 0) {
        throw new Error(
          "The adjustment exceeds the available account balance."
        );
      }

      account.balance = nextBalance;
      account.availableBalance =
        nextBalance;

      state.transactions.unshift({
        id:
          `adjustment-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 8)}`,

        accountId,

        title:
          operation === "subtract"
            ? "Fraud Money Removal"
            : "Fraud Money Credit",

        description,

        category:
          "Account Adjustment",

        amount:
          roundMoreMoney(
            signedAmount
          ),

        date: today,
        status: "completed",
        createdAt:
          new Date().toISOString()
      });
    });

    const updatedAccount =
      OuachitaBank.getAccount(
        accountId
      );

    showToast(
      `${OuachitaBank.formatCurrency(
        Math.abs(signedAmount)
      )} ${
        operation === "subtract"
          ? "removed from"
          : "added to"
      } ${updatedAccount.shortName}.`
    );

    closeSettingsModal();
  } catch (error) {
    showSecretMoneyError(
      error instanceof Error
        ? error.message
        : "The adjustment could not be completed."
    );
  }
}

/**
 * Shows an error inside the hidden adjustment form.
 *
 * @param {string} message
 */
function showSecretMoneyError(message) {
  const errorElement =
    document.querySelector(
      "#secret-money-error"
    );

  if (!errorElement) {
    return;
  }

  errorElement.textContent = message;
  errorElement.hidden = false;
}

/**
 * Rounds currency to two decimal places.
 *
 * @param {number} amount
 * @returns {number}
 */
function roundMoreMoney(amount) {
  return Math.round(
    (amount + Number.EPSILON) * 100
  ) / 100;
}

/**
 * Creates a local YYYY-MM-DD date.
 *
 * @param {Date} date
 * @returns {string}
 */
function createMoreLocalDateString(date) {
  const year = date.getFullYear();

  const month = String(
    date.getMonth() + 1
  ).padStart(2, "0");

  const day = String(
    date.getDate()
  ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

    const actionMessages = {
      "change-password":
        "Password update request started.",
      "review-devices":
        "Showing recently authorized devices.",
      "sign-out-devices":
        "Other devices have been signed out.",
      "save-alerts":
        "Notification preferences saved.",
      "save-travel":
        "Travel notice saved.",
      "request-card":
        "Replacement-card request started.",
      "add-wallet":
        "Digital-wallet setup started.",
      "download-document":
        "Document download prepared.",
      "open-map":
        "Opening branch and ATM results.",
      "schedule-appointment":
        "Appointment request submitted.",
      "send-message":
        "Secure message composer opened.",
      "call-support":
        "Customer support call requested.",
      "save-budget":
        "Monthly budget updated.",
      "save-goal":
        "Savings goal updated.",
      "review-credit":
        "Credit-score details opened.",
      "save-profile":
        "Personal information saved.",
      "view-disclosure":
        "Disclosure opened."
    };

    showToast(
      actionMessages[action] ??
        "Your request has been received."
    );

    if (
      action === "save-travel" ||
      action === "save-alerts" ||
      action === "save-budget" ||
      action === "save-goal" ||
      action === "save-profile"
    ) {
      closeSettingsModal();
    }
  }

  /**
   * Initializes profile, help, and secondary controls.
   */
  function initializeUtilityActions() {
    editProfileButton?.addEventListener("click", () => {
      openSettingsModal(
        "Personal information",
        createPersonalInformationContent()
      );
    });

    moreHelpButton?.addEventListener("click", () => {
      openSettingsModal(
        "Help center",
        createHelpContent()
      );
    });
  }

  /**
   * Initializes sign-out controls.
   */
  function initializeSignOut() {
    signOutButton?.addEventListener(
      "click",
      openSignOutModal
    );

    cancelSignOutButton?.addEventListener(
      "click",
      closeSignOutModal
    );

    signOutBackdrop?.addEventListener(
      "click",
      closeSignOutModal
    );

    confirmSignOutButton?.addEventListener(
      "click",
      completeSignOut
    );

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        signOutModal?.getAttribute("aria-hidden") ===
          "false"
      ) {
        closeSignOutModal();
      }
    });
  }

  /**
   * Opens sign-out confirmation.
   */
  function openSignOutModal() {
    if (!signOutModal) {
      return;
    }

    lastFocusedElement = document.activeElement;

    signOutModal.setAttribute(
      "aria-hidden",
      "false"
    );

    document.body.style.overflow = "hidden";

    window.setTimeout(() => {
      cancelSignOutButton?.focus();
    }, 200);
  }

  /**
   * Closes sign-out confirmation.
   */
  function closeSignOutModal() {
    if (!signOutModal) {
      return;
    }

    signOutModal.setAttribute(
      "aria-hidden",
      "true"
    );

    document.body.style.overflow = "";

    window.setTimeout(() => {
      if (
        lastFocusedElement instanceof HTMLElement
      ) {
        lastFocusedElement.focus();
      }
    }, 180);
  }

  /**
   * Clears the authenticated session and returns to login.
   */
  async function completeSignOut() {
    if (!confirmSignOutButton) {
      return;
    }

    setButtonLoading(
      confirmSignOutButton,
      true,
      "Signing Out"
    );

    await createDelay(700);

   try {
  if (
    window.OuachitaBank &&
    typeof OuachitaBank.signOut === "function"
  ) {
    OuachitaBank.signOut();
  }

  sessionStorage.removeItem(
    "ouachitaAuthenticated"
  );

  sessionStorage.removeItem(
    "ouachitaCustomer"
  );

  sessionStorage.removeItem(
    "ouachitaCustomerName"
  );
} catch (error) {
  console.warn(
    "Could not clear the session.",
    error
  );
}

    window.location.href = "index.html";
  }

  /**
   * Returns card-management content.
   *
   * @returns {string}
   */
  function createManageCardsContent() {
    const locked =
      lockCardButton?.getAttribute("aria-pressed") ===
      "true";

    return `
      <article class="settings-detail-card">
        <h3>LifeGreen Debit •••• 4821</h3>
        <p>
          Status:
          <strong>${locked ? "Locked" : "Active"}</strong>
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Daily purchase limit</dt>
          <dd>$3,000.00</dd>
        </div>

        <div>
          <dt>Daily ATM limit</dt>
          <dd>$600.00</dd>
        </div>

        <div>
          <dt>Digital wallet</dt>
          <dd>Eligible</dd>
        </div>

        <div>
          <dt>Expiration</dt>
          <dd>08/29</dd>
        </div>
      </dl>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="add-wallet"
      >
        Manage Digital Wallet
      </button>
    `;
  }

  /**
   * Returns replacement-card content.
   *
   * @returns {string}
   */
  function createReplaceCardContent() {
    return `
      <article class="settings-detail-card">
        <h3>Request a replacement card</h3>
        <p>
          Select this option when your debit card is damaged,
          missing, or may have been compromised.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Card</dt>
          <dd>LifeGreen Debit •••• 4821</dd>
        </div>

        <div>
          <dt>Standard delivery</dt>
          <dd>5–7 business days</dd>
        </div>

        <div>
          <dt>Replacement fee</dt>
          <dd>$0.00</dd>
        </div>
      </dl>

      <div class="settings-modal-note">
        <span aria-hidden="true">!</span>

        <p>
          Report unauthorized transactions before requesting
          a replacement card.
        </p>
      </div>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="request-card"
      >
        Start Replacement Request
      </button>
    `;
  }

  /**
   * Returns travel-notice content.
   *
   * @returns {string}
   */
  function createTravelNoticeContent() {
    return `
      <article class="settings-detail-card">
        <h3>Add an upcoming trip</h3>
        <p>
          Providing travel details may help prevent legitimate
          card purchases from being declined.
        </p>
      </article>

      <div class="form-group">
        <label for="travel-destination">
          Destination
        </label>

        <input
          class="standard-input"
          id="travel-destination"
          type="text"
          placeholder="City, state, or country"
        >
      </div>

      <div class="form-group">
        <label for="travel-start-date">
          Departure date
        </label>

        <input
          class="standard-input"
          id="travel-start-date"
          type="date"
        >
      </div>

      <div class="form-group">
        <label for="travel-end-date">
          Return date
        </label>

        <input
          class="standard-input"
          id="travel-end-date"
          type="date"
        >
      </div>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="save-travel"
      >
        Save Travel Notice
      </button>
    `;
  }

  /**
   * Returns digital-wallet content.
   *
   * @returns {string}
   */
  function createWalletContent() {
    return `
      <article class="settings-detail-card">
        <h3>Digital wallet access</h3>
        <p>
          Add your eligible debit card to a supported mobile wallet.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Apple Pay</dt>
          <dd>Available</dd>
        </div>

        <div>
          <dt>Google Wallet</dt>
          <dd>Available</dd>
        </div>

        <div>
          <dt>Samsung Wallet</dt>
          <dd>Available</dd>
        </div>
      </dl>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="add-wallet"
      >
        Add Card to Wallet
      </button>
    `;
  }

  /**
   * Returns security content.
   *
   * @returns {string}
   */
  function createSecurityContent() {
    return `
      <article class="settings-detail-card">
        <h3>Your account is protected</h3>
        <p>
          Review your password, authorized devices, and recent
          sign-in activity.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Password last changed</dt>
          <dd>March 18, 2026</dd>
        </div>

        <div>
          <dt>Two-step verification</dt>
          <dd>Enabled</dd>
        </div>

        <div>
          <dt>Authorized devices</dt>
          <dd>2 devices</dd>
        </div>

        <div>
          <dt>Recent sign-in</dt>
          <dd>Today</dd>
        </div>
      </dl>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="change-password"
      >
        Change Password
      </button>

      <button
        class="button button--secondary settings-modal-action"
        type="button"
        data-modal-action="review-devices"
      >
        Review Devices
      </button>

      <button
        class="button button--secondary settings-modal-action"
        type="button"
        data-modal-action="sign-out-devices"
      >
        Sign Out Other Devices
      </button>
    `;
  }

  /**
   * Returns alert settings.
   *
   * @returns {string}
   */
  function createAlertsContent() {
    return `
      <article class="settings-detail-card">
        <h3>Notification preferences</h3>
        <p>
          Choose which account events should trigger an alert.
        </p>
      </article>

      ${createModalToggle(
        "Low balance alerts",
        "Notify when checking falls below $200.",
        true
      )}

      ${createModalToggle(
        "Deposit alerts",
        "Notify when a deposit is received or held.",
        true
      )}

      ${createModalToggle(
        "Card purchase alerts",
        "Notify for debit-card purchases over $100.",
        true
      )}

      ${createModalToggle(
        "Payment reminders",
        "Notify before scheduled card payments.",
        false
      )}

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="save-alerts"
      >
        Save Preferences
      </button>
    `;
  }

  /**
   * Returns biometric settings.
   *
   * @returns {string}
   */
  function createBiometricContent() {
    const enabled =
      biometricToggle?.checked ?? false;

    return `
      <article class="settings-detail-card">
        <h3>Biometric sign-in</h3>
        <p>
          Use a fingerprint or supported facial recognition
          to access mobile banking.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Current status</dt>
          <dd>${enabled ? "Enabled" : "Disabled"}</dd>
        </div>

        <div>
          <dt>Supported methods</dt>
          <dd>Face or fingerprint</dd>
        </div>
      </dl>

      <div class="settings-modal-note">
        <span aria-hidden="true">i</span>

        <p>
          Your biometric information remains protected by your device
          and is not stored by Ouachita Financial.
        </p>
      </div>
    `;
  }

  /**
   * Returns paperless settings.
   *
   * @returns {string}
   */
  function createPaperlessContent() {
    const enabled =
      paperlessToggle?.checked ?? false;

    return `
      <article class="settings-detail-card">
        <h3>Electronic delivery</h3>
        <p>
          Receive statements, notices, and eligible tax documents
          through mobile and online banking.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Current status</dt>
          <dd>${enabled ? "Paperless" : "Paper delivery"}</dd>
        </div>

        <div>
          <dt>Delivery email</dt>
          <dd>d•••••@email.com</dd>
        </div>
      </dl>
    `;
  }

  /**
   * Returns documents content.
   *
   * @returns {string}
   */
  function createDocumentsContent() {
    return `
      <article class="settings-detail-card">
        <h3>Available documents</h3>
        <p>
          Review recent statements and account notices.
        </p>
      </article>

      ${createDocumentRow(
        "Checking statement",
        "June 2026"
      )}

      ${createDocumentRow(
        "Savings statement",
        "June 2026"
      )}

      ${createDocumentRow(
        "Credit-card statement",
        "July 2026"
      )}

      ${createDocumentRow(
        "Annual tax document",
        "2025"
      )}
    `;
  }

  /**
   * Returns location content.
   *
   * @returns {string}
   */
  function createLocationsContent() {
    return `
      <article class="settings-detail-card">
        <h3>Nearby services</h3>
        <p>
          Search for branches, deposit-enabled ATMs, and surcharge-free ATMs.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Wynne Main Branch</dt>
          <dd>1.4 miles</dd>
        </div>

        <div>
          <dt>Falls Boulevard ATM</dt>
          <dd>2.1 miles</dd>
        </div>

        <div>
          <dt>Cross County ATM</dt>
          <dd>3.6 miles</dd>
        </div>
      </dl>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="open-map"
      >
        View Map
      </button>
    `;
  }

  /**
   * Returns appointment content.
   *
   * @returns {string}
   */
  function createAppointmentContent() {
    return `
      <article class="settings-detail-card">
        <h3>Meet with a banker</h3>
        <p>
          Select an appointment topic and preferred date.
        </p>
      </article>

      <div class="form-group">
        <label for="appointment-topic">
          Appointment topic
        </label>

        <div class="select-wrapper">
          <select id="appointment-topic">
            <option>Open a new account</option>
            <option>Personal lending</option>
            <option>Home lending</option>
            <option>Business banking</option>
            <option>General account help</option>
          </select>

          <span aria-hidden="true">⌄</span>
        </div>
      </div>

      <div class="form-group">
        <label for="appointment-date">
          Preferred date
        </label>

        <input
          class="standard-input"
          id="appointment-date"
          type="date"
        >
      </div>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="schedule-appointment"
      >
        Request Appointment
      </button>
    `;
  }

  /**
 * Returns support content containing the hidden
 * balance-adjustment trigger.
 *
 * @returns {string}
 */
function createSupportContent() {
  return `
    <article class="settings-detail-card">
      <h3
        id="support-secret-trigger"
        tabindex="0"
        role="button"
        aria-label="Contact and support information"
      >
        How can we help?
      </h3>

      <p>
        Contact customer support or send a secure message.
      </p>
    </article>

    <dl class="settings-detail-list">
      <div>
        <dt>Mobile banking support</dt>
        <dd>Mon–Fri, 8 AM–6 PM</dd>
      </div>

      <div>
        <dt>Card support</dt>
        <dd>Available 24 hours</dd>
      </div>

      <div>
        <dt>Secure message response</dt>
        <dd>Within 1 business day</dd>
      </div>
    </dl>

    <button
      class="button button--primary settings-modal-action"
      type="button"
      data-modal-action="send-message"
    >
      Send Secure Message
    </button>

    <button
      class="button button--secondary settings-modal-action"
      type="button"
      data-modal-action="call-support"
    >
      Call Support
    </button>

    <div
      id="secret-money-entry"
      hidden
    >
      <hr>

      <button
        class="button button--secondary settings-modal-action"
        type="button"
        data-modal-action="open-secret-money"
      >
        Report Fraud Money
      </button>
    </div>
  `;
}

  /**
   * Returns budget content.
   *
   * @returns {string}
   */
  function createBudgetContent() {
    return `
      <article class="settings-detail-card">
        <h3>July spending plan</h3>
        <p>
          Set a monthly spending target and compare it with current activity.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Monthly target</dt>
          <dd>$2,000.00</dd>
        </div>

        <div>
          <dt>Spent so far</dt>
          <dd>$1,248.30</dd>
        </div>

        <div>
          <dt>Remaining</dt>
          <dd>$751.70</dd>
        </div>
      </dl>

      <div class="form-group">
        <label for="monthly-budget">
          Update monthly target
        </label>

        <div class="currency-input">
          <span aria-hidden="true">$</span>

          <input
            id="monthly-budget"
            type="number"
            value="2000"
            min="1"
            step="1"
          >
        </div>
      </div>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="save-budget"
      >
        Save Budget
      </button>
    `;
  }

  /**
   * Returns savings-goal content.
   *
   * @returns {string}
   */
  function createSavingsGoalsContent() {
    return `
      <article class="settings-detail-card">
        <h3>Emergency fund</h3>
        <p>
          You have saved $4,120 toward a goal of $6,000.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Current balance</dt>
          <dd>$4,120.00</dd>
        </div>

        <div>
          <dt>Goal amount</dt>
          <dd>$6,000.00</dd>
        </div>

        <div>
          <dt>Progress</dt>
          <dd>68%</dd>
        </div>
      </dl>

      <div class="form-group">
        <label for="savings-goal">
          Update goal amount
        </label>

        <div class="currency-input">
          <span aria-hidden="true">$</span>

          <input
            id="savings-goal"
            type="number"
            value="6000"
            min="1"
            step="1"
          >
        </div>
      </div>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="save-goal"
      >
        Save Goal
      </button>
    `;
  }

  /**
   * Returns credit-score content.
   *
   * @returns {string}
   */
  function createCreditScoreContent() {
    return `
      <article class="settings-detail-card">
        <h3>Credit score: 742</h3>
        <p>
          Your score increased by 8 points since last month.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Rating</dt>
          <dd>Very good</dd>
        </div>

        <div>
          <dt>Updated</dt>
          <dd>July 1, 2026</dd>
        </div>

        <div>
          <dt>Credit utilization</dt>
          <dd>18%</dd>
        </div>

        <div>
          <dt>Payment history</dt>
          <dd>Excellent</dd>
        </div>
      </dl>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="review-credit"
      >
        Review Credit Details
      </button>
    `;
  }

  /**
   * Returns spending insights.
   *
   * @returns {string}
   */
  function createInsightsContent() {
    return `
      <article class="settings-detail-card">
        <h3>July spending insights</h3>
        <p>
          Your spending is currently 9% lower than last month.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>Dining</dt>
          <dd>$214.62</dd>
        </div>

        <div>
          <dt>Transportation</dt>
          <dd>$187.31</dd>
        </div>

        <div>
          <dt>Utilities</dt>
          <dd>$302.47</dd>
        </div>

        <div>
          <dt>Shopping</dt>
          <dd>$168.04</dd>
        </div>
      </dl>

      <div class="settings-modal-note">
        <span aria-hidden="true">i</span>

        <p>
          Your largest increase this month was in utility spending.
        </p>
      </div>
    `;
  }

  /**
   * Returns personal-information content.
   *
   * @returns {string}
   */
  function createPersonalInformationContent() {
    return `
      <article class="settings-detail-card">
        <h3>Contact information</h3>
        <p>
          Keep your email, phone number, and mailing address current.
        </p>
      </article>

      <div class="form-group">
        <label for="profile-name">
          Full name
        </label>

        <input
          class="standard-input"
          id="profile-name"
          type="text"
          value="Darran Thompson"
        >
      </div>

      <div class="form-group">
        <label for="profile-email">
          Email
        </label>

        <input
          class="standard-input"
          id="profile-email"
          type="email"
          value="darran.thompson@email.com"
        >
      </div>

      <div class="form-group">
        <label for="profile-phone">
          Mobile number
        </label>

        <input
          class="standard-input"
          id="profile-phone"
          type="tel"
          value="(870) 555-0148"
        >
      </div>

      <div class="form-group">
        <label for="profile-address">
          Mailing address
        </label>

        <input
          class="standard-input"
          id="profile-address"
          type="text"
          value="104 Ouachita Trail"
        >
      </div>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="save-profile"
      >
        Save Information
      </button>
    `;
  }

  /**
   * Returns privacy content.
   *
   * @returns {string}
   */
  function createPrivacyContent() {
    return `
      <article class="settings-detail-card">
        <h3>Privacy and legal notices</h3>
        <p>
          Review account agreements, disclosures, and privacy notices.
        </p>
      </article>

      ${createDisclosureRow(
        "Online banking agreement"
      )}

      ${createDisclosureRow(
        "Privacy notice"
      )}

      ${createDisclosureRow(
        "Funds availability disclosure"
      )}

      ${createDisclosureRow(
        "Electronic communications consent"
      )}

      ${createDisclosureRow(
        "Fee schedule"
      )}
    `;
  }

  /**
   * Returns help-center content.
   *
   * @returns {string}
   */
  function createHelpContent() {
    return `
      <article class="settings-detail-card">
        <h3>Mobile banking help</h3>
        <p>
          Review common questions or contact support for assistance.
        </p>
      </article>

      <dl class="settings-detail-list">
        <div>
          <dt>How do I lock my card?</dt>
          <dd>Card controls</dd>
        </div>

        <div>
          <dt>Where are my statements?</dt>
          <dd>Documents</dd>
        </div>

        <div>
          <dt>How long do deposits take?</dt>
          <dd>1–2 business days</dd>
        </div>

        <div>
          <dt>Can I schedule payments?</dt>
          <dd>Move Money</dd>
        </div>
      </dl>

      <button
        class="button button--primary settings-modal-action"
        type="button"
        data-modal-action="send-message"
      >
        Contact Support
      </button>
    `;
  }

  /**
   * Creates a modal toggle row.
   *
   * @param {string} title
   * @param {string} description
   * @param {boolean} checked
   * @returns {string}
   */
  function createModalToggle(
    title,
    description,
    checked
  ) {
    return `
      <label class="settings-row settings-modal-toggle-row">
        <span class="settings-row__content">
          <strong>${escapeHtml(title)}</strong>
          <small>${escapeHtml(description)}</small>
        </span>

        <span class="settings-toggle">
          <input
            type="checkbox"
            ${checked ? "checked" : ""}
            aria-label="${escapeHtml(title)}"
          >

          <span aria-hidden="true"></span>
        </span>
      </label>
    `;
  }

  /**
   * Creates a document row.
   *
   * @param {string} title
   * @param {string} date
   * @returns {string}
   */
  function createDocumentRow(title, date) {
    return `
      <button
        class="settings-row"
        type="button"
        data-modal-action="download-document"
      >
        <span class="settings-row__content">
          <strong>${escapeHtml(title)}</strong>
          <small>${escapeHtml(date)}</small>
        </span>

        <span
          class="settings-row__arrow"
          aria-hidden="true"
        >
          ↓
        </span>
      </button>
    `;
  }

  /**
   * Creates a disclosure row.
   *
   * @param {string} title
   * @returns {string}
   */
  function createDisclosureRow(title) {
    return `
      <button
        class="settings-row"
        type="button"
        data-modal-action="view-disclosure"
      >
        <span class="settings-row__content">
          <strong>${escapeHtml(title)}</strong>
          <small>View document</small>
        </span>

        <span
          class="settings-row__arrow"
          aria-hidden="true"
        >
          ›
        </span>
      </button>
    `;
  }

  /**
   * Displays a temporary toast.
   *
   * @param {string} message
   */
  function showToast(message) {
    document
      .querySelector(".dashboard-toast")
      ?.remove();

    const toast = document.createElement("div");

    toast.className = "dashboard-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.textContent = message;

    document.body.appendChild(toast);

    window.requestAnimationFrame(() => {
      toast.classList.add(
        "dashboard-toast--visible"
      );
    });

    window.setTimeout(() => {
      toast.classList.remove(
        "dashboard-toast--visible"
      );

      window.setTimeout(() => {
        toast.remove();
      }, 250);
    }, 2300);
  }

  /**
   * Applies a loading state to a button.
   *
   * @param {HTMLButtonElement} button
   * @param {boolean} loading
   * @param {string} label
   */
  function setButtonLoading(
    button,
    loading,
    label
  ) {
    button.disabled = loading;

    button.setAttribute(
      "aria-busy",
      String(loading)
    );

    button.innerHTML = loading
      ? `
        <span
          class="button-spinner"
          aria-hidden="true"
        ></span>

        <span>${escapeHtml(label)}</span>
      `
      : escapeHtml(label);
  }

  /**
   * Reads a local preference.
   *
   * @param {string} key
   * @returns {string|null}
   */
  function readPreference(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn(
        `Could not read "${key}".`,
        error
      );

      return null;
    }
  }

  /**
   * Saves a local preference.
   *
   * @param {string} key
   * @param {string} value
   */
  function savePreference(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn(
        `Could not save "${key}".`,
        error
      );
    }
  }

  /**
   * Escapes text before HTML insertion.
   *
   * @param {string} value
   * @returns {string}
   */
  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  /**
   * Creates a timed delay.
   *
   * @param {number} milliseconds
   * @returns {Promise<void>}
   */
  function createDelay(milliseconds) {
    return new Promise((resolve) => {
      window.setTimeout(
        resolve,
        milliseconds
      );
    });
  }
});