window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;
  const adminScriptPaths = [
    "./scripts/admin/template.js",
    "./scripts/admin/render.js",
    "./scripts/admin/filters.js",
    "./scripts/admin/dashboard.js",
    "./scripts/admin/actions.js",
    "./scripts/admin/bootstrap.js"
  ];

  function normalizeRoute(name) {
    const cleaned = String(name || "")
      .replace(/^#\/?/, "")
      .trim();

    if (!cleaned) {
      return "home";
    }

    if (cleaned === "admin-gate") {
      return "login";
    }

    if (["home", "students", "landlords", "login", "admin"].includes(cleaned)) {
      return cleaned;
    }

    return "home";
  }

  function getRouteFromHash() {
    return normalizeRoute(window.location.hash);
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[data-dynamic-src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === "1") {
          resolve();
          return;
        }

        existing.addEventListener("load", () => resolve(), { once: true });
        existing.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
        return;
      }

      const script = document.createElement("script");
      script.src = src;
      script.defer = true;
      script.dataset.dynamicSrc = src;
      script.addEventListener("load", () => {
        script.dataset.loaded = "1";
        resolve();
      }, { once: true });
      script.addEventListener("error", () => reject(new Error(`Failed to load ${src}`)), { once: true });
      document.head.append(script);
    });
  }

  function ensureAdminStyles() {
    if (document.querySelector('link[data-admin-styles="1"]')) {
      return;
    }

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "./styles/admin.css";
    link.dataset.adminStyles = "1";
    document.head.append(link);
  }

  app.ensureAdminModules = function () {
    if (app.state.adminReady) {
      return Promise.resolve();
    }

    if (app.state.adminLoading) {
      return app.state.adminLoading;
    }

    ensureAdminStyles();
    app.state.adminLoading = adminScriptPaths
      .reduce((promise, path) => promise.then(() => loadScript(path)), Promise.resolve())
      .then(() => {
        app.state.adminReady = true;
        app.state.adminLoading = null;
      })
      .catch((error) => {
        app.state.adminLoading = null;
        throw error;
      });

    return app.state.adminLoading;
  };

  app.renderRoleNav = function () {
    const slot = app.byId("nav-auth-slot");
    if (!slot) {
      return;
    }

    if (app.hasRole("admin")) {
      slot.innerHTML = [
        '<button class="nav-link" type="button" data-go="admin">Dashboard</button>',
        '<button class="nav-link" type="button" data-role-action="logout">Sign Out</button>'
      ].join("");
      return;
    }

    slot.innerHTML = "";
  };

  app.resetAdminShell = function () {
    const page = app.byId("page-admin");
    if (!page) {
      return;
    }

    page.removeAttribute("data-ready");
    page.removeAttribute("data-filters-ready");
    page.removeAttribute("data-actions-ready");
    page.innerHTML = '<div class="admin-loading" id="admin-loading">Admin workspace loads only after an authorized <code class="inline-code">admin</code> session is present.</div>';
  };

  app.go = async function (name, options = {}) {
    const route = normalizeRoute(name);
    const hash = `#/${route}`;

    if (!options.replace && window.location.hash !== hash) {
      window.location.hash = hash;
      return;
    }

    if (options.replace) {
      history.replaceState(null, "", hash);
    }

    await app.renderRoute(route);
  };

  app.renderRoute = async function (name) {
    let pageName = normalizeRoute(name);

    if (pageName === "login" && app.hasRole("admin")) {
      pageName = "admin";
      history.replaceState(null, "", "#/admin");
    }

    if (pageName === "admin" && !app.hasRole("admin")) {
      app.setPendingNotice("Admin access required. Please sign in with an authorized account.");
      pageName = "login";
      history.replaceState(null, "", "#/login");
    }

    document.querySelectorAll(".page").forEach((page) => page.classList.remove("active"));

    const nextPage = app.byId(`page-${pageName}`);
    if (nextPage) {
      nextPage.classList.add("active");
    }

    app.renderRoleNav();
    app.renderModeBanner();

    if (pageName === "login") {
      app.renderAuthMode();
      app.renderLoginNotice();
    }

    if (pageName === "admin") {
      const adminPage = app.byId("page-admin");
      if (adminPage && adminPage.dataset.ready !== "true") {
        adminPage.innerHTML = '<div class="admin-loading">Loading admin workspace...</div>';
      }

      await app.ensureAdminModules();
      if (typeof app.bootstrapAdmin === "function") {
        app.bootstrapAdmin();
      }
    }

    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  function handleClick(event) {
    const goButton = event.target.closest("[data-go]");
    if (goButton) {
      event.preventDefault();
      void app.go(goButton.dataset.go);
      return;
    }

    const roleAction = event.target.closest("[data-role-action]");
    if (!roleAction) {
      return;
    }

    if (roleAction.dataset.roleAction === "logout") {
      void app.logout();
    }
  }

  app.init = async function () {
    document.addEventListener("click", handleClick);
    window.addEventListener("hashchange", () => {
      void app.renderRoute(getRouteFromHash());
    });

    await app.initBackend();
    app.initUpload();
    app.initStudentForm();
    app.initLandlordForm();
    app.initAuth();
    app.initSuccessOverlay();
    app.renderRoleNav();
    app.renderModeBanner();

    if (window.location.hash) {
      await app.renderRoute(getRouteFromHash());
      return;
    }

    await app.go("home", { replace: true });
  };

  document.addEventListener("DOMContentLoaded", () => {
    void app.init();
  });
})();
