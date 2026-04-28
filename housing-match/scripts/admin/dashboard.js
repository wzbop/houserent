window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.refreshAdmin = async function () {
    if (!app.hasRole("admin")) {
      app.setPendingNotice("Admin access required. Please sign in with an authorized account.");
      app.go("login", { replace: true });
      return;
    }

    try {
      const { students, landlords, matched } = await app.loadDashboardData();
      const today = new Date().toDateString();
      const todayCount = students
        .concat(landlords)
        .filter((submission) => new Date(submission.createdAt).toDateString() === today).length;
      const recent = students
        .slice(0, 3)
        .concat(landlords.slice(0, 3))
        .sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime())
        .slice(0, 5);

      const metrics = {
        "m-students": students.length,
        "m-landlords": landlords.length,
        "m-today": todayCount,
        "m-matched": matched.length
      };

      Object.entries(metrics).forEach(([id, value]) => {
        const node = app.byId(id);
        if (node) {
          node.textContent = String(value);
        }
      });

      app.renderRecentList(recent);
      app.renderStudentList(students);
      app.renderLandlordList(landlords);
      app.renderMatchedList(matched);
    } catch (error) {
      app.handleBackendError(
        error,
        "We could not load the admin dashboard. Check your Supabase setup and policies."
      );
    }
  };

  app.adminPanel = function (name) {
    document.querySelectorAll(".admin-panel").forEach((panel) => panel.classList.remove("active"));
    document.querySelectorAll(".sitem[data-admin-panel]").forEach((item) => item.classList.remove("active"));

    const panel = app.byId(`ap-${name}`);
    const item = app.byId(`si-${name}`);
    if (panel) {
      panel.classList.add("active");
    }
    if (item) {
      item.classList.add("active");
    }
  };
})();
