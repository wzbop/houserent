window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  function ensureAdminSession() {
    if (app.hasRole("admin")) {
      return true;
    }

    app.setPendingNotice("Admin access required. Please sign in with an authorized account.");
    app.go("login", { replace: true });
    return false;
  }

  app.updateStatus = async function (id, type, status) {
    if (!ensureAdminSession()) {
      return;
    }

    try {
      await app.updateSubmissionStatusRecord(id, type, status);
      await app.refreshAdmin();
    } catch (error) {
      app.handleBackendError(error, "We could not update that submission.");
    }
  };

  app.deleteEntry = async function (id, type) {
    if (!ensureAdminSession()) {
      return;
    }

    if (!window.confirm("Delete this submission? This cannot be undone.")) {
      return;
    }

    try {
      await app.deleteSubmissionRecord(id, type);
      await app.refreshAdmin();
    } catch (error) {
      app.handleBackendError(error, "We could not delete that submission.");
    }
  };

  app.openLightbox = function (src) {
    const lightbox = app.byId("lightbox");
    const image = app.byId("lb-img");

    if (!lightbox || !image) {
      return;
    }

    image.src = src;
    lightbox.classList.add("show");
  };

  app.closeLightbox = function () {
    const lightbox = app.byId("lightbox");
    const image = app.byId("lb-img");

    if (lightbox) {
      lightbox.classList.remove("show");
    }

    if (image) {
      image.src = "";
    }
  };

  function handleAdminClick(event) {
    const toggle = event.target.closest('[data-action="toggle-card"]');
    if (toggle) {
      app.toggleCard(toggle.closest(".sub-card"));
      return;
    }

    const statusButton = event.target.closest('[data-action="update-status"]');
    if (statusButton) {
      void app.updateStatus(statusButton.dataset.id, statusButton.dataset.type, statusButton.dataset.status);
      return;
    }

    const emailButton = event.target.closest('[data-action="send-email"]');
    if (emailButton) {
      app.mailTo(emailButton.dataset.email, emailButton.dataset.name);
      return;
    }

    const deleteButton = event.target.closest('[data-action="delete-entry"]');
    if (deleteButton) {
      void app.deleteEntry(deleteButton.dataset.id, deleteButton.dataset.type);
      return;
    }

    const galleryItem = event.target.closest('[data-action="open-lightbox"]');
    if (galleryItem) {
      app.openLightbox(galleryItem.dataset.src);
      return;
    }

    const closeButton = event.target.closest('[data-action="close-lightbox"]');
    if (closeButton) {
      app.closeLightbox();
    }
  }

  function handleAdminKeydown(event) {
    const toggle = event.target.closest('[data-action="toggle-card"]');
    if (!toggle) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      app.toggleCard(toggle.closest(".sub-card"));
    }
  }

  app.initAdminActions = function () {
    const adminPage = app.byId("page-admin");
    const lightbox = app.byId("lightbox");

    if (!adminPage || adminPage.dataset.actionsReady === "true") {
      return;
    }

    adminPage.addEventListener("click", handleAdminClick);
    adminPage.addEventListener("keydown", handleAdminKeydown);
    adminPage.dataset.actionsReady = "true";

    if (lightbox && lightbox.dataset.bound !== "true") {
      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox || event.target.closest('[data-action="close-lightbox"]')) {
          app.closeLightbox();
        }
      });
      lightbox.dataset.bound = "true";
    }
  };
})();
