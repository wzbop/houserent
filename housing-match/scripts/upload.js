window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;
  const maxPhotos = 10;
  const maxFileSize = 5 * 1024 * 1024;

  app.dragOver = function (event) {
    event.preventDefault();
    const zone = app.byId("drop-zone");
    if (zone) {
      zone.classList.add("drag");
    }
  };

  app.dragLeave = function () {
    const zone = app.byId("drop-zone");
    if (zone) {
      zone.classList.remove("drag");
    }
  };

  app.dropFiles = function (event) {
    event.preventDefault();
    app.dragLeave();
    app.handleFiles(event.dataTransfer.files);
  };

  app.handleFiles = function (files) {
    const incoming = Array.from(files || []);
    const remaining = maxPhotos - app.state.uploadedPhotos.length;

    if (!incoming.length) {
      return;
    }

    if (remaining <= 0) {
      window.alert("You can upload up to 10 photos.");
      return;
    }

    if (incoming.length > remaining) {
      window.alert(`Only ${remaining} more photo(s) can be added.`);
    }

    incoming.slice(0, remaining).forEach((file) => {
      if (!file.type.startsWith("image/")) {
        return;
      }

      if (file.size > maxFileSize) {
        window.alert(`${file.name} is larger than 5MB. Please choose a smaller file.`);
        return;
      }

      const reader = new FileReader();
      reader.onload = function (loadEvent) {
        app.state.uploadedPhotos.push({
          id: `${Date.now()}-${Math.floor(Math.random() * 100000)}`,
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          previewUrl: loadEvent.target.result
        });
        app.renderPreviews();
      };
      reader.readAsDataURL(file);
    });
  };

  app.renderPreviews = function () {
    const container = app.byId("photo-previews");
    const counter = app.byId("photo-count");

    if (!container || !counter) {
      return;
    }

    container.innerHTML = app.state.uploadedPhotos
      .map((item, index) => {
        const safeSrc = app.escapeAttribute(item.previewUrl);
        return [
          '<div class="photo-thumb">',
          `<img src="${safeSrc}" alt="Photo ${index + 1}">`,
          `<button class="rm" type="button" data-remove-photo="${index}">&#10005;</button>`,
          "</div>"
        ].join("");
      })
      .join("");

    counter.textContent = app.state.uploadedPhotos.length
      ? `${app.state.uploadedPhotos.length}/10 photos uploaded`
      : "";
  };

  app.removePhoto = function (index) {
    app.state.uploadedPhotos.splice(index, 1);
    app.renderPreviews();
  };

  app.clearUploadedPhotos = function () {
    const input = app.byId("l-photos");
    app.state.uploadedPhotos = [];
    if (input) {
      input.value = "";
    }
    app.renderPreviews();
  };

  app.initUpload = function () {
    const zone = app.byId("drop-zone");
    const input = app.byId("l-photos");
    const previews = app.byId("photo-previews");

    if (!zone || !input || !previews) {
      return;
    }

    zone.addEventListener("click", () => input.click());
    zone.addEventListener("dragover", app.dragOver);
    zone.addEventListener("dragleave", app.dragLeave);
    zone.addEventListener("drop", app.dropFiles);

    input.addEventListener("change", (event) => {
      app.handleFiles(event.target.files);
      input.value = "";
    });

    previews.addEventListener("click", (event) => {
      const button = event.target.closest("[data-remove-photo]");
      if (!button) {
        return;
      }

      app.removePhoto(Number(button.dataset.removePhoto));
    });

    app.renderPreviews();
  };
})();
