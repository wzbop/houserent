window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.bootstrapAdmin = function () {
    const host = app.byId("page-admin");
    if (!host || !app.hasRole("admin")) {
      return;
    }

    if (host.dataset.ready !== "true") {
      host.innerHTML = app.adminTemplate;
      host.dataset.ready = "true";
      app.initAdminFilters();
      app.initAdminActions();
      host.querySelectorAll("[data-admin-panel]").forEach((button) => {
        button.addEventListener("click", () => {
          app.adminPanel(button.dataset.adminPanel);
        });
      });
    }

    app.adminPanel("dash");
    void app.refreshAdmin();
  };
})();
