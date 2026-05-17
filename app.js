const SCREENS = {
  onboarding: {
    label: "Onboarding",
    html: `
      <div class="phone-screen">
        <div class="phone-notch"></div>
        <div class="screen-body onboard-slide">
          <div class="onboard-illus">📚</div>
          <h3 class="app-header">Stay on top of school</h3>
          <p class="app-sub">Track assignments, deadlines, and reminders in one calm place.</p>
          <div class="onboard-dots"><span></span><span></span><span class="active"></span></div>
          <button class="btn-app" type="button">Get Started</button>
        </div>
      </div>`,
  },
  login: {
    label: "Login / Signup",
    html: `
      <div class="phone-screen">
        <div class="phone-notch"></div>
        <div class="screen-body">
          <h3 class="app-header">Welcome back</h3>
          <p class="app-sub">Sign in to sync your tasks</p>
          <label class="input-label">Email</label>
          <div class="input-field">you@school.edu</div>
          <label class="input-label">Password</label>
          <div class="input-field">••••••••</div>
          <p class="link-sm">Forgot Password?</p>
          <button class="btn-app" type="button">Sign In</button>
          <p class="app-sub" style="text-align:center;margin-top:8px">or continue with</p>
          <div class="social-row">
            <div class="social-btn">G</div>
            <div class="social-btn">f</div>
          </div>
        </div>
      </div>`,
  },
  dashboard: {
    label: "Dashboard",
    html: `
      <div class="phone-screen screen-relative">
        <div class="phone-notch"></div>
        <div class="screen-body">
          <h3 class="app-header">Hi, Alex 👋</h3>
          <p class="section-label">Today's tasks</p>
          <div class="task-card">
            <div class="priority priority-high"></div>
            <div>
              <h5>Physics lab report</h5>
              <div class="task-meta"><span class="icon-clock"></span> Due today, 5 PM</div>
            </div>
          </div>
          <div class="task-card">
            <div class="priority priority-medium"></div>
            <div>
              <h5>Read Ch. 4 — History</h5>
              <div class="task-meta"><span class="icon-flag"></span> Medium priority</div>
            </div>
          </div>
          <p class="section-label">Upcoming deadlines</p>
          <div class="task-card">
            <div class="priority priority-low"></div>
            <div>
              <h5>Math problem set</h5>
              <div class="task-meta"><span class="icon-clock"></span> Fri, May 22</div>
            </div>
          </div>
          <div class="fab">+</div>
        </div>
        <nav class="bottom-nav">
          <span class="active"><span class="nav-icon">🏠</span>Home</span>
          <span><span class="nav-icon">📋</span>Tasks</span>
          <span><span class="nav-icon">👤</span>Profile</span>
        </nav>
      </div>`,
  },
  "add-task": {
    label: "Add Task",
    html: `
      <div class="phone-screen">
        <div class="phone-notch"></div>
        <div class="screen-body">
          <h3 class="app-header">New task</h3>
          <label class="input-label">Title</label>
          <div class="input-field">Essay draft — English</div>
          <label class="input-label">Description</label>
          <div class="input-field" style="min-height:72px">Outline intro &amp; thesis…</div>
          <label class="input-label">Deadline</label>
          <div class="input-field">📅 May 20, 2026</div>
          <label class="input-label">Priority</label>
          <div class="priority-pills">
            <span>Low</span>
            <span class="selected">Medium</span>
            <span>High</span>
          </div>
          <button class="btn-app" type="button" style="margin-top:auto">Save</button>
        </div>
      </div>`,
  },
  profile: {
    label: "Profile / Settings",
    html: `
      <div class="phone-screen">
        <div class="phone-notch"></div>
        <div class="screen-body">
          <div class="profile-avatar">A</div>
          <label class="input-label">Username</label>
          <div class="input-field">alex_student</div>
          <div class="settings-row">
            <span>Dark mode</span>
            <div class="toggle"></div>
          </div>
          <div class="settings-row">
            <span>Notifications</span>
            <div class="toggle"></div>
          </div>
          <button class="btn-app btn-logout" type="button" style="margin-top:auto">Log out</button>
        </div>
        <nav class="bottom-nav">
          <span><span class="nav-icon">🏠</span>Home</span>
          <span><span class="nav-icon">📋</span>Tasks</span>
          <span class="active"><span class="nav-icon">👤</span>Profile</span>
        </nav>
      </div>`,
  },
};

function renderScreen(key) {
  return SCREENS[key].html;
}

function setScreen(key) {
  const preview = document.getElementById("preview-phone");
  if (preview) preview.innerHTML = renderScreen(key);

  document.querySelectorAll(".screen-tabs button").forEach((btn) => {
    btn.setAttribute("aria-selected", btn.dataset.tab === key ? "true" : "false");
  });
  document.querySelectorAll(".thumb-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === key);
  });
}

function init() {
  const heroPhone = document.querySelector(".hero-phone .phone-frame");
  if (heroPhone) heroPhone.innerHTML = renderScreen("dashboard");

  const preview = document.getElementById("preview-phone");
  if (preview) preview.innerHTML = renderScreen("dashboard");

  const thumbs = document.getElementById("screen-thumbs");
  if (thumbs) {
    Object.keys(SCREENS).forEach((key) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "thumb-btn" + (key === "dashboard" ? " active" : "");
      btn.dataset.tab = key;
      btn.title = SCREENS[key].label;
      btn.innerHTML = `<div class="phone-frame thumb-mini">${renderScreen(key)}</div>`;
      btn.addEventListener("click", () => setScreen(key));
      thumbs.appendChild(btn);
    });
  }

  const gallery = document.getElementById("screens-gallery");
  if (gallery) {
    Object.entries(SCREENS).forEach(([key, { label }]) => {
      const item = document.createElement("article");
      item.className = "gallery-item";
      item.innerHTML = `<div class="phone-frame">${renderScreen(key)}</div><h4>${label}</h4>`;
      gallery.appendChild(item);
    });
  }

  document.querySelectorAll(".screen-tabs button").forEach((btn) => {
    btn.addEventListener("click", () => setScreen(btn.dataset.tab));
  });

  const navToggle = document.querySelector(".nav-toggle");
  const navLinks = document.querySelector(".nav-links");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
}

init();
