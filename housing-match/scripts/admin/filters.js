window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.filterSubs = function (type, status, button) {
    app.state.currentFilter[type] = status;
    const wrapper = button.closest(".filters");

    if (wrapper) {
      wrapper.querySelectorAll(".filt").forEach((node) => node.classList.remove("active"));
    }

    button.classList.add("active");

    if (type === "students") {
      app.renderStudentList(app.state.cache.students);
      return;
    }

    app.renderLandlordList(app.state.cache.landlords);
  };

  app.initAdminFilters = function () {
    const adminPage = app.byId("page-admin");
    if (!adminPage || adminPage.dataset.filtersReady === "true") {
      return;
    }

    adminPage.querySelectorAll("[data-filter-type]").forEach((button) => {
      button.addEventListener("click", () => {
        app.filterSubs(button.dataset.filterType, button.dataset.filterStatus, button);
      });
    });

    adminPage.dataset.filtersReady = "true";
  };
})();
