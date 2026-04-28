window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  function renderDetail(label, value, fallback = "&mdash;") {
    return [
      '<div class="detail-item">',
      `<div class="dl">${app.escapeHtml(label)}</div>`,
      `<div class="dv">${app.displayValue(value, fallback)}</div>`,
      "</div>"
    ].join("");
  }

  function renderPhotoGallery(photos) {
    if (!photos.length) {
      return '<p class="no-photos">No photos uploaded.</p>';
    }

    return [
      '<div class="photo-gallery">',
      `<h5>${photos.length} Photo${photos.length !== 1 ? "s" : ""}</h5>`,
      '<div class="gallery-grid">',
      photos
        .map((photo, index) => {
          const safePhoto = app.escapeAttribute(photo);
          return [
            `<div class="gallery-img" data-action="open-lightbox" data-src="${safePhoto}">`,
            `<img src="${safePhoto}" alt="Photo ${index + 1}">`,
            "</div>"
          ].join("");
        })
        .join(""),
      "</div>",
      "</div>"
    ].join("");
  }

  app.renderCard = function (submission) {
    const isStudent = submission.type === "student";
    const statusLabel = submission.status === "new" ? "New" : submission.status === "reviewed" ? "Reviewed" : "Matched";
    const summary = isStudent
      ? `${app.escapeHtml(submission.school || "")} &middot; ${app.escapeHtml(submission.areas || "")}`
      : `${app.escapeHtml(submission.address || "")} &middot; ${app.escapeHtml(submission.rent || "")}`;

    let bodyHtml = "";

    if (isStudent) {
      bodyHtml = [
        '<div class="detail-grid">',
        renderDetail("Email", submission.email),
        renderDetail("Phone", submission.phone),
        renderDetail("Budget", submission.budget),
        renderDetail("Move-in Date", submission.date),
        renderDetail("University / Employer", submission.school),
        renderDetail("Room Type", submission.room, "Not specified"),
        renderDetail("Neighborhoods", submission.areas),
        renderDetail("Lease Preference", submission.lease, "Flexible"),
        renderDetail("Notes", submission.notes),
        "</div>"
      ].join("");
    } else {
      bodyHtml = [
        '<div class="detail-grid">',
        renderDetail("Email", submission.email),
        renderDetail("Phone", submission.phone),
        renderDetail("Company", submission.company),
        renderDetail("Address", submission.address),
        renderDetail("Area", submission.area),
        renderDetail("Rent", submission.rent),
        renderDetail("Available", submission.avail),
        renderDetail("Lease Type", submission.lease),
        renderDetail("Furnishing", submission.furnish),
        renderDetail("Property Type", submission.propType),
        renderDetail("Bedrooms", submission.beds),
        renderDetail("Amenities", submission.amenities),
        renderDetail("Notes", submission.notes),
        "</div>",
        renderPhotoGallery(submission.photos || [])
      ].join("");
    }

    return [
      `<div class="sub-card" data-entry-id="${app.escapeAttribute(submission.id)}">`,
      '<div class="sub-card-header is-clickable" role="button" tabindex="0" data-action="toggle-card">',
      '<div class="sub-card-title">',
      `<div class="avatar ${isStudent ? "av-s" : "av-l"}">${app.escapeHtml(app.getInitials(submission.name))}</div>`,
      "<div>",
      `<h4>${app.escapeHtml(submission.name)}</h4>`,
      `<p>${summary}</p>`,
      "</div>",
      "</div>",
      '<div class="sub-card-meta">',
      `<span class="${isStudent ? "badge badge-s" : "badge badge-l"}">${statusLabel}</span>`,
      `<span class="sub-date">${app.formatDate(submission.createdAt)}</span>`,
      '<span class="chevron">&#9660;</span>',
      "</div>",
      "</div>",
      '<div class="sub-body">',
      bodyHtml,
      '<div class="actions-row">',
      submission.status !== "reviewed"
        ? `<button class="act-btn" type="button" data-action="update-status" data-id="${app.escapeAttribute(submission.id)}" data-type="${app.escapeAttribute(submission.type)}" data-status="reviewed">Mark Reviewed</button>`
        : "",
      submission.status !== "matched"
        ? `<button class="act-btn green" type="button" data-action="update-status" data-id="${app.escapeAttribute(submission.id)}" data-type="${app.escapeAttribute(submission.type)}" data-status="matched">Mark Matched &#10003;</button>`
        : "",
      `<button class="act-btn" type="button" data-action="send-email" data-email="${app.escapeAttribute(submission.email)}" data-name="${app.escapeAttribute(submission.name)}">Send Email</button>`,
      `<button class="act-btn danger" type="button" data-action="delete-entry" data-id="${app.escapeAttribute(submission.id)}" data-type="${app.escapeAttribute(submission.type)}">Delete</button>`,
      "</div>",
      "</div>",
      "</div>"
    ].join("");
  };

  app.toggleCard = function (card) {
    if (card) {
      card.classList.toggle("open");
    }
  };

  app.renderRecentList = function (recent) {
    const list = app.byId("recent-list");
    if (!list) {
      return;
    }

    list.innerHTML = recent.length
      ? recent.map(app.renderCard).join("")
      : app.emptyState("No submissions yet", "Share your links and watch the requests roll in.");
  };

  app.renderStudentList = function (students) {
    const list = app.byId("student-list");
    const filter = app.state.currentFilter.students;
    const filtered = filter === "all" ? students : students.filter((student) => student.status === filter);

    if (list) {
      list.innerHTML = filtered.length
        ? filtered.map(app.renderCard).join("")
        : app.emptyState("No student requests", "Student housing requests will appear here once submitted.");
    }
  };

  app.renderLandlordList = function (landlords) {
    const list = app.byId("landlord-list");
    const filter = app.state.currentFilter.landlords;
    const filtered = filter === "all" ? landlords : landlords.filter((landlord) => landlord.status === filter);

    if (list) {
      list.innerHTML = filtered.length
        ? filtered.map(app.renderCard).join("")
        : app.emptyState("No property submissions", "Landlord submissions will appear here once submitted.");
    }
  };

  app.renderMatchedList = function (matched) {
    const list = app.byId("matched-list");
    if (list) {
      list.innerHTML = matched.length
        ? matched.map(app.renderCard).join("")
        : app.emptyState("No matched pairs yet", "Mark a student and landlord as Matched to see them here.");
    }
  };
})();
