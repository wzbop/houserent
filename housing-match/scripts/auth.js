window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.setLoginError = function (message) {
    const error = app.byId("login-err");
    if (!error) {
      return;
    }

    error.textContent = message;
    error.classList.add("show");
  };

  app.clearLoginError = function () {
    const error = app.byId("login-err");
    if (!error) {
      return;
    }

    error.textContent = "";
    error.classList.remove("show");
  };

  app.renderLoginNotice = function () {
    const notice = app.byId("login-notice");
    if (!notice) {
      return;
    }

    const message = app.consumePendingNotice();
    if (!message) {
      notice.hidden = true;
      notice.textContent = "";
      return;
    }

    notice.hidden = false;
    notice.textContent = message;
  };

  app.renderAuthMode = function () {
    const emailRow = app.byId("admin-email-row");
    const copy = app.byId("auth-mode-copy");
    const securityNote = app.byId("security-note");
    const button = app.byId("login-submit");

    if (app.state.backendMode === "supabase") {
      if (emailRow) {
        emailRow.hidden = false;
      }
      if (copy) {
        copy.textContent = "Sign in with your staff email and password. Only users listed as admins in Supabase can load the admin workspace.";
      }
      if (securityNote) {
        securityNote.textContent = "Admin actions are enforced by Supabase authentication and row-level security. Frontend checks only control rendering.";
      }
      if (button) {
        button.textContent = "Sign In ->";
        button.dataset.defaultLabel = button.textContent;
      }
      return;
    }

    if (emailRow) {
      emailRow.hidden = true;
    }
    if (copy) {
      copy.textContent = "Preview mode is active. Forms and admin data stay in this browser until you add Supabase credentials in scripts/config.js.";
    }
    if (securityNote) {
      securityNote.textContent = "Preview mode keeps the original demo flow available while the production backend is being configured.";
    }
    if (button) {
      button.textContent = "Open Preview Admin ->";
      button.dataset.defaultLabel = button.textContent;
    }
  };

  app.doLogin = async function () {
    const emailField = app.byId("admin-email");
    const passwordField = app.byId("admin-pw");
    const button = app.byId("login-submit");

    if (!passwordField) {
      return;
    }

    app.clearLoginError();

    if (app.state.backendMode === "supabase") {
      const email = emailField ? emailField.value.trim() : "";
      const password = passwordField.value;

      if (!email || !password) {
        app.setLoginError("Enter your staff email and password.");
        return;
      }

      app.setButtonBusy(button, true, "Signing in...");

      try {
        const { error } = await app.supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) {
          app.setLoginError(error.message || "Unable to sign in.");
          return;
        }

        const user = await app.syncAuthUser();
        if (!user || user.role !== "admin") {
          await app.supabase.auth.signOut();
          app.clearCurrentUser();
          if (typeof app.renderRoleNav === "function") {
            app.renderRoleNav();
          }
          app.setPendingNotice("Your account signed in successfully, but it is not authorized for the admin workspace.");
          app.go("login", { replace: true });
          return;
        }

        passwordField.value = "";
        if (emailField) {
          emailField.value = "";
        }
        if (typeof app.renderRoleNav === "function") {
          app.renderRoleNav();
        }
        app.go("admin", { replace: true });
        return;
      } catch (error) {
        app.setLoginError(error && error.message ? error.message : "Unable to sign in.");
      } finally {
        app.setButtonBusy(button, false, "Signing in...");
      }

      return;
    }

    if (passwordField.value === app.PREVIEW_ADMIN_PW) {
      app.setCurrentUser({
        id: "preview-admin",
        email: "",
        name: "Preview Staff",
        role: "admin"
      });
      passwordField.value = "";
      if (typeof app.renderRoleNav === "function") {
        app.renderRoleNav();
      }
      app.go("admin", { replace: true });
      return;
    }

    app.setLoginError("Preview password is incorrect.");
    passwordField.value = "";
  };

  app.logout = async function () {
    if (app.state.backendMode === "supabase" && app.supabase) {
      try {
        await app.supabase.auth.signOut();
      } catch (error) {
        console.error(error);
      }
    }

    app.clearCurrentUser();
    if (typeof app.resetAdminShell === "function") {
      app.resetAdminShell();
    }
    if (typeof app.renderRoleNav === "function") {
      app.renderRoleNav();
    }
    app.go("home", { replace: true });
  };

  app.initAuth = function () {
    const loginButton = app.byId("login-submit");
    const passwordField = app.byId("admin-pw");
    const emailField = app.byId("admin-email");

    if (loginButton) {
      loginButton.addEventListener("click", () => {
        void app.doLogin();
      });
    }

    [passwordField, emailField].forEach((field) => {
      if (!field) {
        return;
      }

      field.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          void app.doLogin();
        }
      });
    });

    app.renderAuthMode();
  };
})();
