"use strict";

/* =========================================================
   OUACHITA FINANCIAL
   Mobile Deposit Interactions
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const depositForm = document.querySelector("#deposit-form");

  const depositAccount = document.querySelector(
    "#deposit-account"
  );

  const depositAmount = document.querySelector(
    "#deposit-amount"
  );

  const agreementCheckbox = document.querySelector(
    "#deposit-agreement-checkbox"
  );

  const agreementLabel = document.querySelector(
    ".deposit-agreement"
  );

  const depositError = document.querySelector(
    "#deposit-error"
  );

  const captureFrontButton = document.querySelector(
    "#capture-front-check"
  );

  const captureBackButton = document.querySelector(
    "#capture-back-check"
  );

  const frontPreview = document.querySelector(
    "#front-check-preview"
  );

  const backPreview = document.querySelector(
    "#back-check-preview"
  );

  const frontSuccess = document.querySelector(
    "#front-check-success"
  );

  const backSuccess = document.querySelector(
    "#back-check-success"
  );

  const frontStatus = document.querySelector(
    "#front-check-status"
  );

  const backStatus = document.querySelector(
    "#back-check-status"
  );

  const reviewModal = document.querySelector(
    "#deposit-review-modal"
  );

  const reviewBackdrop = reviewModal?.querySelector(
    ".deposit-review-modal__backdrop"
  );

  const reviewCloseButton = document.querySelector(
    "#deposit-review-close"
  );

  const reviewEditButton = document.querySelector(
    "#deposit-edit-button"
  );

  const reviewConfirmButton = document.querySelector(
    "#deposit-confirm-button"
  );

  const reviewSummary = document.querySelector(
    "#deposit-review-summary"
  );

  const receiptModal = document.querySelector(
    "#deposit-receipt-modal"
  );

  const receiptBackdrop = receiptModal?.querySelector(
    ".deposit-receipt-modal__backdrop"
  );

  const receiptDetails = document.querySelector(
    "#deposit-receipt-details"
  );

  const receiptDoneButton = document.querySelector(
    "#deposit-receipt-done"
  );

  const depositHelpButton = document.querySelector(
    "#deposit-help-button"
  );

  const depositHistoryButton = document.querySelector(
    "#deposit-history-button"
  );

  let frontCaptured = false;
  let backCaptured = false;
  let pendingDeposit = null;
  let lastFocusedElement = null;

  initializeCaptureButtons();
  initializeDepositForm();
  initializeReviewModal();
  initializeReceiptModal();
  initializeUtilityButtons();

  /**
   * Simulates front and back check capture.
   */
  function initializeCaptureButtons() {
    captureFrontButton?.addEventListener(
      "click",
      async () => {
        await simulateCheckCapture(
          "front",
          captureFrontButton
        );
      }
    );

    captureBackButton?.addEventListener(
      "click",
      async () => {
        await simulateCheckCapture(
          "back",
          captureBackButton
        );
      }
    );
  }

  /**
   * Simulates a mobile camera capture.
   *
   * @param {"front"|"back"} side
   * @param {HTMLButtonElement} button
   */
  async function simulateCheckCapture(side, button) {
    const isAlreadyCaptured =
      side === "front"
        ? frontCaptured
        : backCaptured;

    setCaptureLoading(button, true);

    await createDelay(
      isAlreadyCaptured ? 500 : 850
    );

    if (side === "front") {
      frontCaptured = true;

      updateCaptureState({
        button: captureFrontButton,
        preview: frontPreview,
        success: frontSuccess,
        status: frontStatus
      });
    } else {
      backCaptured = true;

      updateCaptureState({
        button: captureBackButton,
        preview: backPreview,
        success: backSuccess,
        status: backStatus
      });
    }

    setCaptureLoading(button, false);
    hideError(depositError);

    showToast(
      side === "front"
        ? "Front of check captured."
        : "Back of check captured."
    );
  }

  /**
   * Updates a check capture card to its completed state.
   *
   * @param {Object} elements
   */
  function updateCaptureState(elements) {
    const {
      button,
      preview,
      success,
      status
    } = elements;

    button?.classList.add(
      "check-capture-area--captured"
    );

    if (preview) {
      preview.hidden = true;
    }

    if (success) {
      success.hidden = false;
    }

    if (status) {
      status.textContent = "Captured";

      status.classList.add(
        "check-capture-status--complete"
      );
    }
  }

  /**
   * Displays a temporary loading state inside a capture area.
   *
   * @param {HTMLButtonElement} button
   * @param {boolean} isLoading
   */
  function setCaptureLoading(button, isLoading) {
    if (!button) {
      return;
    }

    button.disabled = isLoading;
    button.setAttribute(
      "aria-busy",
      String(isLoading)
    );

    if (isLoading) {
      button.dataset.previousContent =
        button.innerHTML;

      button.innerHTML = `
        <span class="check-capture-loading">
          <span
            class="button-spinner"
            aria-hidden="true"
          ></span>

          <strong>Capturing image</strong>

          <small>
            Hold your device steady
          </small>
        </span>
      `;
    } else if (button.dataset.previousContent) {
      button.innerHTML =
        button.dataset.previousContent;

      delete button.dataset.previousContent;

      reconnectCaptureReferences();
    }
  }

  /**
   * Reconnects elements replaced during the loading state.
   */
  function reconnectCaptureReferences() {
    const updatedFrontPreview = document.querySelector(
      "#front-check-preview"
    );

    const updatedBackPreview = document.querySelector(
      "#back-check-preview"
    );

    const updatedFrontSuccess = document.querySelector(
      "#front-check-success"
    );

    const updatedBackSuccess = document.querySelector(
      "#back-check-success"
    );

    if (frontCaptured) {
      updatedFrontPreview.hidden = true;
      updatedFrontSuccess.hidden = false;
    }

    if (backCaptured) {
      updatedBackPreview.hidden = true;
      updatedBackSuccess.hidden = false;
    }
  }

  /**
   * Initializes form validation and submission.
   */
  function initializeDepositForm() {
    if (!depositForm) {
      return;
    }

    depositForm
      .querySelectorAll("input, select")
      .forEach((field) => {
        field.addEventListener("input", () => {
          clearFieldError(field);
          hideError(depositError);
        });

        field.addEventListener("change", () => {
          clearFieldError(field);
          hideError(depositError);

          if (field === agreementCheckbox) {
            agreementLabel?.classList.remove(
              "deposit-agreement--invalid"
            );
          }
        });
      });

    depositForm.addEventListener(
      "submit",
      (event) => {
        event.preventDefault();

        clearFormErrors();
        hideError(depositError);

        const validationMessage =
          validateDeposit();

        if (validationMessage) {
          showError(
            depositError,
            validationMessage
          );

          return;
        }

        pendingDeposit = createDepositRecord();
        openReviewModal(pendingDeposit);
      }
    );
  }

  /**
   * Validates the complete mobile deposit.
   *
   * @returns {string}
   */
  function validateDeposit() {
    if (!depositAccount?.value) {
      markFieldInvalid(depositAccount);
      depositAccount?.focus();

      return "Select the account receiving the deposit.";
    }

    const amount = Number(
      depositAmount?.value ?? 0
    );

    if (!Number.isFinite(amount) || amount <= 0) {
      markFieldInvalid(depositAmount);
      depositAmount?.focus();

      return "Enter a valid check amount.";
    }

    if (amount > 5000) {
      markFieldInvalid(depositAmount);
      depositAmount?.focus();

      return "The check amount exceeds your daily mobile deposit limit.";
    }

    if (!frontCaptured) {
      captureFrontButton?.focus();

      return "Capture the front of the check.";
    }

    if (!backCaptured) {
      captureBackButton?.focus();

      return "Capture the back of the check.";
    }

    if (!agreementCheckbox?.checked) {
      agreementLabel?.classList.add(
        "deposit-agreement--invalid"
      );

      agreementCheckbox?.focus();

      return "Confirm the mobile deposit agreement before continuing.";
    }

    return "";
  }

  /**
   * Creates the current deposit record.
   *
   * @returns {Object}
   */
  function createDepositRecord() {
    const amount = Number(depositAmount.value);

    return {
      amount,
      account: getSelectedOptionText(
        depositAccount
      ),
      submittedDate: formatDate(
        createLocalDateString(new Date())
      ),
      availability: createAvailabilityDate(),
      confirmation: createConfirmationNumber()
    };
  }

  /**
   * Initializes review sheet controls.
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
      submitDeposit
    );

    document.addEventListener(
      "keydown",
      (event) => {
        if (
          event.key === "Escape" &&
          reviewModal?.getAttribute(
            "aria-hidden"
          ) === "false"
        ) {
          closeReviewModal();
        }
      }
    );
  }

  /**
   * Opens the deposit review sheet.
   *
   * @param {Object} deposit
   */
  function openReviewModal(deposit) {
    if (!reviewModal || !reviewSummary) {
      return;
    }

    lastFocusedElement =
      document.activeElement;

    reviewSummary.innerHTML = `
      <div class="deposit-review-row">
        <span>Deposit to</span>
        <strong>${escapeHtml(
          deposit.account
        )}</strong>
      </div>

      <div
        class="deposit-review-row deposit-review-row--amount"
      >
        <span>Check amount</span>
        <strong>${escapeHtml(
          formatCurrency(deposit.amount)
        )}</strong>
      </div>

      <div class="deposit-review-row">
        <span>Front image</span>
        <strong>Captured</strong>
      </div>

      <div class="deposit-review-row">
        <span>Back image</span>
        <strong>Captured</strong>
      </div>

      <div class="deposit-review-row">
        <span>Estimated availability</span>
        <strong>${escapeHtml(
          deposit.availability
        )}</strong>
      </div>
    `;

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
   * Closes the deposit review sheet.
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
   * Simulates deposit submission.
   */
  async function submitDeposit() {
    if (
      !pendingDeposit ||
      !reviewConfirmButton
    ) {
      return;
    }

    setButtonLoading(
      reviewConfirmButton,
      true,
      "Submitting"
    );

    await createDelay(1100);

    setButtonLoading(
      reviewConfirmButton,
      false,
      "Submit Deposit"
    );

    closeReviewModal();
    addDepositToHistory(pendingDeposit);
    openReceiptModal(pendingDeposit);
  }

  /**
   * Initializes receipt controls.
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

    document.addEventListener(
      "keydown",
      (event) => {
        if (
          event.key === "Escape" &&
          receiptModal?.getAttribute(
            "aria-hidden"
          ) === "false"
        ) {
          closeReceiptModal();
        }
      }
    );
  }

  /**
   * Opens the deposit receipt.
   *
   * @param {Object} deposit
   */
  function openReceiptModal(deposit) {
    if (
      !receiptModal ||
      !receiptDetails
    ) {
      return;
    }

    receiptDetails.innerHTML = `
      <div>
        <dt>Amount</dt>
        <dd>${escapeHtml(
          formatCurrency(deposit.amount)
        )}</dd>
      </div>

      <div>
        <dt>Deposit to</dt>
        <dd>${escapeHtml(
          deposit.account
        )}</dd>
      </div>

      <div>
        <dt>Submitted</dt>
        <dd>${escapeHtml(
          deposit.submittedDate
        )}</dd>
      </div>

      <div>
        <dt>Estimated availability</dt>
        <dd>${escapeHtml(
          deposit.availability
        )}</dd>
      </div>

      <div>
        <dt>Confirmation</dt>
        <dd>${escapeHtml(
          deposit.confirmation
        )}</dd>
      </div>
    `;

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
   * Closes the receipt and resets the form.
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

    resetDepositForm();
    pendingDeposit = null;
  }

  /**
   * Resets all deposit fields and capture states.
   */
  function resetDepositForm() {
    depositForm?.reset();

    frontCaptured = false;
    backCaptured = false;

    resetCaptureState({
      button: document.querySelector(
        "#capture-front-check"
      ),
      preview: document.querySelector(
        "#front-check-preview"
      ),
      success: document.querySelector(
        "#front-check-success"
      ),
      status: frontStatus
    });

    resetCaptureState({
      button: document.querySelector(
        "#capture-back-check"
      ),
      preview: document.querySelector(
        "#back-check-preview"
      ),
      success: document.querySelector(
        "#back-check-success"
      ),
      status: backStatus
    });

    agreementLabel?.classList.remove(
      "deposit-agreement--invalid"
    );

    clearFormErrors();
    hideError(depositError);
  }

  /**
   * Restores a check capture area.
   *
   * @param {Object} elements
   */
  function resetCaptureState(elements) {
    const {
      button,
      preview,
      success,
      status
    } = elements;

    button?.classList.remove(
      "check-capture-area--captured"
    );

    if (preview) {
      preview.hidden = false;
    }

    if (success) {
      success.hidden = true;
    }

    if (status) {
      status.textContent = "Required";

      status.classList.remove(
        "check-capture-status--complete"
      );
    }
  }

  /**
   * Adds a submitted deposit to recent history.
   *
   * @param {Object} deposit
   */
  function addDepositToHistory(deposit) {
    const historyList = document.querySelector(
      ".deposit-history-list"
    );

    if (!historyList) {
      return;
    }

    const historyCard =
      document.createElement("article");

    historyCard.className =
      "deposit-history-card";

    historyCard.innerHTML = `
      <span
        class="deposit-history-card__icon"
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
          <path d="M12 3v14"></path>
          <path d="m7 12 5 5 5-5"></path>
          <path d="M5 21h14"></path>
        </svg>
      </span>

      <div class="deposit-history-card__details">
        <h3>Mobile check deposit</h3>
        <p>${escapeHtml(
          deposit.account
        )}</p>
        <time>${escapeHtml(
          deposit.submittedDate
        )}</time>
      </div>

      <div class="deposit-history-card__right">
        <strong>${escapeHtml(
          formatCurrency(deposit.amount)
        )}</strong>
        <span>Submitted</span>
      </div>
    `;

    historyList.prepend(historyCard);
  }

  /**
   * Initializes help and history actions.
   */
  function initializeUtilityButtons() {
    depositHelpButton?.addEventListener(
      "click",
      () => {
        showToast(
          "Use a dark background, avoid glare, and keep all four check corners visible."
        );
      }
    );

    depositHistoryButton?.addEventListener(
      "click",
      () => {
        document
          .querySelector(
            ".deposit-history-list"
          )
          ?.scrollIntoView({
            behavior: "smooth",
            block: "start"
          });

        showToast(
          "Showing recent mobile deposits."
        );
      }
    );
  }

  /**
   * Marks a form field invalid.
   *
   * @param {HTMLElement} field
   */
  function markFieldInvalid(field) {
    field?.classList.add("field-invalid");

    field?.setAttribute(
      "aria-invalid",
      "true"
    );
  }

  /**
   * Clears a field error.
   *
   * @param {HTMLElement} field
   */
  function clearFieldError(field) {
    field?.classList.remove("field-invalid");
    field?.removeAttribute("aria-invalid");
  }

  /**
   * Clears all current validation styling.
   */
  function clearFormErrors() {
    depositForm
      ?.querySelectorAll(".field-invalid")
      .forEach((field) => {
        clearFieldError(field);
      });

    agreementLabel?.classList.remove(
      "deposit-agreement--invalid"
    );
  }

  /**
   * Shows an inline error message.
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
   * Hides an inline error message.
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
   * Applies a loading state to a button.
   *
   * @param {HTMLButtonElement} button
   * @param {boolean} isLoading
   * @param {string} label
   */
  function setButtonLoading(
    button,
    isLoading,
    label
  ) {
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
   * Displays a temporary toast message.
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
    toast.setAttribute(
      "aria-live",
      "polite"
    );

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
   * Gets the selected account label.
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
   * Formats an amount as U.S. currency.
   *
   * @param {number} amount
   * @returns {string}
   */
  function formatCurrency(amount) {
    return new Intl.NumberFormat(
      "en-US",
      {
        style: "currency",
        currency: "USD"
      }
    ).format(amount);
  }

  /**
   * Formats an ISO date.
   *
   * @param {string} dateValue
   * @returns {string}
   */
  function formatDate(dateValue) {
    const [year, month, day] =
      dateValue
        .split("-")
        .map(Number);

    const date = new Date(
      year,
      month - 1,
      day
    );

    return new Intl.DateTimeFormat(
      "en-US",
      {
        month: "long",
        day: "numeric",
        year: "numeric"
      }
    ).format(date);
  }

  /**
   * Produces a local YYYY-MM-DD value.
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
   * Calculates an estimated funds-availability date.
   *
   * @returns {string}
   */
  function createAvailabilityDate() {
    const availabilityDate = new Date();

    let businessDaysAdded = 0;

    while (businessDaysAdded < 2) {
      availabilityDate.setDate(
        availabilityDate.getDate() + 1
      );

      const day =
        availabilityDate.getDay();

      const isBusinessDay =
        day !== 0 && day !== 6;

      if (isBusinessDay) {
        businessDaysAdded += 1;
      }
    }

    return formatDate(
      createLocalDateString(
        availabilityDate
      )
    );
  }

  /**
   * Creates a deposit confirmation number.
   *
   * @returns {string}
   */
  function createConfirmationNumber() {
    const number = Math.floor(
      100000 + Math.random() * 900000
    );

    return `MD-${number}`;
  }

  /**
   * Escapes text for HTML insertion.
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