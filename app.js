"use strict";

/* =========================================================
   OUACHITA FINANCIAL
   Login Page Interactions
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.querySelector("#login-form");
  const onlineIdInput = document.querySelector("#online-id");
  const passwordInput = document.querySelector("#password");
  const passwordToggle = document.querySelector("#password-toggle");
  const rememberIdCheckbox = document.querySelector("#remember-id");
  const loginError = document.querySelector("#login-error");
  const biometricButton = document.querySelector(".biometric-button");
  const signInButton = loginForm?.querySelector(
    'button[type="submit"]'
  );

  const STORAGE_KEY = "ouachitaRememberedOnlineId";
  const BIOMETRIC_ENROLLMENT_KEY =
  "ouachitaBiometricEnrolled";

  const VALID_ONLINE_ID = "darran2005";
  const VALID_PASSWORD = "darranbank";
  initializeRememberedOnlineId();
  initializePasswordToggle();
  initializeLoginForm();
  initializeBiometricButton();

  /**
   * Loads a previously remembered Online ID.
   */
  function initializeRememberedOnlineId() {
    if (!onlineIdInput || !rememberIdCheckbox) {
      return;
    }

    try {
      const rememberedId = localStorage.getItem(STORAGE_KEY);

      if (rememberedId) {
        onlineIdInput.value = rememberedId;
        rememberIdCheckbox.checked = true;

        window.setTimeout(() => {
          passwordInput?.focus();
        }, 150);
      }
    } catch (error) {
      console.warn("Stored Online ID could not be loaded.", error);
    }
  }

  /**
   * Adds show/hide behavior to the password field.
   */
  function initializePasswordToggle() {
    if (!passwordToggle || !passwordInput) {
      return;
    }

    passwordToggle.addEventListener("click", () => {
      const passwordIsVisible =
        passwordInput.type === "text";

      passwordInput.type = passwordIsVisible
        ? "password"
        : "text";

      passwordToggle.setAttribute(
        "aria-pressed",
        String(!passwordIsVisible)
      );

      passwordToggle.setAttribute(
        "aria-label",
        passwordIsVisible
          ? "Show password"
          : "Hide password"
      );

      updatePasswordIcon(!passwordIsVisible);
      passwordInput.focus();
    });
  }

  /**
   * Changes the eye icon depending on password visibility.
   *
   * @param {boolean} isVisible
   */
  function updatePasswordIcon(isVisible) {
    if (!passwordToggle) {
      return;
    }

    passwordToggle.innerHTML = isVisible
      ? `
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
          <path d="M9.9 4.2A11.8 11.8 0 0 1 12 4c6.5 0 10 8 10 8a18.6 18.6 0 0 1-2.7 3.8"></path>
          <path d="M6.6 6.6C3.6 8.4 2 12 2 12s3.5 8 10 8a10.6 10.6 0 0 0 5.4-1.5"></path>
        </svg>
      `
      : `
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
          <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"></path>
          <circle cx="12" cy="12" r="3"></circle>
        </svg>
      `;
  }

  /**
   * Handles login form submission.
   */
  function initializeLoginForm() {
    if (
      !loginForm ||
      !onlineIdInput ||
      !passwordInput ||
      !signInButton
    ) {
      return;
    }

    loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  hideError();

  const onlineId =
    onlineIdInput.value.trim();

  const password =
    passwordInput.value;

  const validationMessage =
    validateCredentials(
      onlineId,
      password
    );

  if (validationMessage) {
    showError(validationMessage);
    return;
  }

  if (
    onlineId !== VALID_ONLINE_ID ||
    password !== VALID_PASSWORD
  ) {
    showError(
      "The Online ID or password you entered is incorrect."
    );

    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  setButtonLoading(
    signInButton,
    true,
    "Signing in"
  );

  try {
    await createDelay(900);

    rememberOnlineId(onlineId);
    completeSuccessfulSignIn();

    localStorage.setItem(
      BIOMETRIC_ENROLLMENT_KEY,
      "true"
    );

    window.location.href = "home.html";
  } catch (error) {
    console.error(
      "Sign-in could not be completed.",
      error
    );

    showError(
      "We could not complete your request. Please try again."
    );

    setButtonLoading(
      signInButton,
      false,
      "Sign In"
    );
  }
});

/**
 * Creates the authenticated app session.
 */
function completeSuccessfulSignIn() {
  if (
    window.OuachitaBank &&
    typeof OuachitaBank.signIn === "function"
  ) {
    OuachitaBank.signIn();
  } else {
    sessionStorage.setItem(
      "ouachitaAuthenticated",
      "true"
    );
  }

  /*
   * Keep both keys for compatibility with
   * the current dashboard and More scripts.
   */
  sessionStorage.setItem(
    "ouachitaCustomerName",
    "Darran"
  );

  sessionStorage.setItem(
    "ouachitaCustomer",
    "Darran"
  );
}

    onlineIdInput.addEventListener("input", hideError);
    passwordInput.addEventListener("input", hideError);
  }

  /**
   * Validates the login form values.
   *
   * @param {string} onlineId
   * @param {string} password
   * @returns {string}
   */
  function validateCredentials(onlineId, password) {
    if (!onlineId && !password) {
      return "Enter your Online ID and password.";
    }

    if (!onlineId) {
      onlineIdInput?.focus();
      return "Enter your Online ID.";
    }

    if (onlineId.length < 4) {
      onlineIdInput?.focus();
      return "Your Online ID must contain at least four characters.";
    }

    if (!password) {
      passwordInput?.focus();
      return "Enter your password.";
    }

    if (password.length < 6) {
      passwordInput?.focus();
      return "Your password must contain at least six characters.";
    }

    return "";
  }

  /**
   * Saves or removes the remembered Online ID.
   *
   * @param {string} onlineId
   */
  function rememberOnlineId(onlineId) {
    if (!rememberIdCheckbox) {
      return;
    }

    try {
      if (rememberIdCheckbox.checked) {
        localStorage.setItem(STORAGE_KEY, onlineId);
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (error) {
      console.warn("Online ID preference could not be saved.", error);
    }
  }

 /**
 * Handles biometric sign-in after the user has
 * successfully signed in with their password once.
 */
function initializeBiometricButton() {
  if (!biometricButton) {
    return;
  }

  biometricButton.addEventListener(
    "click",
    async () => {
      hideError();

      let biometricIsEnrolled = false;

      try {
        biometricIsEnrolled =
          localStorage.getItem(
            BIOMETRIC_ENROLLMENT_KEY
          ) === "true";
      } catch (error) {
        console.warn(
          "Biometric enrollment could not be checked.",
          error
        );
      }

      if (!biometricIsEnrolled) {
        showError(
          "Sign in with your Online ID and password once before using biometric sign-in."
        );

        return;
      }

      setButtonLoading(
        biometricButton,
        true,
        "Verifying identity"
      );

      try {
        await createDelay(1100);

        completeSuccessfulSignIn();

        window.location.href =
          "home.html";
      } catch (error) {
        console.error(
          "Biometric sign-in could not be completed.",
          error
        );

        showError(
          "Biometric sign-in is currently unavailable."
        );

        setButtonLoading(
          biometricButton,
          false,
          "Use biometric sign-in"
        );
      }
    }
  );
}

  /**
   * Displays an error message.
   *
   * @param {string} message
   */
  function showError(message) {
    if (!loginError) {
      return;
    }

    loginError.textContent = message;
    loginError.hidden = false;
  }

  /**
   * Hides the current error message.
   */
  function hideError() {
    if (!loginError) {
      return;
    }

    loginError.hidden = true;
    loginError.textContent = "";
  }

  /**
   * Changes a button into or out of a loading state.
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
        <span>${label}</span>
      `
      : restoreButtonContent(button, label);
  }

  /**
   * Restores the appropriate button content.
   *
   * @param {HTMLButtonElement} button
   * @param {string} label
   * @returns {string}
   */
  function restoreButtonContent(button, label) {
    if (button.classList.contains("biometric-button")) {
      return `
        <span
          class="button__icon"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            width="22"
            height="22"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
          >
            <path d="M12 3a8 8 0 0 0-8 8"></path>
            <path d="M20 11a8 8 0 0 0-14.5-4.7"></path>
            <path d="M7 12a5 5 0 0 1 10 0"></path>
            <path d="M9.5 12a2.5 2.5 0 0 1 5 0c0 4-1 6.5-2.5 9"></path>
            <path d="M6 15c.4 3 1.4 5.2 3 6.5"></path>
            <path d="M18 15c-.3 2.2-.9 4.2-1.8 6"></path>
          </svg>
        </span>

        <span>${label}</span>
      `;
    }

    return label;
  }

  /**
   * Creates a delay for interface transitions.
   *
   * @param {number} milliseconds
   * @returns {Promise<void>}
   */
  function createDelay(milliseconds) {
    return new Promise((resolve) => {
      window.setTimeout(resolve, milliseconds);
    });
  }
});