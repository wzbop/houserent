window.HousingMatch = window.HousingMatch || {};

(() => {
  const app = window.HousingMatch;

  app.adminTemplate = `
    <div class="admin-wrap">
      <aside class="admin-sidebar">
        <div class="sidebar-logo">Housing<span>Match</span></div>
        <button class="sitem active" id="si-dash" type="button" data-admin-panel="dash"><span class="si">&#128202;</span> Dashboard</button>
        <button class="sitem" id="si-students" type="button" data-admin-panel="students"><span class="si">&#127891;</span> Student Requests</button>
        <button class="sitem" id="si-landlords" type="button" data-admin-panel="landlords"><span class="si">&#127968;</span> Property Submissions</button>
        <button class="sitem" id="si-matched" type="button" data-admin-panel="matched"><span class="si">&#129309;</span> Matched Pairs</button>
        <div class="sidebar-bottom">
          <button class="sitem" type="button" data-role-action="logout"><span class="si">&#128682;</span> Sign Out</button>
        </div>
      </aside>

      <div class="admin-main">
        <section id="ap-dash" class="admin-panel active">
          <div class="ap-header">
            <h1>Dashboard</h1>
            <p>Overview of all submissions and activity</p>
          </div>
          <div class="metrics">
            <div class="metric"><div class="ml">STUDENT REQUESTS</div><div class="mv" id="m-students">0</div><div class="mt">Total submissions</div></div>
            <div class="metric"><div class="ml">PROPERTY SUBMISSIONS</div><div class="mv" id="m-landlords">0</div><div class="mt">Total submissions</div></div>
            <div class="metric"><div class="ml">NEW TODAY</div><div class="mv" id="m-today">0</div><div class="mt">Needs review</div></div>
            <div class="metric"><div class="ml">MATCHED PAIRS</div><div class="mv" id="m-matched">0</div><div class="mt">Successful matches</div></div>
          </div>
          <h3 class="admin-section-title">Recent Activity</h3>
          <div id="recent-list" class="sub-grid"></div>
        </section>

        <section id="ap-students" class="admin-panel">
          <div class="ap-header"><h1>Student Requests</h1><p>All housing match requests from students and interns</p></div>
          <div class="filters">
            <button class="filt active" type="button" data-filter-type="students" data-filter-status="all">All</button>
            <button class="filt" type="button" data-filter-type="students" data-filter-status="new">New</button>
            <button class="filt" type="button" data-filter-type="students" data-filter-status="reviewed">Reviewed</button>
            <button class="filt" type="button" data-filter-type="students" data-filter-status="matched">Matched</button>
          </div>
          <div id="student-list" class="sub-grid"></div>
        </section>

        <section id="ap-landlords" class="admin-panel">
          <div class="ap-header"><h1>Property Submissions</h1><p>All property listings submitted by landlords and property managers</p></div>
          <div class="filters">
            <button class="filt active" type="button" data-filter-type="landlords" data-filter-status="all">All</button>
            <button class="filt" type="button" data-filter-type="landlords" data-filter-status="new">New</button>
            <button class="filt" type="button" data-filter-type="landlords" data-filter-status="reviewed">Reviewed</button>
            <button class="filt" type="button" data-filter-type="landlords" data-filter-status="matched">Matched</button>
          </div>
          <div id="landlord-list" class="sub-grid"></div>
        </section>

        <section id="ap-matched" class="admin-panel">
          <div class="ap-header"><h1>Matched Pairs</h1><p>Students and landlords that have been successfully connected</p></div>
          <div id="matched-list" class="sub-grid"></div>
        </section>
      </div>
    </div>
  `;
})();
