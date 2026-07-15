"use strict";

/* =========================================================
   OUACHITA FINANCIAL
   Shared Persistent Banking Data
   ========================================================= */

window.OuachitaBank = (() => {
  const STORAGE_KEY = "ouachitaBankState";
  const STATE_VERSION = 1;

  const DEFAULT_STATE = {
    version: STATE_VERSION,

    customer: {
      firstName: "Darran",
      lastName: "Thompson",
      fullName: "Darran Thompson",
      onlineId: "darran2005",
      email: "darran.thompson@email.com",
      phone: "(870) 555-0148",
      address: "104 Ouachita Trail",
      customerSince: 2021
    },

    accounts: {
      checking: {
        id: "checking",
        name: "LifeGreen Checking",
        shortName: "Checking",
        lastFour: "4821",
        type: "checking",
        balance: 2846.27,
        availableBalance: 2846.27
      },

      savings: {
        id: "savings",
        name: "Reserve Savings",
        shortName: "Savings",
        lastFour: "1753",
        type: "savings",
        balance: 4120,
        availableBalance: 4120
      },

      credit: {
        id: "credit",
        name: "Cash Rewards Visa",
        shortName: "Credit Card",
        lastFour: "9931",
        type: "credit",
        balance: 1495.92,
        statementBalance: 1212.48,
        minimumPayment: 45,
        creditLimit: 5000,
        availableCredit: 3504.08,
        dueDate: "2026-08-16"
      }
    },

    transactions: [
      {
        id: "transaction-001",
        accountId: "checking",
        title: "Direct Deposit",
        description: "Payroll deposit",
        category: "Income",
        amount: 1850,
        date: "2026-07-15",
        status: "completed",
        createdAt: "2026-07-15T08:00:00"
      },
      {
        id: "transaction-002",
        accountId: "checking",
        title: "Delta Grocery",
        description: "Groceries",
        category: "Food",
        amount: -86.42,
        date: "2026-07-14",
        status: "completed",
        createdAt: "2026-07-14T16:30:00"
      },
      {
        id: "transaction-003",
        accountId: "checking",
        title: "Ouachita Fuel",
        description: "Fuel purchase",
        category: "Transportation",
        amount: -42.18,
        date: "2026-07-13",
        status: "completed",
        createdAt: "2026-07-13T11:15:00"
      },
      {
        id: "transaction-004",
        accountId: "savings",
        title: "Monthly Savings",
        description: "Transfer from checking",
        category: "Transfer",
        amount: 300,
        date: "2026-07-10",
        status: "completed",
        createdAt: "2026-07-10T09:00:00"
      }
    ],

    scheduledActivity: [
      {
        id: "scheduled-001",
        type: "bill-payment",
        title: "Entergy Utility",
        accountId: "checking",
        amount: 118.43,
        date: "2026-08-02",
        status: "scheduled"
      },
      {
        id: "scheduled-002",
        type: "card-payment",
        title: "Cash Rewards Visa",
        accountId: "checking",
        amount: 45,
        date: "2026-08-14",
        status: "scheduled"
      }
    ],

    deposits: [
      {
        id: "deposit-001",
        accountId: "checking",
        amount: 425,
        submittedDate: "2026-07-08",
        availabilityDate: "2026-07-10",
        status: "completed",
        confirmation: "MD-425810"
      },
      {
        id: "deposit-002",
        accountId: "savings",
        amount: 180,
        submittedDate: "2026-06-28",
        availabilityDate: "2026-06-30",
        status: "completed",
        confirmation: "MD-180928"
      }
    ],

    preferences: {
      balancesHidden: false,
      cardLocked: false,
      biometricEnabled: true,
      paperlessEnabled: true,
      alerts: {
        lowBalance: true,
        deposits: true,
        cardPurchases: true,
        paymentReminders: false
      }
    },

    drafts: {
      login: {},
      transfer: {},
      billPayment: {},
      cardPayment: {},
      deposit: {},
      profile: {},
      travelNotice: {},
      appointment: {},
      budget: {},
      savingsGoal: {}
    },

    security: {
      authenticated: false,
      lastSignIn: null
    }
  };

  /**
   * Creates a safe independent copy of a value.
   *
   * @param {*} value
   * @returns {*}
   */
  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  /**
   * Merges saved state with the latest default structure.
   *
   * @param {Object} defaults
   * @param {Object} saved
   * @returns {Object}
   */
  function mergeState(defaults, saved) {
    if (
      typeof defaults !== "object" ||
      defaults === null ||
      Array.isArray(defaults)
    ) {
      return saved !== undefined ? saved : defaults;
    }

    const result = { ...defaults };

    Object.keys(saved ?? {}).forEach((key) => {
      const savedValue = saved[key];
      const defaultValue = defaults[key];

      if (
        typeof savedValue === "object" &&
        savedValue !== null &&
        !Array.isArray(savedValue) &&
        typeof defaultValue === "object" &&
        defaultValue !== null &&
        !Array.isArray(defaultValue)
      ) {
        result[key] = mergeState(
          defaultValue,
          savedValue
        );
      } else {
        result[key] = savedValue;
      }
    });

    return result;
  }

  /**
   * Loads the complete bank state.
   *
   * @returns {Object}
   */
  function getState() {
    try {
      const savedState = localStorage.getItem(
        STORAGE_KEY
      );

      if (!savedState) {
        const initialState = clone(DEFAULT_STATE);
        saveState(initialState);
        return initialState;
      }

      const parsedState = JSON.parse(savedState);

      return mergeState(
        clone(DEFAULT_STATE),
        parsedState
      );
    } catch (error) {
      console.warn(
        "Unable to load saved banking data.",
        error
      );

      return clone(DEFAULT_STATE);
    }
  }

  /**
   * Saves the complete bank state.
   *
   * @param {Object} state
   * @returns {Object}
   */
  function saveState(state) {
    const stateToSave = {
      ...state,
      version: STATE_VERSION
    };

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(stateToSave)
      );
    } catch (error) {
      console.warn(
        "Unable to save banking data.",
        error
      );
    }

    notifyStateChanged(stateToSave);

    return stateToSave;
  }

  /**
   * Updates state through a callback.
   *
   * @param {(state: Object) => void} updater
   * @returns {Object}
   */
  function updateState(updater) {
    const state = getState();

    if (typeof updater === "function") {
      updater(state);
    }

    return saveState(state);
  }

  /**
   * Returns one account.
   *
   * @param {string} accountId
   * @returns {Object|null}
   */
  function getAccount(accountId) {
    const state = getState();

    return state.accounts[accountId] ?? null;
  }

  /**
   * Returns all accounts.
   *
   * @returns {Object}
   */
  function getAccounts() {
    return getState().accounts;
  }

  /**
   * Changes an account balance by a specified amount.
   *
   * Positive values add money.
   * Negative values subtract money.
   *
   * @param {string} accountId
   * @param {number} amount
   * @returns {Object}
   */
  function adjustBalance(accountId, amount) {
    const numericAmount = Number(amount);

    if (!Number.isFinite(numericAmount)) {
      throw new Error("The balance adjustment is invalid.");
    }

    return updateState((state) => {
      const account = state.accounts[accountId];

      if (!account) {
        throw new Error(
          `Account "${accountId}" was not found.`
        );
      }

      if (account.type === "credit") {
        account.balance = roundMoney(
          account.balance - numericAmount
        );

        account.availableCredit = roundMoney(
          account.creditLimit - account.balance
        );

        return;
      }

      const nextBalance = roundMoney(
        account.balance + numericAmount
      );

      if (nextBalance < 0) {
        throw new Error(
          "The account does not have enough available funds."
        );
      }

      account.balance = nextBalance;
      account.availableBalance = nextBalance;
    });
  }

  /**
   * Transfers money between two deposit accounts.
   *
   * @param {Object} transfer
   * @param {string} transfer.fromAccountId
   * @param {string} transfer.toAccountId
   * @param {number} transfer.amount
   * @param {string} [transfer.memo]
   * @param {string} [transfer.date]
   * @returns {Object}
   */
  function transferMoney({
    fromAccountId,
    toAccountId,
    amount,
    memo = "",
    date = createLocalDateString(new Date())
  }) {
    const numericAmount = roundMoney(Number(amount));

    if (
      !Number.isFinite(numericAmount) ||
      numericAmount <= 0
    ) {
      throw new Error(
        "Enter a valid transfer amount."
      );
    }

    if (fromAccountId === toAccountId) {
      throw new Error(
        "The transfer accounts must be different."
      );
    }

    let transferResult = null;

    updateState((state) => {
      const fromAccount =
        state.accounts[fromAccountId];

      const toAccount =
        state.accounts[toAccountId];

      if (!fromAccount || !toAccount) {
        throw new Error(
          "One of the selected accounts was not found."
        );
      }

      if (
        fromAccount.type === "credit" ||
        toAccount.type === "credit"
      ) {
        throw new Error(
          "This transfer only supports checking and savings accounts."
        );
      }

      if (
        fromAccount.availableBalance <
        numericAmount
      ) {
        throw new Error(
          "The transfer amount exceeds the available balance."
        );
      }

      fromAccount.balance = roundMoney(
        fromAccount.balance - numericAmount
      );

      fromAccount.availableBalance =
        fromAccount.balance;

      toAccount.balance = roundMoney(
        toAccount.balance + numericAmount
      );

      toAccount.availableBalance =
        toAccount.balance;

      const transferId = createId("transfer");
      const timestamp = new Date().toISOString();

      const outgoingTransaction = {
        id: createId("transaction"),
        linkedTransferId: transferId,
        accountId: fromAccountId,
        title: `Transfer to ${toAccount.name}`,
        description: memo || "Account transfer",
        category: "Transfer",
        amount: -numericAmount,
        date,
        status: "completed",
        createdAt: timestamp
      };

      const incomingTransaction = {
        id: createId("transaction"),
        linkedTransferId: transferId,
        accountId: toAccountId,
        title: `Transfer from ${fromAccount.name}`,
        description: memo || "Account transfer",
        category: "Transfer",
        amount: numericAmount,
        date,
        status: "completed",
        createdAt: timestamp
      };

      state.transactions.unshift(
        outgoingTransaction,
        incomingTransaction
      );

      transferResult = {
        transferId,
        fromAccount: clone(fromAccount),
        toAccount: clone(toAccount),
        amount: numericAmount,
        outgoingTransaction,
        incomingTransaction
      };
    });

    return transferResult;
  }

  /**
   * Adds a transaction record.
   *
   * @param {Object} transaction
   * @returns {Object}
   */
  function addTransaction(transaction) {
    const newTransaction = {
      id:
        transaction.id ??
        createId("transaction"),
      accountId: transaction.accountId,
      title:
        transaction.title ??
        "Account activity",
      description:
        transaction.description ?? "",
      category:
        transaction.category ?? "Other",
      amount: roundMoney(
        Number(transaction.amount) || 0
      ),
      date:
        transaction.date ??
        createLocalDateString(new Date()),
      status:
        transaction.status ?? "completed",
      createdAt:
        transaction.createdAt ??
        new Date().toISOString()
    };

    updateState((state) => {
      state.transactions.unshift(
        newTransaction
      );
    });

    return newTransaction;
  }

  /**
   * Returns transactions for one account.
   *
   * @param {string} accountId
   * @returns {Object[]}
   */
  function getTransactions(accountId) {
    const transactions =
      getState().transactions;

    if (!accountId) {
      return transactions;
    }

    return transactions.filter(
      (transaction) =>
        transaction.accountId === accountId
    );
  }

  /**
   * Saves a form draft.
   *
   * @param {string} draftName
   * @param {Object} values
   */
  function saveDraft(draftName, values) {
    updateState((state) => {
      state.drafts[draftName] = {
        ...(state.drafts[draftName] ?? {}),
        ...values,
        updatedAt: new Date().toISOString()
      };
    });
  }

  /**
   * Returns a saved form draft.
   *
   * @param {string} draftName
   * @returns {Object}
   */
  function getDraft(draftName) {
    const state = getState();

    return state.drafts[draftName] ?? {};
  }

  /**
   * Clears one saved form draft.
   *
   * @param {string} draftName
   */
  function clearDraft(draftName) {
    updateState((state) => {
      state.drafts[draftName] = {};
    });
  }

  /**
   * Saves a preference.
   *
   * @param {string} preferenceName
   * @param {*} value
   */
  function savePreference(
    preferenceName,
    value
  ) {
    updateState((state) => {
      state.preferences[preferenceName] =
        value;
    });
  }

  /**
   * Returns a preference.
   *
   * @param {string} preferenceName
   * @returns {*}
   */
  function getPreference(preferenceName) {
    return getState()
      .preferences[preferenceName];
  }

  /**
   * Saves customer information.
   *
   * @param {Object} changes
   */
  function updateCustomer(changes) {
    return updateState((state) => {
      state.customer = {
        ...state.customer,
        ...changes
      };

      if (
        changes.firstName ||
        changes.lastName
      ) {
        state.customer.fullName = [
          state.customer.firstName,
          state.customer.lastName
        ]
          .filter(Boolean)
          .join(" ");
      }
    });
  }

  /**
   * Marks the user authenticated.
   */
  function signIn() {
    updateState((state) => {
      state.security.authenticated = true;
      state.security.lastSignIn =
        new Date().toISOString();
    });

    try {
      sessionStorage.setItem(
        "ouachitaAuthenticated",
        "true"
      );

      sessionStorage.setItem(
        "ouachitaCustomer",
        "Darran"
      );
    } catch (error) {
      console.warn(
        "Unable to create the sign-in session.",
        error
      );
    }
  }

  /**
   * Clears the authenticated browser session.
   */
  function signOut() {
    updateState((state) => {
      state.security.authenticated = false;
    });

    try {
      sessionStorage.removeItem(
        "ouachitaAuthenticated"
      );

      sessionStorage.removeItem(
        "ouachitaCustomer"
      );
    } catch (error) {
      console.warn(
        "Unable to clear the sign-in session.",
        error
      );
    }
  }

  /**
   * Checks the current browser session.
   *
   * @returns {boolean}
   */
  function isAuthenticated() {
    try {
      return (
        sessionStorage.getItem(
          "ouachitaAuthenticated"
        ) === "true"
      );
    } catch (error) {
      return false;
    }
  }

  /**
   * Restores the original demonstration data.
   */
  function resetAllData() {
    const freshState = clone(DEFAULT_STATE);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(freshState)
      );
    } catch (error) {
      console.warn(
        "Unable to reset banking data.",
        error
      );
    }

    notifyStateChanged(freshState);

    return freshState;
  }

  /**
   * Announces state changes to the current page.
   *
   * @param {Object} state
   */
  function notifyStateChanged(state) {
    window.dispatchEvent(
      new CustomEvent(
        "ouachitaBankStateChanged",
        {
          detail: clone(state)
        }
      )
    );
  }

  /**
   * Creates a unique record ID.
   *
   * @param {string} prefix
   * @returns {string}
   */
  function createId(prefix) {
    const randomPart = Math.random()
      .toString(36)
      .slice(2, 9);

    return `${prefix}-${Date.now()}-${randomPart}`;
  }

  /**
   * Rounds a number to two decimal places.
   *
   * @param {number} amount
   * @returns {number}
   */
  function roundMoney(amount) {
    return Math.round(
      (amount + Number.EPSILON) * 100
    ) / 100;
  }

  /**
   * Creates a local YYYY-MM-DD string.
   *
   * @param {Date} date
   * @returns {string}
   */
  function createLocalDateString(date) {
    const year = date.getFullYear();

    const month = String(
      date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
      date.getDate()
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
  }

  return {
    getState,
    saveState,
    updateState,

    getAccount,
    getAccounts,
    adjustBalance,
    transferMoney,

    addTransaction,
    getTransactions,

    saveDraft,
    getDraft,
    clearDraft,

    savePreference,
    getPreference,

    updateCustomer,

    signIn,
    signOut,
    isAuthenticated,

    resetAllData,

    formatCurrency(amount) {
      return new Intl.NumberFormat(
        "en-US",
        {
          style: "currency",
          currency: "USD"
        }
      ).format(Number(amount) || 0);
    }
  };

})();