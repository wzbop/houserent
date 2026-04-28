window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.byId = function (id) {
    return document.getElementById(id);
  };

  app.getValue = function (id) {
    const field = app.byId(id);
    return field && typeof field.value === "string" ? field.value.trim() : "";
  };

  app.clearField = function (id) {
    const field = app.byId(id);
    if (field) {
      field.value = "";
    }
  };

  app.clearFields = function (ids) {
    ids.forEach(app.clearField);
  };

  app.escapeHtml = function (value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  };

  app.escapeAttribute = app.escapeHtml;

  app.displayValue = function (value, fallback = "&mdash;") {
    const text = String(value ?? "").trim();
    return text ? app.escapeHtml(text) : fallback;
  };

  app.formatDate = function (value) {
    return new Date(value).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  };

  app.getInitials = function (name) {
    return String(name || "")
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  app.slugifyFileName = function (fileName) {
    const cleaned = String(fileName || "photo")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9._-]+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    return cleaned || "photo";
  };

  app.setButtonBusy = function (button, isBusy, busyText) {
    if (!button) {
      return;
    }

    if (!button.dataset.defaultLabel) {
      button.dataset.defaultLabel = button.textContent || "";
    }

    button.disabled = isBusy;
    button.setAttribute("aria-busy", isBusy ? "true" : "false");
    button.textContent = isBusy ? busyText : button.dataset.defaultLabel;
  };

  app.showSuccess = function (title, message) {
    const titleNode = app.byId("s-title");
    const messageNode = app.byId("s-msg");
    const wrap = app.byId("success-wrap");

    if (titleNode) {
      titleNode.textContent = title;
    }

    if (messageNode) {
      messageNode.textContent = message;
    }

    if (wrap) {
      wrap.classList.add("show");
    }
  };

  app.closeSuccess = function () {
    const wrap = app.byId("success-wrap");
    if (wrap) {
      wrap.classList.remove("show");
    }

    if (typeof app.go === "function") {
      app.go("home");
    }
  };

  app.initSuccessOverlay = function () {
    const button = app.byId("success-close");
    if (button) {
      button.addEventListener("click", app.closeSuccess);
    }
  };

  app.emptyState = function (title, description) {
    return [
      '<div class="empty">',
      '<div class="ei">&#128237;</div>',
      `<h3>${app.escapeHtml(title)}</h3>`,
      `<p>${app.escapeHtml(description)}</p>`,
      "</div>"
    ].join("");
  };

  app.mailTo = function (email, name) {
    const subject = encodeURIComponent("Housing Match NYC - Your Submission");
    const body = encodeURIComponent(`Hi ${name},\n\nThank you for your submission to Housing Match NYC...`);
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
  };
})();
