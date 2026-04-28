window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.submitLandlord = async function () {
    const button = app.byId("landlord-submit");
    const submission = {
      name: app.getValue("l-name"),
      email: app.getValue("l-email"),
      phone: app.getValue("l-phone"),
      company: app.getValue("l-company"),
      area: app.getValue("l-area"),
      address: app.getValue("l-address"),
      rent: app.getValue("l-rent"),
      avail: app.getValue("l-avail"),
      lease: app.getValue("l-lease"),
      furnish: app.getValue("l-furnish"),
      propType: app.getValue("l-type"),
      beds: app.getValue("l-beds"),
      amenities: app.getValue("l-amenities"),
      notes: app.getValue("l-notes")
    };

    if (
      !submission.name ||
      !submission.email ||
      !submission.phone ||
      !submission.area ||
      !submission.address ||
      !submission.rent ||
      !submission.avail ||
      !submission.lease ||
      !submission.furnish
    ) {
      window.alert("Please fill all required fields.");
      return;
    }

    if (
      app.state.uploadedPhotos.length === 0 &&
      !window.confirm("No photos uploaded. Properties with photos get matched 3x faster. Submit anyway?")
    ) {
      return;
    }

    app.setButtonBusy(button, true, "Submitting...");

    try {
      await app.createLandlordSubmission(submission, app.state.uploadedPhotos);
      app.clearFields([
        "l-name",
        "l-email",
        "l-phone",
        "l-company",
        "l-area",
        "l-address",
        "l-rent",
        "l-avail",
        "l-lease",
        "l-furnish",
        "l-type",
        "l-beds",
        "l-amenities",
        "l-notes"
      ]);
      app.clearUploadedPhotos();
      app.showSuccess(
        "Property Submitted!",
        "Our team will review your property and connect you with qualified, pre-screened tenants soon."
      );
    } catch (error) {
      app.handleBackendError(error, "We could not submit your property right now.");
    } finally {
      app.setButtonBusy(button, false, "Submitting...");
    }
  };

  app.initLandlordForm = function () {
    const button = app.byId("landlord-submit");
    if (button) {
      button.addEventListener("click", () => {
        void app.submitLandlord();
      });
    }
  };
})();
