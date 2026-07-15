"use strict";

/* =========================================================
   OUACHITA FINANCIAL
   Accounts Page Interactions
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const accountsPage = document.querySelector(".accounts-page");

  const accountTabs = Array.from(
    document.querySelectorAll("[data-account-tab]")
  );

  const accountPanels = Array.from(
    document.querySelectorAll("[data-account-panel]")
  );

  const balanceToggle = document.querySelector(
    "#accounts-balance-toggle"
  );

  const balanceElements = document.querySelectorAll("[data-balance]");

  const transactionSearchInput = document.querySelector(
    "#transaction-search-input"
  );

  const transactionGroups = Array.from(
    document.querySelectorAll(".transaction-date-group")
  );

  const transactionRows = Array.from(
    document.querySelectorAll(
      ".transaction-row--button[data-transaction-name]"
    )
  );

  const loadMoreButton = document.querySelector(
    "#load-more-transactions"
  );

  const filterButton = document.querySelector(
    "#transaction-filter-button"
  );

  const statementsButtons = document.querySelectorAll(
    '[data-account-action="statements"]'
  );

  const accountMenuButton = document.querySelector(
    "#accounts-menu-button"
  );

    initializeSavedAccountData();

  window.addEventListener(
    "ouachitaBankStateChanged",
    renderSavedAccountData
  );

  const BALANCE_VISIBILITY_KEY = "ouachitaBalancesHidden";

  initializeAccountSelection();
  initializeTabKeyboardControls();
  initializeBalanceVisibility();
  initializeTransactionSearch();
  initializeLoadMore();
  initializeFilterButton();
  initializeStatements();
  initializeAccountMenu();

  /**
   * Selects an account from the URL or defaults to checking.
   */
  function initializeAccountSelection() {
    const parameters = new URLSearchParams(window.location.search);
    const requestedAccount = parameters.get("account");

    const accountExists = accountTabs.some(
      (tab) => tab.dataset.accountTab === requestedAccount
    );

    const initialAccount = accountExists
      ? requestedAccount
      : "checking";

    selectAccount(initialAccount, false);

    accountTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const account = tab.dataset.accountTab;

        if (account) {
          selectAccount(account, true);
        }
      });
    });
  }

  /**
   * Activates an account tab and its matching panel.
   *
   * @param {string} account
   * @param {boolean} updateUrl
   */
  function selectAccount(account, updateUrl) {
    accountTabs.forEach((tab) => {
      const isSelected =
        tab.dataset.accountTab === account;

      tab.classList.toggle(
        "account-selector__item--active",
        isSelected
      );

      tab.setAttribute(
        "aria-selected",
        String(isSelected)
      );

      tab.tabIndex = isSelected ? 0 : -1;
    });

    accountPanels.forEach((panel) => {
      const isSelected =
        panel.dataset.accountPanel === account;

      panel.hidden = !isSelected;
    });

    if (updateUrl) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("account", account);

      window.history.replaceState(
        {},
        "",
        nextUrl
      );
    }
  }

  /**
   * Enables arrow-key navigation between tabs.
   */
  function initializeTabKeyboardControls() {
    accountTabs.forEach((tab, index) => {
      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;

        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % accountTabs.length;
        }

        if (event.key === "ArrowLeft") {
          nextIndex =
            (index - 1 + accountTabs.length) %
            accountTabs.length;
        }

        if (event.key === "Home") {
          nextIndex = 0;
        }

        if (event.key === "End") {
          nextIndex = accountTabs.length - 1;
        }

        if (nextIndex === null) {
          return;
        }

        event.preventDefault();

        const nextTab = accountTabs[nextIndex];
        const nextAccount = nextTab.dataset.accountTab;

        if (nextAccount) {
          selectAccount(nextAccount, true);
          nextTab.focus();
        }
      });
    });
  }

  /**
   * Initializes balance masking.
   */
  function initializeBalanceVisibility() {
    if (!accountsPage || !balanceToggle) {
      return;
    }

    const balancesWereHidden =
      readPreference(BALANCE_VISIBILITY_KEY) === "true";

    updateBalanceVisibility(balancesWereHidden);

    balanceToggle.addEventListener("click", () => {
      const balancesAreHidden =
        accountsPage.classList.contains("balance-hidden");

      const shouldHide = !balancesAreHidden;

      updateBalanceVisibility(shouldHide);
      savePreference(
        BALANCE_VISIBILITY_KEY,
        String(shouldHide)
      );
    });
  }

   /**
   * Shows or masks live account values.
   *
   * @param {boolean} shouldHide
   */
  function updateBalanceVisibility(shouldHide) {
    if (!accountsPage || !balanceToggle) {
      return;
    }

    accountsPage.classList.toggle(
      "balance-hidden",
      shouldHide
    );

    const liveBalanceElements =
      document.querySelectorAll(
        [
          "[data-account-balance]",
          "[data-available-balance]",
          "[data-available-credit]",
          "[data-credit-limit]",
          "[data-minimum-payment]",
          "[data-statement-balance]"
        ].join(",")
      );

    liveBalanceElements.forEach((element) => {
      const savedValue =
        element.dataset.savedValue ||
        element.dataset.balance ||
        element.textContent.trim();

      element.dataset.savedValue = savedValue;
      element.dataset.balance = savedValue;

      element.textContent = shouldHide
        ? createBalanceMask(savedValue)
        : savedValue;
    });

    balanceToggle.setAttribute(
      "aria-pressed",
      String(shouldHide)
    );

    balanceToggle.setAttribute(
      "aria-label",
      shouldHide
        ? "Show account balances"
        : "Hide account balances"
    );

    balanceToggle.innerHTML = `
      ${
        shouldHide
          ? createHiddenEyeIcon()
          : createVisibleEyeIcon()
      }

      <span>
        ${
          shouldHide
            ? "Show balances"
            : "Hide balances"
        }
      </span>
    `;
  }

  /**
   * Creates a readable privacy mask.
   *
   * @param {string} value
   * @returns {string}
   */
  function createBalanceMask(value) {
    const dotCount = Math.min(
      Math.max(value.length - 3, 5),
      8
    );

    return "•".repeat(dotCount);
  }

  /**
   * Filters visible transaction rows as the user types.
   */
  function initializeTransactionSearch() {
    if (!transactionSearchInput) {
      return;
    }

    transactionSearchInput.addEventListener("input", () => {
      const query = transactionSearchInput.value
        .trim()
        .toLowerCase();

      filterTransactions(query);
    });
  }

  /**
   * Filters transaction rows and hides empty date groups.
   *
   * @param {string} query
   */
  function filterTransactions(query) {
    let visibleTransactionCount = 0;

    transactionRows.forEach((row) => {
      const merchantName =
        row.dataset.transactionName?.toLowerCase() ?? "";

      const rowText =
        row.textContent?.toLowerCase() ?? "";

      const matches =
        !query ||
        merchantName.includes(query) ||
        rowText.includes(query);

      row.classList.toggle(
        "transaction-row--hidden",
        !matches
      );

      if (matches) {
        visibleTransactionCount += 1;
      }
    });

    transactionGroups.forEach((group) => {
      const visibleRows = group.querySelectorAll(
        ".transaction-row--button:not(.transaction-row--hidden)"
      );

      group.classList.toggle(
        "transaction-date-group--hidden",
        visibleRows.length === 0
      );
    });

    updateEmptySearchState(
      query,
      visibleTransactionCount
    );
  }

  /**
   * Displays an empty-search message when needed.
   *
   * @param {string} query
   * @param {number} visibleCount
   */
  function updateEmptySearchState(query, visibleCount) {
    const existingMessage = document.querySelector(
      ".transaction-search-empty"
    );

    if (!query || visibleCount > 0) {
      existingMessage?.remove();
      return;
    }

    if (existingMessage) {
      return;
    }

    const message = document.createElement("div");
    message.className = "transaction-search-empty";
    message.setAttribute("role", "status");
    message.textContent =
      `No transactions found for “${query}”.`;

    loadMoreButton?.insertAdjacentElement(
      "beforebegin",
      message
    );
  }

  /**
   * Simulates loading more transactions.
   */
  function initializeLoadMore() {
    if (!loadMoreButton) {
      return;
    }

    loadMoreButton.addEventListener("click", async () => {
      setButtonLoading(
        loadMoreButton,
        true,
        "Loading transactions"
      );

      await createDelay(700);

      appendAdditionalTransactions();

      setButtonLoading(
        loadMoreButton,
        false,
        "All transactions loaded"
      );

      loadMoreButton.disabled = true;
    });
  }

  /**
   * Adds more transaction records to the checking panel.
   */
  function appendAdditionalTransactions() {
    const transactionsSection = document.querySelector(
      ".account-transactions-section"
    );

    if (!transactionsSection || !loadMoreButton) {
      return;
    }

    const additionalGroup = document.createElement("div");
    additionalGroup.className = "transaction-date-group";

    additionalGroup.innerHTML = `
      <h3>July 10</h3>

      <div class="transaction-list">
        <button
          class="transaction-row transaction-row--button"
          type="button"
          data-transaction-name="Arkansas Wireless"
        >
          <span
            class="transaction-row__icon"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <rect x="7" y="2" width="10" height="20" rx="2"></rect>
              <path d="M11 18h2"></path>
            </svg>
          </span>

          <span class="transaction-row__details">
            <strong>Arkansas Wireless</strong>
            <small>Mobile service</small>
          </span>

          <span class="transaction-row__right">
            <strong>−$74.99</strong>
            <small>$2,220.68</small>
          </span>
        </button>

        <button
          class="transaction-row transaction-row--button"
          type="button"
          data-transaction-name="Delta Pharmacy"
        >
          <span
            class="transaction-row__icon"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 24 24"
              width="21"
              height="21"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M10 3h4v18h-4Z"></path>
              <path d="M3 10h18v4H3Z"></path>
            </svg>
          </span>

          <span class="transaction-row__details">
            <strong>Delta Pharmacy</strong>
            <small>Health</small>
          </span>

          <span class="transaction-row__right">
            <strong>−$18.42</strong>
            <small>$2,295.67</small>
          </span>
        </button>
      </div>
    `;

    loadMoreButton.insertAdjacentElement(
      "beforebegin",
      additionalGroup
    );

    const newRows = Array.from(
      additionalGroup.querySelectorAll(
        ".transaction-row--button"
      )
    );

    newRows.forEach((row) => {
      row.addEventListener("click", () => {
        showToast(
          `${row.dataset.transactionName} transaction selected.`
        );
      });
    });
  }

  /**
   * Simulates opening transaction filtering options.
   */
  function initializeFilterButton() {
    if (!filterButton) {
      return;
    }

    filterButton.addEventListener("click", () => {
      showToast(
        "Transaction filters will include date, amount, and category."
      );
    });
  }

  /**
   * Connects statement buttons.
   */
  function initializeStatements() {
    statementsButtons.forEach((button) => {
      button.addEventListener("click", () => {
        showToast(
          "Your monthly statements are being prepared."
        );
      });
    });

    const parameters = new URLSearchParams(
      window.location.search
    );

    if (parameters.get("view") === "statements") {
      window.setTimeout(() => {
        showToast(
          "Statements are available from the account options."
        );
      }, 300);
    }
  }

  /**
   * Connects the header menu button.
   */
  function initializeAccountMenu() {
    accountMenuButton?.addEventListener("click", () => {
      showToast(
        "Account settings, alerts, and document options."
      );
    });
  }

  /**
   * Displays a temporary notification.
   *
   * @param {string} message
   */
  function showToast(message) {
    const oldToast = document.querySelector(
      ".dashboard-toast"
    );

    oldToast?.remove();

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
    }, 2200);
  }

  /**
   * Applies a loading state to a button.
   *
   * @param {HTMLButtonElement} button
   * @param {boolean} isLoading
   * @param {string} text
   */
  function setButtonLoading(button, isLoading, text) {
    button.disabled = isLoading;
    button.setAttribute(
      "aria-busy",
      String(isLoading)
    );

    button.innerHTML = isLoading
      ? `
        <span
          class="button-spinner"
          aria-hidden="true"
        ></span>
        <span>${text}</span>
      `
      : text;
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
   * Creates a timed delay.
   *
   * @param {number} milliseconds
   * @returns {Promise<void>}
   */
  function createDelay(milliseconds) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, milliseconds);
    });
  }

  /**
   * Returns the visible eye icon.
   *
   * @returns {string}
   */
  function createVisibleEyeIcon() {
    return `
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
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
   * Returns the hidden eye icon.
   *
   * @returns {string}
   */
  function createHiddenEyeIcon() {
    return `
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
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
   * Confirms the shared banking state is available.
   */
  function initializeSavedAccountData() {
    if (!window.OuachitaBank) {
      console.error(
        "OuachitaBank is unavailable. Make sure bank-data.js loads before accounts.js."
      );

      return;
    }

    renderSavedAccountData();
  }

  /**
   * Renders all current account values.
   */
  function renderSavedAccountData() {
    if (!window.OuachitaBank) {
      return;
    }

    const accounts = OuachitaBank.getAccounts();

    renderAccountBalances(accounts);
    renderAvailableBalances(accounts);
    renderCreditDetails(accounts.credit);

    /*
     * Reapply privacy mode after inserting new values.
     */
    const balancesAreHidden =
      accountsPage?.classList.contains(
        "balance-hidden"
      );

    updateBalanceVisibility(
      Boolean(balancesAreHidden)
    );
  }

  /**
   * Renders checking, savings, and credit balances.
   *
   * @param {Object} accounts
   */
  function renderAccountBalances(accounts) {
    document
      .querySelectorAll("[data-account-balance]")
      .forEach((element) => {
        const accountId =
          element.dataset.accountBalance;

        const account = accounts[accountId];

        if (!account) {
          return;
        }

        setAccountValue(
          element,
          account.balance
        );
      });
  }

  /**
   * Renders deposit-account available balances.
   *
   * @param {Object} accounts
   */
  function renderAvailableBalances(accounts) {
    document
      .querySelectorAll("[data-available-balance]")
      .forEach((element) => {
        const accountId =
          element.dataset.availableBalance;

        const account = accounts[accountId];

        if (!account) {
          return;
        }

        const availableBalance =
          account.availableBalance ??
          account.balance;

        setAccountValue(
          element,
          availableBalance
        );
      });
  }

  /**
   * Renders credit-card-specific values.
   *
   * @param {Object} creditAccount
   */
  function renderCreditDetails(creditAccount) {
    if (!creditAccount) {
      return;
    }

    document
      .querySelectorAll("[data-available-credit]")
      .forEach((element) => {
        const availableCredit =
          creditAccount.availableCredit ??
          (
            Number(creditAccount.creditLimit ?? 0) -
            Number(creditAccount.balance ?? 0)
          );

        setAccountValue(
          element,
          availableCredit
        );
      });

    document
      .querySelectorAll("[data-credit-limit]")
      .forEach((element) => {
        setAccountValue(
          element,
          creditAccount.creditLimit
        );
      });

    document
      .querySelectorAll("[data-minimum-payment]")
      .forEach((element) => {
        setAccountValue(
          element,
          creditAccount.minimumPayment
        );
      });

    document
      .querySelectorAll("[data-statement-balance]")
      .forEach((element) => {
        setAccountValue(
          element,
          creditAccount.statementBalance
        );
      });
  }

  /**
   * Stores and displays one formatted account value.
   *
   * @param {HTMLElement} element
   * @param {number} amount
   */
  function setAccountValue(element, amount) {
    const formattedAmount =
      OuachitaBank.formatCurrency(amount);

    element.dataset.balance = formattedAmount;
    element.dataset.savedValue = formattedAmount;

    const balancesAreHidden =
      accountsPage?.classList.contains(
        "balance-hidden"
      );

    element.textContent = balancesAreHidden
      ? createBalanceMask(formattedAmount)
      : formattedAmount;
  }
});