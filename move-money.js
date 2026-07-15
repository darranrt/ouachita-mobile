"use strict";

/* =========================================================
   OUACHITA FINANCIAL
   Move Money Page Interactions
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const serviceTabs = Array.from(
    document.querySelectorAll("[data-money-service]")
  );

  const servicePanels = Array.from(
    document.querySelectorAll("[data-money-service-panel]")
  );

  const transferForm = document.querySelector("#transfer-form");
  const billPaymentForm = document.querySelector("#bill-payment-form");
  const cardPaymentForm = document.querySelector("#card-payment-form");

  const transferFrom = document.querySelector("#transfer-from");
  const transferTo = document.querySelector("#transfer-to");
  const transferAmount = document.querySelector("#transfer-amount");
  const transferDate = document.querySelector("#transfer-date");
  const transferFrequency = document.querySelector("#transfer-frequency");
  const transferMemo = document.querySelector("#transfer-memo");
  const transferError = document.querySelector("#transfer-error");

  const accountSwapButton = document.querySelector(
    "#account-swap-button"
  );

  const availableBalanceMessage = document.querySelector(
    "#available-balance-message"
  );

  const billPayee = document.querySelector("#bill-payee");
  const billFromAccount = document.querySelector(
    "#bill-from-account"
  );
  const billAmount = document.querySelector("#bill-amount");
  const billDeliveryDate = document.querySelector(
    "#bill-delivery-date"
  );
  const billFrequency = document.querySelector("#bill-frequency");
  const billPaymentError = document.querySelector(
    "#bill-payment-error"
  );

  const addPayeeButton = document.querySelector(
    "#add-payee-button"
  );

  const cardPaymentFrom = document.querySelector(
    "#card-payment-from"
  );

  const cardPaymentDate = document.querySelector(
    "#card-payment-date"
  );

  const cardPaymentError = document.querySelector(
    "#card-payment-error"
  );

  const cardAmountOptions = Array.from(
    document.querySelectorAll(
      'input[name="cardPaymentAmount"]'
    )
  );

  const customCardPaymentGroup = document.querySelector(
    "#custom-card-payment-group"
  );

  const customCardPaymentAmount = document.querySelector(
    "#custom-card-payment-amount"
  );

  const reviewModal = document.querySelector(
    "#payment-review-modal"
  );

  const reviewBackdrop = reviewModal?.querySelector(
    ".payment-review-modal__backdrop"
  );

  const reviewCloseButton = document.querySelector(
    "#payment-review-close"
  );

  const reviewEditButton = document.querySelector(
    "#payment-edit-button"
  );

  const reviewConfirmButton = document.querySelector(
    "#payment-confirm-button"
  );

  const reviewTitle = document.querySelector(
    "#payment-review-title"
  );

  const reviewSummary = document.querySelector(
    "#payment-review-summary"
  );

  const receiptModal = document.querySelector(
    "#payment-receipt-modal"
  );

  const receiptBackdrop = receiptModal?.querySelector(
    ".payment-receipt-modal__backdrop"
  );

  const receiptTitle = document.querySelector(
    "#payment-receipt-title"
  );

  const receiptMessage = document.querySelector(
    "#payment-receipt-message"
  );

  const receiptDetails = document.querySelector(
    "#payment-receipt-details"
  );

  const receiptDoneButton = document.querySelector(
    "#payment-receipt-done"
  );

  const moveMoneyHelpButton = document.querySelector(
    "#move-money-help-button"
  );

  const viewScheduledButton = document.querySelector(
    "#view-scheduled-button"
  );

  let pendingTransaction = null;
  let lastFocusedElement = null;

    initializeLiveBankData();
    initializeServiceTabs();
    initializeDates();
    initializeTransferForm();
  initializeBillPaymentForm();
  initializeCardPaymentForm();
  initializeAccountSwap();
  initializeReviewModal();
  initializeReceiptModal();
  initializeUtilityButtons();

  window.addEventListener(
  "ouachitaBankStateChanged",
  renderLiveBankData
);
  /**
   * Selects the proper service from the URL.
   */
  function initializeServiceTabs() {
    const parameters = new URLSearchParams(
      window.location.search
    );

    const requestedView = parameters.get("view");

    const serviceAliases = {
      transfer: "transfer",
      bills: "bills",
      "pay-bills": "bills",
      "card-payment": "card-payment",
      card: "card-payment"
    };

    const initialService =
      serviceAliases[requestedView] ?? "transfer";

    selectService(initialService, false);

    serviceTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const service = tab.dataset.moneyService;

        if (service) {
          selectService(service, true);
        }
      });
    });

    initializeServiceTabKeyboardNavigation();
  }

  /**
   * Activates a service tab and matching panel.
   *
   * @param {string} service
   * @param {boolean} updateUrl
   */
  function selectService(service, updateUrl) {
    serviceTabs.forEach((tab) => {
      const isSelected =
        tab.dataset.moneyService === service;

      tab.classList.toggle(
        "money-service-tab--active",
        isSelected
      );

      tab.setAttribute(
        "aria-selected",
        String(isSelected)
      );

      tab.tabIndex = isSelected ? 0 : -1;
    });

    servicePanels.forEach((panel) => {
      panel.hidden =
        panel.dataset.moneyServicePanel !== service;
    });

    if (updateUrl) {
      const nextUrl = new URL(window.location.href);
      nextUrl.searchParams.set("view", service);

      window.history.replaceState(
        {},
        "",
        nextUrl
      );
    }
  }

  /**
   * Adds keyboard navigation to the service tabs.
   */
  function initializeServiceTabKeyboardNavigation() {
    serviceTabs.forEach((tab, index) => {
      tab.addEventListener("keydown", (event) => {
        let nextIndex = null;

        if (event.key === "ArrowRight") {
          nextIndex = (index + 1) % serviceTabs.length;
        }

        if (event.key === "ArrowLeft") {
          nextIndex =
            (index - 1 + serviceTabs.length) %
            serviceTabs.length;
        }

        if (event.key === "Home") {
          nextIndex = 0;
        }

        if (event.key === "End") {
          nextIndex = serviceTabs.length - 1;
        }

        if (nextIndex === null) {
          return;
        }

        event.preventDefault();

        const nextTab = serviceTabs[nextIndex];
        const nextService =
          nextTab.dataset.moneyService;

        if (nextService) {
          selectService(nextService, true);
          nextTab.focus();
        }
      });
    });
  }

  /**
   * Sets valid default dates for all forms.
   */
  function initializeDates() {
    const today = createLocalDateString(new Date());

    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 3);

    const deliveryDateString =
      createLocalDateString(deliveryDate);

    if (transferDate) {
      transferDate.min = today;
      transferDate.value = today;
    }

    if (billDeliveryDate) {
      billDeliveryDate.min = today;
      billDeliveryDate.value = deliveryDateString;
    }

    if (cardPaymentDate) {
      cardPaymentDate.min = today;
      cardPaymentDate.value = today;
    }
  }

  /**
   * Initializes the internal transfer form.
   */
  function initializeTransferForm() {
    if (!transferForm) {
      return;
    }

    transferFrom?.addEventListener("change", () => {
      updateAvailableBalanceMessage();
      preventDuplicateTransferAccounts();
      clearFieldError(transferFrom);
    });

    transferTo?.addEventListener("change", () => {
      preventDuplicateTransferAccounts();
      clearFieldError(transferTo);
    });

    transferAmount?.addEventListener("input", () => {
      clearFieldError(transferAmount);
      hideError(transferError);
    });

    transferDate?.addEventListener("change", () => {
      clearFieldError(transferDate);
    });

    transferForm.addEventListener("submit", (event) => {
      event.preventDefault();

      clearFormErrors(transferForm);
      hideError(transferError);

      const validationMessage =
        validateTransferForm();

      if (validationMessage) {
        showError(transferError, validationMessage);
        return;
      }

      pendingTransaction = createTransferTransaction();
      openReviewModal(pendingTransaction);
    });
  }

  /**
   * Validates transfer fields.
   *
   * @returns {string}
   */
  function validateTransferForm() {
    if (!transferFrom?.value) {
      markFieldInvalid(transferFrom);
      transferFrom?.focus();
      return "Select the account you want to transfer from.";
    }

    if (!transferTo?.value) {
      markFieldInvalid(transferTo);
      transferTo?.focus();
      return "Select the account you want to transfer to.";
    }

    if (transferFrom.value === transferTo.value) {
      markFieldInvalid(transferFrom);
      markFieldInvalid(transferTo);
      return "The sending and receiving accounts must be different.";
    }

    const amount = Number(transferAmount?.value ?? 0);

    if (!Number.isFinite(amount) || amount <= 0) {
      markFieldInvalid(transferAmount);
      transferAmount?.focus();
      return "Enter a valid transfer amount.";
    }

    const availableBalance =
      getSelectedAccountBalance(transferFrom);

    if (amount > availableBalance) {
      markFieldInvalid(transferAmount);
      transferAmount?.focus();
      return "The transfer amount exceeds the available balance.";
    }

    if (!transferDate?.value) {
      markFieldInvalid(transferDate);
      transferDate?.focus();
      return "Select a transfer date.";
    }

    if (isDateBeforeToday(transferDate.value)) {
      markFieldInvalid(transferDate);
      transferDate?.focus();
      return "The transfer date cannot be in the past.";
    }

    return "";
  }

 /**
 * Creates a transfer transaction object.
 *
 * @returns {Object}
 */
function createTransferTransaction() {
  const amount = Number(
    transferAmount.value
  );

  const fromAccountId =
    transferFrom.value;

  const toAccountId =
    transferTo.value;

  const memo =
    transferMemo?.value.trim() || "";

  return {
    type: "transfer",

    fromAccountId,
    toAccountId,
    amount,
    memo,

    transferDate:
      transferDate.value,

    frequency:
      transferFrequency?.value ?? "once",

    reviewTitle:
      "Transfer details",

    receiptTitle:
      "Transfer complete",

    receiptMessage:
      "Your account transfer was completed successfully.",

    rows: [
      {
        label: "From",
        value: getSelectedOptionText(
          transferFrom
        )
      },
      {
        label: "To",
        value: getSelectedOptionText(
          transferTo
        )
      },
      {
        label: "Amount",
        value: formatCurrency(amount),
        highlight: true
      },
      {
        label: "Date",
        value: formatDate(
          transferDate.value
        )
      },
      {
        label: "Frequency",
        value: getSelectedOptionText(
          transferFrequency
        )
      },
      {
        label: "Memo",
        value: memo || "None"
      }
    ]
  };
}

  /**
   * Updates the transfer balance helper text.
   */
  function updateAvailableBalanceMessage() {
    if (!availableBalanceMessage || !transferFrom) {
      return;
    }

    if (!transferFrom.value) {
      availableBalanceMessage.textContent =
        "Select a source account to view the available balance.";
      return;
    }

    const balance = getSelectedAccountBalance(
      transferFrom
    );

    availableBalanceMessage.textContent =
      `${formatCurrency(balance)} available for transfer.`;
  }

  /**
   * Disables the selected source account in the destination menu.
   */
  function preventDuplicateTransferAccounts() {
    if (!transferFrom || !transferTo) {
      return;
    }

    Array.from(transferTo.options).forEach((option) => {
      option.disabled =
        Boolean(transferFrom.value) &&
        option.value === transferFrom.value;
    });

    if (
      transferFrom.value &&
      transferTo.value === transferFrom.value
    ) {
      transferTo.value = "";
    }
  }

  /**
   * Initializes account swapping.
   */
  function initializeAccountSwap() {
    accountSwapButton?.addEventListener("click", () => {
      if (!transferFrom || !transferTo) {
        return;
      }

      const previousFrom = transferFrom.value;
      const previousTo = transferTo.value;

      transferFrom.value = previousTo;
      transferTo.value = previousFrom;

      preventDuplicateTransferAccounts();
      updateAvailableBalanceMessage();

      showToast("Transfer accounts swapped.");
    });
  }

  /**
   * Initializes the bill payment form.
   */
  function initializeBillPaymentForm() {
    if (!billPaymentForm) {
      return;
    }

    billPaymentForm
      .querySelectorAll("input, select")
      .forEach((field) => {
        field.addEventListener("input", () => {
          clearFieldError(field);
          hideError(billPaymentError);
        });

        field.addEventListener("change", () => {
          clearFieldError(field);
          hideError(billPaymentError);
        });
      });

    billPaymentForm.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();

        clearFormErrors(billPaymentForm);
        hideError(billPaymentError);

        const validationMessage =
          validateBillPaymentForm();

        if (validationMessage) {
          showError(
            billPaymentError,
            validationMessage
          );

          return;
        }

        pendingTransaction =
          createBillPaymentTransaction();

        openReviewModal(pendingTransaction);
      }
    );
  }

  /**
   * Validates the bill-payment form.
   *
   * @returns {string}
   */
  function validateBillPaymentForm() {
    if (!billPayee?.value) {
      markFieldInvalid(billPayee);
      billPayee?.focus();
      return "Select the bill or company you want to pay.";
    }

    if (!billFromAccount?.value) {
      markFieldInvalid(billFromAccount);
      billFromAccount?.focus();
      return "Select the account you want to pay from.";
    }

    const amount = Number(billAmount?.value ?? 0);

    if (!Number.isFinite(amount) || amount <= 0) {
      markFieldInvalid(billAmount);
      billAmount?.focus();
      return "Enter a valid bill payment amount.";
    }

    if (!billDeliveryDate?.value) {
      markFieldInvalid(billDeliveryDate);
      billDeliveryDate?.focus();
      return "Select a bill delivery date.";
    }

    if (isDateBeforeToday(billDeliveryDate.value)) {
      markFieldInvalid(billDeliveryDate);
      billDeliveryDate?.focus();
      return "The delivery date cannot be in the past.";
    }

    return "";
  }

  /**
   * Creates a bill-payment transaction object.
   *
   * @returns {Object}
   */
  function createBillPaymentTransaction() {
    const amount = Number(billAmount.value);

    return {
      type: "bill-payment",
      reviewTitle: "Bill payment details",
      receiptTitle: "Payment scheduled",
      receiptMessage:
        "Your bill payment has been scheduled for delivery.",
      amount,
      rows: [
        {
          label: "Payee",
          value: getSelectedOptionText(billPayee)
        },
        {
          label: "Pay from",
          value: getSelectedOptionText(
            billFromAccount
          )
        },
        {
          label: "Amount",
          value: formatCurrency(amount),
          highlight: true
        },
        {
          label: "Deliver by",
          value: formatDate(
            billDeliveryDate.value
          )
        },
        {
          label: "Frequency",
          value: getSelectedOptionText(
            billFrequency
          )
        }
      ]
    };
  }

  /**
   * Initializes the credit-card payment form.
   */
  function initializeCardPaymentForm() {
    if (!cardPaymentForm) {
      return;
    }

    cardAmountOptions.forEach((option) => {
      option.addEventListener("change", () => {
        const isCustom =
          option.checked &&
          option.value === "custom";

        if (customCardPaymentGroup) {
          customCardPaymentGroup.hidden = !isCustom;
        }

        if (!isCustom && customCardPaymentAmount) {
          customCardPaymentAmount.value = "";
          clearFieldError(customCardPaymentAmount);
        }

        hideError(cardPaymentError);
      });
    });

    cardPaymentForm
      .querySelectorAll("input, select")
      .forEach((field) => {
        field.addEventListener("input", () => {
          clearFieldError(field);
          hideError(cardPaymentError);
        });

        field.addEventListener("change", () => {
          clearFieldError(field);
          hideError(cardPaymentError);
        });
      });

    cardPaymentForm.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();

        clearFormErrors(cardPaymentForm);
        hideError(cardPaymentError);

        const validationMessage =
          validateCardPaymentForm();

        if (validationMessage) {
          showError(
            cardPaymentError,
            validationMessage
          );

          return;
        }

        pendingTransaction =
          createCardPaymentTransaction();

        openReviewModal(pendingTransaction);
      }
    );
  }

  /**
   * Validates the card-payment form.
   *
   * @returns {string}
   */
  function validateCardPaymentForm() {
    if (!cardPaymentFrom?.value) {
      markFieldInvalid(cardPaymentFrom);
      cardPaymentFrom?.focus();
      return "Select the account you want to make the payment from.";
    }

    const selectedAmountOption =
      getSelectedCardAmountOption();

    if (!selectedAmountOption) {
      return "Select a card payment amount.";
    }

    if (selectedAmountOption === "custom") {
      const customAmount = Number(
        customCardPaymentAmount?.value ?? 0
      );

      if (
        !Number.isFinite(customAmount) ||
        customAmount <= 0
      ) {
        markFieldInvalid(customCardPaymentAmount);
        customCardPaymentAmount?.focus();
        return "Enter a valid custom card payment amount.";
      }

      if (customAmount > 1495.92) {
        markFieldInvalid(customCardPaymentAmount);
        customCardPaymentAmount?.focus();
        return "The payment cannot exceed the current card balance.";
      }
    }

    if (!cardPaymentDate?.value) {
      markFieldInvalid(cardPaymentDate);
      cardPaymentDate?.focus();
      return "Select a card payment date.";
    }

    if (isDateBeforeToday(cardPaymentDate.value)) {
      markFieldInvalid(cardPaymentDate);
      cardPaymentDate?.focus();
      return "The payment date cannot be in the past.";
    }

    return "";
  }

  /**
   * Creates a card-payment transaction object.
   *
   * @returns {Object}
   */
  function createCardPaymentTransaction() {
    const selectedAmountOption =
      getSelectedCardAmountOption();

    const amountDetails = {
      minimum: {
        label: "Minimum payment",
        amount: 45
      },
      statement: {
        label: "Statement balance",
        amount: 1212.48
      },
      current: {
        label: "Current balance",
        amount: 1495.92
      },
      custom: {
        label: "Custom amount",
        amount: Number(
          customCardPaymentAmount.value
        )
      }
    };

    const selectedAmount =
      amountDetails[selectedAmountOption];

    return {
      type: "card-payment",
      reviewTitle: "Card payment details",
      receiptTitle: "Card payment scheduled",
      receiptMessage:
        "Your Cash Rewards Visa payment has been scheduled.",
      amount: selectedAmount.amount,
      rows: [
        {
          label: "Credit card",
          value: "Cash Rewards Visa •••• 9931"
        },
        {
          label: "Pay from",
          value: getSelectedOptionText(
            cardPaymentFrom
          )
        },
        {
          label: "Payment type",
          value: selectedAmount.label
        },
        {
          label: "Amount",
          value: formatCurrency(
            selectedAmount.amount
          ),
          highlight: true
        },
        {
          label: "Payment date",
          value: formatDate(
            cardPaymentDate.value
          )
        }
      ]
    };
  }

  /**
   * Returns the selected card payment option.
   *
   * @returns {string}
   */
  function getSelectedCardAmountOption() {
    const checkedOption = cardAmountOptions.find(
      (option) => option.checked
    );

    return checkedOption?.value ?? "";
  }

  /**
   * Initializes the payment-review modal.
   */
  function initializeReviewModal() {
    reviewCloseButton?.addEventListener(
      "click",
      closeReviewModal
    );

    reviewEditButton?.addEventListener(
      "click",
      closeReviewModal
    );

    reviewBackdrop?.addEventListener(
      "click",
      closeReviewModal
    );

    reviewConfirmButton?.addEventListener(
      "click",
      confirmTransaction
    );

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        reviewModal?.getAttribute("aria-hidden") === "false"
      ) {
        closeReviewModal();
      }
    });
  }

  /**
   * Opens the payment review sheet.
   *
   * @param {Object} transaction
   */
  function openReviewModal(transaction) {
    if (
      !reviewModal ||
      !reviewSummary ||
      !reviewTitle
    ) {
      return;
    }

    lastFocusedElement = document.activeElement;

    reviewTitle.textContent =
      transaction.reviewTitle;

    reviewSummary.innerHTML =
      transaction.rows
        .map((row) => {
          const rowClass = row.highlight
            ? "payment-review-row payment-review-row--amount"
            : "payment-review-row";

          return `
            <div class="${rowClass}">
              <span>${escapeHtml(row.label)}</span>
              <strong>${escapeHtml(row.value)}</strong>
            </div>
          `;
        })
        .join("");

    reviewModal.setAttribute(
      "aria-hidden",
      "false"
    );

    document.body.style.overflow = "hidden";

    window.setTimeout(() => {
      reviewCloseButton?.focus();
    }, 250);
  }

  /**
   * Closes the payment review sheet.
   */
  function closeReviewModal() {
    if (!reviewModal) {
      return;
    }

    reviewModal.setAttribute(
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
 * Confirms and saves the pending transaction.
 */
async function confirmTransaction() {
  if (
    !pendingTransaction ||
    !reviewConfirmButton
  ) {
    return;
  }

  setButtonLoading(
    reviewConfirmButton,
    true,
    "Confirming"
  );

  hideError(
    document.querySelector(
      "#payment-confirmation-error"
    )
  );

  await createDelay(700);

  try {
    processConfirmedTransaction(
      pendingTransaction
    );

    setButtonLoading(
      reviewConfirmButton,
      false,
      "Confirm"
    );

    closeReviewModal();
    openReceiptModal(
      pendingTransaction
    );

    /*
     * Bill payments and future transactions can
     * still appear in scheduled activity.
     */
    
  } catch (error) {
    setButtonLoading(
      reviewConfirmButton,
      false,
      "Confirm"
    );

    const confirmationError =
      document.querySelector(
        "#payment-confirmation-error"
      );

    showError(
      confirmationError,
      error instanceof Error
        ? error.message
        : "The transaction could not be completed."
    );

    closeReviewModal();
    openReceiptModal(
        pendingTransaction
    );
  }
}

/**
 * Applies a confirmed transaction to saved banking data.
 *
 * @param {Object} transaction
 */
function processConfirmedTransaction(
  transaction
) {
  if (!window.OuachitaBank) {
    throw new Error(
      "Saved banking data is unavailable."
    );
  }

  if (transaction.type === "transfer") {
    const result =
      OuachitaBank.transferMoney({
        fromAccountId:
          transaction.fromAccountId,

        toAccountId:
          transaction.toAccountId,

        amount:
          transaction.amount,

        memo:
          transaction.memo,

        date:
          transaction.transferDate
      });

    transaction.completedResult =
      result;

    transaction.receiptTitle =
      "Transfer complete";

    transaction.receiptMessage =
      `${OuachitaBank.formatCurrency(
        transaction.amount
      )} was transferred successfully.`;

    return;
  }

  /*
   * Bill and credit-card processing will be
   * connected in the following phase.
   */
  addScheduledTransaction(
    transaction
  );
}

  /**
   * Initializes the receipt modal.
   */
  function initializeReceiptModal() {
    receiptDoneButton?.addEventListener(
      "click",
      closeReceiptModal
    );

    receiptBackdrop?.addEventListener(
      "click",
      closeReceiptModal
    );

    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        receiptModal?.getAttribute("aria-hidden") === "false"
      ) {
        closeReceiptModal();
      }
    });
  }

  /**
   * Opens a success receipt.
   *
   * @param {Object} transaction
   */
  function openReceiptModal(transaction) {
    if (
      !receiptModal ||
      !receiptTitle ||
      !receiptMessage ||
      !receiptDetails
    ) {
      return;
    }

    receiptTitle.textContent =
      transaction.receiptTitle;

    receiptMessage.textContent =
      transaction.receiptMessage;

    const confirmationNumber =
      createConfirmationNumber();

    const receiptRows = [
      ...transaction.rows.filter(
        (row) =>
          row.label === "Amount" ||
          row.label.includes("Date") ||
          row.label === "Deliver by" ||
          row.label === "Payee" ||
          row.label === "To"
      ),
      {
        label: "Confirmation",
        value: confirmationNumber
      }
    ];

    receiptDetails.innerHTML =
      receiptRows
        .map(
          (row) => `
            <div>
              <dt>${escapeHtml(row.label)}</dt>
              <dd>${escapeHtml(row.value)}</dd>
            </div>
          `
        )
        .join("");

    receiptModal.setAttribute(
      "aria-hidden",
      "false"
    );

    document.body.style.overflow = "hidden";

    window.setTimeout(() => {
      receiptDoneButton?.focus();
    }, 200);
  }

  /**
   * Closes the receipt and resets the completed form.
   */
  function closeReceiptModal() {
    if (!receiptModal) {
      return;
    }

    receiptModal.setAttribute(
      "aria-hidden",
      "true"
    );

    document.body.style.overflow = "";

    resetCompletedTransaction();
    pendingTransaction = null;
  }

  /**
   * Resets the form associated with the completed transaction.
   */
  function resetCompletedTransaction() {
    if (!pendingTransaction) {
      return;
    }

    if (pendingTransaction.type === "transfer") {
      transferForm?.reset();
      initializeDates();
      updateAvailableBalanceMessage();
      preventDuplicateTransferAccounts();
    }

    if (pendingTransaction.type === "bill-payment") {
      billPaymentForm?.reset();
      initializeDates();
    }

    if (pendingTransaction.type === "card-payment") {
      cardPaymentForm?.reset();

      if (customCardPaymentGroup) {
        customCardPaymentGroup.hidden = true;
      }

      initializeDates();
    }
  }

  /**
   * Adds a confirmed transaction to scheduled activity.
   *
   * @param {Object} transaction
   */
  function addScheduledTransaction(transaction) {
    const list = document.querySelector(
      ".scheduled-payment-list"
    );

    if (!list) {
      return;
    }

    const title = getScheduledTransactionTitle(
      transaction
    );

    const dateRow = transaction.rows.find(
      (row) =>
        row.label === "Date" ||
        row.label === "Deliver by" ||
        row.label === "Payment date"
    );

    const card = document.createElement("article");
    card.className = "scheduled-payment-card";

    card.innerHTML = `
      <span
        class="scheduled-payment-card__icon"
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
          <rect x="4" y="5" width="16" height="15" rx="2"></rect>
          <path d="M8 3v4"></path>
          <path d="M16 3v4"></path>
          <path d="M4 10h16"></path>
        </svg>
      </span>

      <div class="scheduled-payment-card__details">
        <h3>${escapeHtml(title)}</h3>
        <p>Recently scheduled</p>
        <time>${escapeHtml(dateRow?.value ?? "Upcoming")}</time>
      </div>

      <strong>${escapeHtml(
        formatCurrency(transaction.amount)
      )}</strong>
    `;

    list.prepend(card);
  }

  /**
   * Returns a scheduled-card title.
   *
   * @param {Object} transaction
   * @returns {string}
   */
  function getScheduledTransactionTitle(transaction) {
    if (transaction.type === "transfer") {
      const destination = transaction.rows.find(
        (row) => row.label === "To"
      );

      return destination?.value ?? "Account transfer";
    }

    if (transaction.type === "bill-payment") {
      const payee = transaction.rows.find(
        (row) => row.label === "Payee"
      );

      return payee?.value ?? "Bill payment";
    }

    return "Cash Rewards Visa";
  }

  /**
   * Initializes secondary page controls.
   */
  function initializeUtilityButtons() {
    moveMoneyHelpButton?.addEventListener(
      "click",
      () => {
        showToast(
          "Choose a service, enter the payment details, and review before confirming."
        );
      }
    );

    addPayeeButton?.addEventListener(
      "click",
      () => {
        showToast(
          "New payee enrollment will be added in the next section."
        );
      }
    );

    viewScheduledButton?.addEventListener(
      "click",
      () => {
        document
          .querySelector(".scheduled-payment-list")
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });

        showToast("Showing scheduled activity.");
      }
    );
  }

  /**
   * Gets the selected option's visible text.
   *
   * @param {HTMLSelectElement} select
   * @returns {string}
   */
  function getSelectedOptionText(select) {
    if (!select) {
      return "";
    }

    const option =
      select.options[select.selectedIndex];

    return option?.textContent
      ?.replace(/\s+/g, " ")
      .trim() ?? "";
  }

 /**
 * Gets an account's current saved available balance.
 *
 * @param {HTMLSelectElement} select
 * @returns {number}
 */
function getSelectedAccountBalance(select) {
  if (
    !select ||
    !select.value ||
    !window.OuachitaBank
  ) {
    return 0;
  }

  const account =
    OuachitaBank.getAccount(
      select.value
    );

  if (!account) {
    return 0;
  }

  return Number(
    account.availableBalance ??
    account.balance ??
    0
  );
}

  /**
   * Marks a field as invalid.
   *
   * @param {HTMLElement} field
   */
  function markFieldInvalid(field) {
    field?.classList.add("field-invalid");
    field?.setAttribute("aria-invalid", "true");
  }

  /**
   * Clears an invalid field state.
   *
   * @param {HTMLElement} field
   */
  function clearFieldError(field) {
    field?.classList.remove("field-invalid");
    field?.removeAttribute("aria-invalid");
  }

  /**
   * Clears all field errors inside a form.
   *
   * @param {HTMLFormElement} form
   */
  function clearFormErrors(form) {
    form
      .querySelectorAll(".field-invalid")
      .forEach((field) => {
        clearFieldError(field);
      });
  }

  /**
   * Shows an inline error.
   *
   * @param {HTMLElement} element
   * @param {string} message
   */
  function showError(element, message) {
    if (!element) {
      return;
    }

    element.textContent = message;
    element.hidden = false;
  }

  /**
   * Hides an inline error.
   *
   * @param {HTMLElement} element
   */
  function hideError(element) {
    if (!element) {
      return;
    }

    element.hidden = true;
    element.textContent = "";
  }

  /**
   * Applies a temporary loading state.
   *
   * @param {HTMLButtonElement} button
   * @param {boolean} isLoading
   * @param {string} label
   */
  function setButtonLoading(button, isLoading, label) {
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
        <span>${escapeHtml(label)}</span>
      `
      : escapeHtml(label);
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
   * Formats a number as U.S. currency.
   *
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD"
    }).format(amount);
  }

  /**
   * Formats an ISO date for display.
   *
   * @param {string} dateValue
   * @returns {string}
   */
  function formatDate(dateValue) {
    const [year, month, day] =
      dateValue.split("-").map(Number);

    const date = new Date(
      year,
      month - 1,
      day
    );

    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    }).format(date);
  }

  /**
   * Creates a YYYY-MM-DD date string in local time.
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

  /**
   * Checks whether a selected date is before today.
   *
   * @param {string} dateValue
   * @returns {boolean}
   */
  function isDateBeforeToday(dateValue) {
    const today = createLocalDateString(
      new Date()
    );

    return dateValue < today;
  }

  /**
   * Generates a confirmation reference.
   *
   * @returns {string}
   */
  function createConfirmationNumber() {
    const number = Math.floor(
      100000 + Math.random() * 900000
    );

    return `OF-${number}`;
  }

  /**
   * Escapes text before inserting it into HTML.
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
      window.setTimeout(resolve, milliseconds);
    });
  }

/**
 * Confirms that shared banking data is available.
 */
function initializeLiveBankData() {
  if (!window.OuachitaBank) {
    console.error(
      "OuachitaBank is unavailable. Make sure bank-data.js loads before move-money.js."
    );

    return;
  }

  renderLiveBankData();
}

/**
 * Refreshes all account balances displayed on this page.
 */
function renderLiveBankData() {
  if (!window.OuachitaBank) {
    return;
  }

  const accounts = OuachitaBank.getAccounts();

  updateDepositAccountSelect(
    transferFrom,
    accounts
  );

  updateDepositAccountSelect(
    transferTo,
    accounts
  );

  updateDepositAccountSelect(
    billFromAccount,
    accounts
  );

  updateDepositAccountSelect(
    cardPaymentFrom,
    accounts
  );

  renderCreditCardDetails(accounts.credit);
  updateAvailableBalanceMessage();
}

/**
 * Updates a checking/savings account selector without
 * changing the currently selected value.
 *
 * @param {HTMLSelectElement|null} select
 * @param {Object} accounts
 */
function updateDepositAccountSelect(
  select,
  accounts
) {
  if (!select) {
    return;
  }

  const selectedValue = select.value;

  Array.from(select.options).forEach((option) => {
    const account = accounts[option.value];

    if (
      !account ||
      account.type === "credit"
    ) {
      return;
    }

    option.dataset.accountBalance =
      String(
        account.availableBalance ??
        account.balance
      );

    option.dataset.accountName =
      account.name;

    option.textContent =
      `${account.name} •••• ${account.lastFour} — ` +
      OuachitaBank.formatCurrency(
        account.availableBalance ??
        account.balance
      );
  });

  select.value = selectedValue;
}

/**
 * Updates visible credit-card values.
 *
 * @param {Object} creditAccount
 */
function renderCreditCardDetails(creditAccount) {
  if (!creditAccount) {
    return;
  }

  document
    .querySelectorAll("[data-card-current-balance]")
    .forEach((element) => {
      element.textContent =
        OuachitaBank.formatCurrency(
          creditAccount.balance
        );
    });

  document
    .querySelectorAll("[data-card-minimum-payment]")
    .forEach((element) => {
      element.textContent =
        OuachitaBank.formatCurrency(
          creditAccount.minimumPayment
        );
    });

  document
    .querySelectorAll("[data-card-statement-balance]")
    .forEach((element) => {
      element.textContent =
        OuachitaBank.formatCurrency(
          creditAccount.statementBalance
        );
    });
}

});