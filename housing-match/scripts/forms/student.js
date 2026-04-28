window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.submitStudent = async function () {
    const button = app.byId("student-submit");
    const submission = {
      name: app.getValue("s-name"),
      email: app.getValue("s-email"),
      phone: app.getValue("s-phone"),
      budget: app.getValue("s-budget"),
      date: app.getValue("s-date"),
      school: app.getValue("s-school"),
      areas: app.getValue("s-areas"),
      lease: app.getValue("s-lease"),
      room: app.getValue("s-room"),
      notes: app.getValue("s-notes")
    };

    if (
      !submission.name ||
      !submission.email ||
      !submission.phone ||
      !submission.budget ||
      !submission.date ||
      !submission.school ||
      !submission.areas
    ) {
      window.alert("Please fill all required fields.");
      return;
    }

    app.setButtonBusy(button, true, "Submitting...");

    try {
      await app.createStudentSubmission(submission);
      app.clearFields([
        "s-name",
        "s-email",
        "s-phone",
        "s-budget",
        "s-date",
        "s-school",
        "s-areas",
        "s-lease",
        "s-room",
        "s-notes"
      ]);
      app.showSuccess(
        "Request Submitted!",
        "Our team will review your housing request and reach out within 1-2 business days with verified matches."
      );
    } catch (error) {
      app.handleBackendError(error, "We could not submit your request right now.");
    } finally {
      app.setButtonBusy(button, false, "Submitting...");
    }
  };

  app.initStudentForm = function () {
    const button = app.byId("student-submit");
    if (button) {
      button.addEventListener("click", () => {
        void app.submitStudent();
      });
    }
  };
})();
