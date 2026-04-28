window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;
  const defaultConfig = {
    supabaseUrl: "",
    supabaseAnonKey: "",
    storageBucket: "property-photos",
    signedUrlTtlSeconds: 3600
  };

  app.config = Object.assign({}, defaultConfig, window.HousingMatchConfig || {});

  function createLocalId() {
    const random = Math.floor(Math.random() * 100000);
    return `${Date.now()}-${random}`;
  }

  function createUploadId() {
    if (window.crypto && typeof window.crypto.randomUUID === "function") {
      return window.crypto.randomUUID();
    }

    return createLocalId();
  }

  function sortByCreatedDesc(left, right) {
    return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
  }

  function buildMatchedEntries(students, landlords) {
    return students.concat(landlords).filter((entry) => entry.status === "matched").sort(sortByCreatedDesc);
  }

  function toStudentModel(row) {
    return {
      id: row.id,
      type: "student",
      status: row.status,
      createdAt: row.created_at,
      name: row.name,
      email: row.email,
      phone: row.phone,
      budget: row.budget,
      date: row.date,
      school: row.school,
      areas: row.areas,
      lease: row.lease,
      room: row.room,
      notes: row.notes || ""
    };
  }

  function toLandlordModel(row, photos) {
    return {
      id: row.id,
      type: "landlord",
      status: row.status,
      createdAt: row.created_at,
      name: row.name,
      email: row.email,
      phone: row.phone,
      company: row.company || "",
      area: row.area,
      address: row.address,
      rent: row.rent,
      avail: row.avail,
      lease: row.lease,
      furnish: row.furnish,
      propType: row.prop_type || "",
      beds: row.beds || "",
      amenities: row.amenities || "",
      notes: row.notes || "",
      photos: photos || [],
      photoPaths: Array.isArray(row.photos) ? row.photos.slice() : []
    };
  }

  function buildStudentInsert(payload) {
    return {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      budget: payload.budget,
      date: payload.date,
      school: payload.school,
      areas: payload.areas,
      lease: payload.lease || "",
      room: payload.room || "",
      notes: payload.notes || ""
    };
  }

  function buildLandlordInsert(payload, photoPaths) {
    return {
      name: payload.name,
      email: payload.email,
      phone: payload.phone,
      company: payload.company || "",
      area: payload.area,
      address: payload.address,
      rent: payload.rent,
      avail: payload.avail,
      lease: payload.lease,
      furnish: payload.furnish,
      prop_type: payload.propType || "",
      beds: payload.beds || "",
      amenities: payload.amenities || "",
      notes: payload.notes || "",
      photos: photoPaths
    };
  }

  function getStorageClient() {
    return app.supabase.storage.from(app.config.storageBucket);
  }

  function getSupabaseTable(type) {
    return type === "students" ? app.tables.students : app.tables.landlords;
  }

  async function resolveAdminRole(user) {
    if (!user || !app.supabase) {
      return null;
    }

    const { data, error } = await app.supabase
      .from(app.tables.admins)
      .select("user_id")
      .eq("user_id", user.id)
      .limit(1);

    if (error) {
      return null;
    }

    return Array.isArray(data) && data.length > 0 ? "admin" : "user";
  }

  async function createSignedPhotoMap(paths) {
    const uniquePaths = Array.from(new Set(paths.filter(Boolean)));
    if (!uniquePaths.length) {
      return new Map();
    }

    const { data, error } = await getStorageClient().createSignedUrls(
      uniquePaths,
      app.config.signedUrlTtlSeconds
    );

    if (error) {
      throw error;
    }

    const signedMap = new Map();
    uniquePaths.forEach((path, index) => {
      const result = data && data[index] ? data[index] : null;
      const signedUrl = result && (result.signedUrl || result.signedURL);
      if (signedUrl) {
        signedMap.set(path, signedUrl);
      }
    });

    return signedMap;
  }

  async function hydrateLandlordRows(rows) {
    const allPaths = rows.flatMap((row) => (Array.isArray(row.photos) ? row.photos : []));
    const signedMap = await createSignedPhotoMap(allPaths);

    return rows.map((row) => {
      const photoPaths = Array.isArray(row.photos) ? row.photos : [];
      const photos = photoPaths.map((path) => signedMap.get(path)).filter(Boolean);
      return toLandlordModel(row, photos);
    });
  }

  async function uploadPropertyPhotos(photoItems) {
    const uploadedPaths = [];

    for (const item of photoItems) {
      if (!item || !item.file) {
        continue;
      }

      const fileName = typeof app.slugifyFileName === "function"
        ? app.slugifyFileName(item.file.name)
        : item.file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").toLowerCase();
      const path = `intake/${new Date().toISOString().slice(0, 10)}/${createUploadId()}-${fileName}`;
      const { error } = await getStorageClient().upload(path, item.file, {
        cacheControl: "3600",
        upsert: false,
        contentType: item.file.type || "application/octet-stream"
      });

      if (error) {
        throw error;
      }

      uploadedPaths.push(path);
    }

    return uploadedPaths;
  }

  function seedLocalPreviewData() {
    if (app.getLocalCollection("students").length || app.getLocalCollection("landlords").length) {
      return;
    }

    const students = [
      {
        id: "1700000001",
        type: "student",
        status: "new",
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        name: "Priya Sharma",
        email: "priya.sharma@nyu.edu",
        phone: "+1 (917) 555-0112",
        budget: "$2,000 - $2,500/mo",
        date: "2025-09-01",
        school: "NYU Stern",
        areas: "Greenwich Village, SoHo, Lower East Side",
        lease: "Long-term (12+ months)",
        room: "Studio",
        notes: "Prefer no smoking building, pet-friendly a plus"
      },
      {
        id: "1700000002",
        type: "student",
        status: "reviewed",
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        name: "Marcus Johnson",
        email: "mjohnson@columbia.edu",
        phone: "+1 (646) 555-0187",
        budget: "$1,800 - $2,200/mo",
        date: "2025-08-15",
        school: "Columbia University",
        areas: "Morningside Heights, Harlem, Upper West Side",
        lease: "Semester (4-5 months)",
        room: "Private room (shared apartment)",
        notes: "Looking for quiet environment for studying"
      }
    ];
    const landlords = [
      {
        id: "1700000010",
        type: "landlord",
        status: "new",
        createdAt: new Date(Date.now() - 86400000).toISOString(),
        name: "Sarah Chen",
        email: "sarah@brooklynprops.com",
        phone: "+1 (718) 555-0234",
        company: "Brooklyn Properties LLC",
        area: "Williamsburg",
        address: "287 Bedford Ave, Brooklyn, NY 11211",
        rent: "$2,800/mo",
        avail: "2025-08-01",
        lease: "Flexible",
        furnish: "Fully Furnished",
        propType: "Entire Apartment",
        beds: "1 Bedroom",
        amenities: "In-unit laundry, rooftop deck, pets ok, WiFi included",
        notes: "3rd floor walk-up, lots of natural light, 2 min to L train",
        photos: []
      }
    ];

    app.setLocalCollection("students", students);
    app.setLocalCollection("landlords", landlords);
  }

  const localAdapter = {
    async loadDashboardData() {
      seedLocalPreviewData();
      const students = app.getLocalCollection("students").slice().sort(sortByCreatedDesc);
      const landlords = app.getLocalCollection("landlords").slice().sort(sortByCreatedDesc);

      return {
        students,
        landlords,
        matched: buildMatchedEntries(students, landlords)
      };
    },

    async createStudentSubmission(payload) {
      const submission = Object.assign(
        {
          id: createLocalId(),
          type: "student",
          status: "new",
          createdAt: new Date().toISOString()
        },
        payload
      );
      const students = app.getLocalCollection("students");
      students.unshift(submission);
      app.setLocalCollection("students", students);
      return submission;
    },

    async createLandlordSubmission(payload, photoItems) {
      const submission = Object.assign(
        {
          id: createLocalId(),
          type: "landlord",
          status: "new",
          createdAt: new Date().toISOString(),
          photos: photoItems.map((item) => item.previewUrl).filter(Boolean)
        },
        payload
      );
      const landlords = app.getLocalCollection("landlords");
      landlords.unshift(submission);
      app.setLocalCollection("landlords", landlords);
      return submission;
    },

    async updateSubmissionStatus(id, type, status) {
      const collectionType = type === "student" ? "students" : "landlords";
      const entries = app.getLocalCollection(collectionType);
      const entry = entries.find((item) => String(item.id) === String(id));

      if (!entry) {
        return;
      }

      entry.status = status;
      app.setLocalCollection(collectionType, entries);
    },

    async deleteSubmission(id, type) {
      const collectionType = type === "student" ? "students" : "landlords";
      const remainingEntries = app
        .getLocalCollection(collectionType)
        .filter((item) => String(item.id) !== String(id));
      app.setLocalCollection(collectionType, remainingEntries);
    }
  };

  const supabaseAdapter = {
    async init() {
      app.supabase = window.supabase.createClient(
        app.config.supabaseUrl,
        app.config.supabaseAnonKey
      );
      app.state.backendMode = "supabase";

      const authState = app.supabase.auth.onAuthStateChange(() => {
        void app.syncAuthUser().then(() => {
          if (typeof app.renderRoleNav === "function") {
            app.renderRoleNav();
          }
          if (typeof app.renderAuthMode === "function") {
            app.renderAuthMode();
          }
          if (window.location.hash === "#/admin" && !app.hasRole("admin")) {
            app.setPendingNotice("Your staff session ended. Please sign in again.");
            void app.go("login", { replace: true });
          }
        });
      });

      app.authSubscription = authState && authState.data ? authState.data.subscription : null;
      await app.syncAuthUser();
    },

    async loadDashboardData() {
      const studentPromise = app.supabase
        .from(app.tables.students)
        .select("*")
        .order("created_at", { ascending: false });
      const landlordPromise = app.supabase
        .from(app.tables.landlords)
        .select("*")
        .order("created_at", { ascending: false });

      const [studentResult, landlordResult] = await Promise.all([studentPromise, landlordPromise]);

      if (studentResult.error) {
        throw studentResult.error;
      }

      if (landlordResult.error) {
        throw landlordResult.error;
      }

      const students = (studentResult.data || []).map(toStudentModel);
      const landlords = await hydrateLandlordRows(landlordResult.data || []);

      return {
        students,
        landlords,
        matched: buildMatchedEntries(students, landlords)
      };
    },

    async createStudentSubmission(payload) {
      const { data, error } = await app.supabase
        .from(app.tables.students)
        .insert(buildStudentInsert(payload))
        .select("*")
        .single();

      if (error) {
        throw error;
      }

      return toStudentModel(data);
    },

    async createLandlordSubmission(payload, photoItems) {
      const photoPaths = await uploadPropertyPhotos(photoItems);
      const { data, error } = await app.supabase
        .from(app.tables.landlords)
        .insert(buildLandlordInsert(payload, photoPaths))
        .select("*")
        .single();

      if (error) {
        if (photoPaths.length) {
          await getStorageClient().remove(photoPaths);
        }
        throw error;
      }

      const hydrated = await hydrateLandlordRows([data]);
      return hydrated[0];
    },

    async updateSubmissionStatus(id, type, status) {
      const { error } = await app.supabase
        .from(type === "student" ? app.tables.students : app.tables.landlords)
        .update({ status })
        .eq("id", id);

      if (error) {
        throw error;
      }
    },

    async deleteSubmission(id, type) {
      let photoPaths = [];

      if (type === "landlord") {
        const photoResult = await app.supabase
          .from(app.tables.landlords)
          .select("photos")
          .eq("id", id)
          .limit(1);

        if (photoResult.error) {
          throw photoResult.error;
        }

        const row = Array.isArray(photoResult.data) ? photoResult.data[0] : null;
        photoPaths = row && Array.isArray(row.photos) ? row.photos : [];
      }

      const { error } = await app.supabase
        .from(type === "student" ? app.tables.students : app.tables.landlords)
        .delete()
        .eq("id", id);

      if (error) {
        throw error;
      }

      if (photoPaths.length) {
        const removeResult = await getStorageClient().remove(photoPaths);
        if (removeResult.error) {
          throw removeResult.error;
        }
      }
    }
  };

  app.getBackendAdapter = function () {
    return app.state.backendMode === "supabase" && app.supabase ? supabaseAdapter : localAdapter;
  };

  app.isSupabaseConfigured = function () {
    return Boolean(
      app.config.supabaseUrl &&
      app.config.supabaseAnonKey &&
      window.supabase &&
      typeof window.supabase.createClient === "function"
    );
  };

  app.syncAuthUser = async function () {
    if (!app.supabase) {
      return app.getCurrentUser();
    }

    const { data, error } = await app.supabase.auth.getUser();
    if (error || !data || !data.user) {
      app.clearCurrentUser();
      return null;
    }

    const role = await resolveAdminRole(data.user);
    const nextUser = {
      id: data.user.id,
      email: data.user.email || "",
      name: data.user.user_metadata && data.user.user_metadata.full_name
        ? data.user.user_metadata.full_name
        : (data.user.email || "Staff user"),
      role
    };

    app.setCurrentUser(nextUser);
    return nextUser;
  };

  app.initBackend = async function () {
    if (app.state.backendInitialized) {
      return;
    }

    if (app.isSupabaseConfigured()) {
      await supabaseAdapter.init();
    } else {
      app.state.backendMode = "preview";
      app.getCurrentUser();
    }

    app.state.backendInitialized = true;
  };

  app.renderModeBanner = function () {
    const banner = typeof app.byId === "function" ? app.byId("site-mode-banner") : null;
    if (!banner) {
      return;
    }

    if (app.state.backendMode === "supabase") {
      banner.hidden = true;
      banner.textContent = "";
      return;
    }

    banner.hidden = false;
    banner.innerHTML = [
      'Preview mode: submissions stay in this browser until Supabase is connected in ',
      '<code class="inline-code">scripts/config.js</code>.',
      " The production path is already wired in for you."
    ].join("");
  };

  app.loadDashboardData = async function () {
    const data = await app.getBackendAdapter().loadDashboardData();
    app.state.cache.students = data.students;
    app.state.cache.landlords = data.landlords;
    app.state.cache.matched = data.matched;
    return data;
  };

  app.createStudentSubmission = async function (payload) {
    return app.getBackendAdapter().createStudentSubmission(payload);
  };

  app.createLandlordSubmission = async function (payload, photoItems) {
    return app.getBackendAdapter().createLandlordSubmission(payload, photoItems);
  };

  app.updateSubmissionStatusRecord = async function (id, type, status) {
    return app.getBackendAdapter().updateSubmissionStatus(id, type, status);
  };

  app.deleteSubmissionRecord = async function (id, type) {
    return app.getBackendAdapter().deleteSubmission(id, type);
  };

  app.handleBackendError = function (error, fallbackMessage) {
    const message = error && typeof error.message === "string" && error.message
      ? error.message
      : fallbackMessage;
    console.error(error);
    window.alert(message);
  };

  app.seedDemo = seedLocalPreviewData;
})();
