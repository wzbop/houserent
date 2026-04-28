window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.PREVIEW_ADMIN_PW = "admin2024";
  app.storageKeys = {
    students: "hmnyc_students",
    landlords: "hmnyc_landlords"
  };
  app.sessionKeys = {
    user: "hmnyc_user",
    notice: "hmnyc_notice"
  };
  app.tables = {
    students: "student_requests",
    landlords: "landlord_submissions",
    admins: "admin_users"
  };
  app.state = {
    uploadedPhotos: [],
    currentFilter: {
      students: "all",
      landlords: "all"
    },
    adminReady: false,
    adminLoading: null,
    backendInitialized: false,
    backendMode: "preview",
    currentUser: null,
    cache: {
      students: [],
      landlords: [],
      matched: []
    }
  };

  app.getData = function (key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch (error) {
      return [];
    }
  };

  app.setData = function (key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  };

  app.getLocalCollection = function (type) {
    return app.getData(app.storageKeys[type]);
  };

  app.setLocalCollection = function (type, value) {
    app.setData(app.storageKeys[type], value);
  };

  function readStoredUser() {
    try {
      const raw = sessionStorage.getItem(app.sessionKeys.user);
      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      return null;
    }
  }

  app.getCurrentUser = function () {
    if (app.state.currentUser) {
      return app.state.currentUser;
    }

    const storedUser = readStoredUser();
    app.state.currentUser = storedUser;
    return storedUser;
  };

  app.setCurrentUser = function (user) {
    app.state.currentUser = user;
    sessionStorage.setItem(app.sessionKeys.user, JSON.stringify(user));
  };

  app.clearCurrentUser = function () {
    app.state.currentUser = null;
    sessionStorage.removeItem(app.sessionKeys.user);
  };

  app.isLoggedIn = function () {
    return Boolean(app.getCurrentUser());
  };

  app.hasRole = function (role) {
    const user = app.getCurrentUser();
    return Boolean(user && user.role === role);
  };

  app.setPendingNotice = function (message) {
    sessionStorage.setItem(app.sessionKeys.notice, message);
  };

  app.consumePendingNotice = function () {
    const message = sessionStorage.getItem(app.sessionKeys.notice) || "";
    sessionStorage.removeItem(app.sessionKeys.notice);
    return message;
  };
})();
