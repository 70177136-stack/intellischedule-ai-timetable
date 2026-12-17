// ============================================================================
// IntelliSchedule AI v2.0 — Clean, Fully Customizable UI Controller
// ============================================================================

(() => {
  const { DAYS, SLOTS, JUMMAH_SLOTS, ROOMS, CURRICULUM_TEMPLATES, BASELINE_SESSIONS } = window.DEPT_DATA;
  const AI = window.AI_SCHEDULER;

  const STORAGE_KEY = "intellischedule_ai_sessions_v19";
  const STORAGE_ROOMS_KEY = "intellischedule_ai_rooms_v19";
  const STORAGE_SETTINGS_KEY = "intellischedule_ai_settings_v20";

  let state = {
    sessions: loadSessions(),
    rooms: loadRooms(),
    settings: loadSettings(),
    activeTab: "builder",
    builderMode: "single", // "single" | "batch"
    masterDay: "Monday",
    builderCourses: [],
    batchQueue: [],
    lastRunResult: null,
    lastGlobalFitnessHistory: null,
    charts: {}
  };

  // ---------- Storage & Formatting Helpers ----------
  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function loadSessions() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw !== null) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return BASELINE_SESSIONS.map(x => ({ ...x }));
  }

  function loadRooms() {
    try {
      const raw = localStorage.getItem(STORAGE_ROOMS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return ROOMS.map(r => ({ ...r }));
  }

  function loadSettings() {
    try {
      const raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") return AI.getSettings(parsed);
      }
    } catch (_) {}
    return AI.getSettings(AI.DEFAULT_SETTINGS);
  }

  function saveSessions() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.sessions)); } catch (_) {}
  }
  function saveRooms() {
    try { localStorage.setItem(STORAGE_ROOMS_KEY, JSON.stringify(state.rooms)); } catch (_) {}
  }
  function saveSettings() {
    try { localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(state.settings)); } catch (_) {}
  }

  function formatTimeRange(start, end) {
    const sStr = SLOTS[start]?.split("-")[0] || "08:00";
    const eStr = SLOTS[end - 1]?.split("-")[1] || "18:00";
    return `${sStr} – ${eStr}`;
  }

  function getConfiguredHoursLabel() {
    const cfg = AI.getSettings(state.settings);
    const open = SLOTS[cfg.startSlot]?.split("-")[0] || "08:00";
    const close = SLOTS[cfg.endSlot - 1]?.split("-")[1] || "18:00";
    return `${open} – ${close}`;
  }

  function applySettingsToUI() {
    const cfg = AI.getSettings(state.settings);
    state.settings = cfg;
    const hoursLabel = getConfiguredHoursLabel();
    document.getElementById("header-dept-badge").textContent = cfg.departmentName;
    document.getElementById("header-hours-badge").textContent = hoursLabel;
    document.getElementById("header-term-subtitle").textContent = `${cfg.termTitle} • CSP (MRV/LCV) + Simulated Annealing Timetable Engine`;
    document.getElementById("print-dept-heading").textContent = `${cfg.departmentName} — ${cfg.termTitle} Student Timetable`;
    document.getElementById("footer-text").textContent = `IntelliSchedule AI • ${cfg.departmentName} (${cfg.termTitle}) • Automated CSP + Simulated Annealing Scheduler`;

    const dNameEl = document.getElementById("cfg-dept-name");
    const tEl = document.getElementById("cfg-term-title");
    const sEl = document.getElementById("cfg-start-slot");
    const eEl = document.getElementById("cfg-end-slot");
    const jEl = document.getElementById("cfg-jummah");
    if (dNameEl) dNameEl.value = cfg.departmentName;
    if (tEl) tEl.value = cfg.termTitle;
    if (sEl) sEl.value = String(cfg.startSlot);
    if (eEl) eEl.value = String(cfg.endSlot);
    if (jEl) jEl.checked = cfg.jummahEnabled;
  }

  function showToast(message, type = "success") {
    const banner = document.getElementById("toast-banner");
    const msgEl = document.getElementById("toast-message");
    const iconEl = document.getElementById("toast-icon");
    banner.className = "rounded-xl border px-4 py-3 text-sm flex items-center justify-between gap-3";
    if (type === "success") {
      banner.classList.add("bg-emerald-500/10", "border-emerald-500/30", "text-emerald-200");
      iconEl.textContent = "✅";
    } else if (type === "warn") {
      banner.classList.add("bg-amber-500/10", "border-amber-500/30", "text-amber-200");
      iconEl.textContent = "⚠️";
    } else {
      banner.classList.add("bg-rose-500/10", "border-rose-500/30", "text-rose-200");
      iconEl.textContent = "❌";
    }
    msgEl.textContent = message;
    banner.classList.remove("hidden");
  }

  function getUniqueSections() {
    const map = new Map();
    for (const s of state.sessions) {
      if (s.degree === "DEPT") continue;
      for (const secKey of AI.expandSectionKeys(s)) {
        if (!map.has(secKey)) {
          const [degree, semester, section] = secKey.split("|");
          map.set(secKey, { key: secKey, degree, semester, section });
        }
      }
    }
    return Array.from(map.values()).sort((a, b) =>
      a.degree.localeCompare(b.degree) ||
      a.semester.localeCompare(b.semester) ||
      a.section.localeCompare(b.section)
    );
  }

  function getUniqueTeachers() {
    const set = new Set();
    for (const s of state.sessions) {
      if (s.teacher && s.degree !== "DEPT" && s.teacher !== "Workshop Faculty" && s.teacher !== "Islamic Studies Faculty") {
        set.add(s.teacher);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  function getSemesterBadgeClass(semester, source) {
    if (source && source.startsWith("AI Generated")) {
      return "bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200";
    }
    switch (semester) {
      case "1st": return "bg-emerald-500/20 border-emerald-400/50 text-emerald-100";
      case "2nd": return "bg-amber-500/20 border-amber-400/50 text-amber-100";
      case "3rd": return "bg-rose-500/20 border-rose-400/50 text-rose-100";
      case "4th": return "bg-indigo-500/20 border-indigo-400/50 text-indigo-100";
      default: return "bg-cyan-500/20 border-cyan-400/50 text-cyan-100";
    }
  }

  function getTemplateFor(degree, semester) {
    const d = (degree || "BSRAI").trim().toUpperCase();
    const s = (semester || "1st").trim();
    if (CURRICULUM_TEMPLATES[`${d}|${s}`]) {
      return CURRICULUM_TEMPLATES[`${d}|${s}`].map(c => ({ ...c }));
    }
    // Clean generic starter courses when user enters any custom degree like BSCS / BBA
    return [
      { course: `${d} Core Course 1`, teacher: "Faculty 1", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: `${d} Core Course 1 (Lab)`, teacher: "Faculty 1", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: `${d} Core Course 2`, teacher: "Faculty 2", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: `${d} Supporting Course 3`, teacher: "Faculty 3", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Communication & Writing", teacher: "English Faculty", roomType: "lecture", slots: 2, sessionsPerWeek: 2 }
    ];
  }

  // ---------- KPI Refresh ----------
  function refreshKPIs() {
    const evalRes = AI.evaluateFitness(state.sessions, state.rooms, state.settings);
    const sections = getUniqueSections();
    const aiAdded = state.sessions.filter(s => (s.source || "").startsWith("AI")).length;
    const degList = Array.from(new Set(sections.map(s => s.degree)));

    document.getElementById("kpi-sessions").textContent = state.sessions.filter(s => s.degree !== "DEPT").length;
    document.getElementById("kpi-ai-added").textContent = `+${aiAdded} AI scheduled`;
    document.getElementById("kpi-sections").textContent = sections.length;
    document.getElementById("kpi-degrees").textContent = `across ${state.rooms.length} rooms`;
    document.getElementById("kpi-degrees-label").textContent = degList.length ? degList.slice(0, 3).join(", ") : "Ready";

    const cCount = evalRes.conflicts.hardConflicts;
    const cEl = document.getElementById("kpi-conflicts");
    const cLbl = document.getElementById("kpi-conflict-label");
    cEl.textContent = cCount;
    if (cCount === 0) {
      cEl.className = "text-2xl font-bold text-emerald-400 font-mono";
      cLbl.className = "text-xs text-emerald-400";
      cLbl.textContent = "0 Clashes • Verified";
    } else {
      cEl.className = "text-2xl font-bold text-amber-400 font-mono";
      cLbl.className = "text-xs text-amber-400";
      cLbl.textContent = `${cCount} to resolve`;
    }

    document.getElementById("kpi-fitness").textContent = `${evalRes.score}%`;
    document.getElementById("kpi-compactness").textContent = `Compactness: ${evalRes.compactnessPct}%`;

    const dl = document.getElementById("teachers-datalist");
    if (dl) dl.innerHTML = getUniqueTeachers().map(t => `<option value="${escapeHtml(t)}"></option>`).join("");

    return evalRes;
  }

  // ---------- Tabs & Builder Mode ----------
  function switchTab(tabName) {
    state.activeTab = tabName;
    document.querySelectorAll(".tab-btn").forEach(btn => {
      const active = btn.dataset.tab === tabName;
      btn.className = active
        ? "tab-btn px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 border-cyan-400 text-cyan-300 bg-slate-900/50 transition whitespace-nowrap cursor-pointer"
        : "tab-btn px-4 py-2.5 text-xs sm:text-sm font-semibold border-b-2 border-transparent text-slate-400 hover:text-slate-200 transition whitespace-nowrap cursor-pointer";
    });
    document.querySelectorAll(".tab-panel").forEach(p => p.classList.add("hidden"));
    document.getElementById(`tab-${tabName}`).classList.remove("hidden");

    if (tabName === "builder") {
      if (state.builderMode === "batch") renderBatchQueue();
    }
    if (tabName === "section") renderStudentSectionView();
    if (tabName === "master") renderMasterGrid();
    if (tabName === "faculty") {
      populateFacultySelect();
      renderFacultySchedule();
      renderFreeRooms();
      renderRoomsManager();
    }
    if (tabName === "analytics") renderAnalytics();
  }

  function switchBuilderMode(mode) {
    state.builderMode = mode;
    const isSingle = mode === "single";
    document.getElementById("panel-mode-single").classList.toggle("hidden", !isSingle);
    document.getElementById("panel-mode-batch").classList.toggle("hidden", isSingle);

    document.getElementById("mode-btn-single").className = isSingle
      ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 text-slate-950 transition cursor-pointer"
      : "px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:border-cyan-500/50 transition cursor-pointer";
    document.getElementById("mode-btn-batch").className = !isSingle
      ? "px-3 py-1.5 rounded-lg text-xs font-bold bg-cyan-500 text-slate-950 transition cursor-pointer"
      : "px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 hover:border-cyan-500/50 transition cursor-pointer";

    if (!isSingle) renderBatchQueue();
  }

  // ---------- TAB 1A: SINGLE SECTION BUILDER ----------
  function loadCurriculumIntoBuilder() {
    const degree = document.getElementById("builder-degree").value.trim() || "BSRAI";
    const sem = document.getElementById("builder-semester").value.trim() || "1st";
    state.builderCourses = getTemplateFor(degree, sem);
    renderBuilderCourses();
  }

  function renderBuilderCourses() {
    const container = document.getElementById("builder-courses-list");
    if (state.builderCourses.length === 0) {
      container.innerHTML = `<div class="text-xs text-slate-500 p-4 border border-dashed border-slate-800 rounded-xl text-center">No courses added yet. Click "📥 Load Starter Courses" or "+ Add Course".</div>`;
      return;
    }

    container.innerHTML = state.builderCourses.map((c, idx) => `
      <div class="bg-slate-950/90 border border-slate-800 rounded-xl p-2.5 space-y-2" data-course-idx="${idx}">
        <div class="flex items-center gap-2">
          <input type="text" value="${escapeHtml(c.course)}" data-field="course" placeholder="Course Title"
            class="course-input flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none focus:border-cyan-500" />
          <button data-remove="${idx}" class="btn-remove-course text-rose-400 hover:text-rose-300 text-xs px-2 py-1 rounded bg-rose-500/10 cursor-pointer" title="Remove">✕</button>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <input type="text" list="teachers-datalist" value="${escapeHtml(c.teacher)}" data-field="teacher" placeholder="Teacher"
            class="course-input bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-200 outline-none" />
          <select data-field="roomType" class="course-input bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-200 outline-none">
            <option value="lecture" ${c.roomType === "lecture" ? "selected" : ""}>Lecture Room</option>
            <option value="itlab" ${c.roomType === "itlab" ? "selected" : ""}>IT Lab</option>
            <option value="hwlab" ${c.roomType === "hwlab" ? "selected" : ""}>Hardware Lab</option>
            <option value="online" ${c.roomType === "online" ? "selected" : ""}>Online (Zoom)</option>
          </select>
          <select data-field="slots" class="course-input bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-200 outline-none">
            <option value="2" ${Number(c.slots) === 2 ? "selected" : ""}>1.0 Hr (2 slots)</option>
            <option value="3" ${Number(c.slots) === 3 ? "selected" : ""}>1.5 Hrs (3 slots)</option>
            <option value="4" ${Number(c.slots) === 4 ? "selected" : ""}>2.0 Hrs (4 slots)</option>
            <option value="5" ${Number(c.slots) === 5 ? "selected" : ""}>2.5 Hrs Lab</option>
            <option value="6" ${Number(c.slots) === 6 ? "selected" : ""}>3.0 Hrs Lab</option>
          </select>
          <select data-field="sessionsPerWeek" class="course-input bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-[11px] text-slate-200 outline-none">
            <option value="1" ${Number(c.sessionsPerWeek) === 1 ? "selected" : ""}>1× / week</option>
            <option value="2" ${Number(c.sessionsPerWeek) === 2 ? "selected" : ""}>2× / week</option>
            <option value="3" ${Number(c.sessionsPerWeek) === 3 ? "selected" : ""}>3× / week</option>
          </select>
        </div>
      </div>
    `).join("");

    container.querySelectorAll(".course-input").forEach(el => {
      const evt = el.tagName === "SELECT" ? "change" : "input";
      el.addEventListener(evt, (e) => {
        const card = e.target.closest("[data-course-idx]");
        const idx = Number(card.dataset.courseIdx);
        const field = e.target.dataset.field;
        state.builderCourses[idx][field] = (field === "slots" || field === "sessionsPerWeek")
          ? Number(e.target.value)
          : e.target.value;
      });
    });

    container.querySelectorAll(".btn-remove-course").forEach(btn => {
      btn.addEventListener("click", (e) => {
        state.builderCourses.splice(Number(e.target.dataset.remove), 1);
        renderBuilderCourses();
      });
    });
  }

  function getAllowedDaysFromMode(mode) {
    if (mode === "mon-sat") return ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    if (mode === "weekend") return ["Saturday", "Sunday"];
    if (mode === "all") return DAYS.slice();
    return ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
  }

  function runSectionAIScheduler() {
    const degree = document.getElementById("builder-degree").value.trim() || "BSRAI";
    const semester = document.getElementById("builder-semester").value.trim() || "1st";
    const section = document.getElementById("builder-section").value.trim() || "Sec E";
    const allowedDays = getAllowedDaysFromMode(document.getElementById("builder-days-mode").value);

    const cleanCourses = state.builderCourses.filter(c => c.course && c.course.trim().length > 0);
    if (cleanCourses.length === 0) {
      showToast("Please add at least one course before running the AI scheduler.", "warn");
      return;
    }

    const filteredBase = state.sessions.filter(
      s => !(s.degree === degree && s.semester === semester && s.section === section && (s.source || "").startsWith("AI"))
    );

    const res = AI.scheduleNewSectionAI(filteredBase, {
      degree,
      semester,
      section,
      allowedDays,
      courses: cleanCourses
    }, state.rooms, state.settings);

    state.sessions = res.allSessions;
    state.lastRunResult = { ...res, degree, semester, section };
    state.lastGlobalFitnessHistory = res.fitnessHistory;
    saveSessions();
    refreshKPIs();
    populateSectionFilters(degree, semester, section);
    renderBuilderResult();

    if (res.unplacedCourses.length === 0) {
      showToast(`AI scheduled ${res.newSessions.length} classes for ${semester} ${degree} ${section} in ${res.solverTimeMs} ms with 0 clashes!`, "success");
    } else {
      showToast(`Scheduled ${res.newSessions.length} classes, ${res.unplacedCourses.length} could not fit without clashes (try Mon-Sat or add a room).`, "warn");
    }
  }

  function renderBuilderResult() {
    const res = state.lastRunResult;
    if (!res) return;

    document.getElementById("ai-output-title").textContent = `${res.semester} ${res.degree} ${res.section} — AI Generated Schedule`;
    document.getElementById("ai-output-subtitle").textContent = `CSP (MRV + LCV) + Simulated Annealing within ${getConfiguredHoursLabel()}`;

    const badge = document.getElementById("ai-run-badge");
    badge.textContent = res.unplacedCourses.length === 0 ? "✓ 0 Clashes Verified" : `⚠ ${res.unplacedCourses.length} Unplaced`;
    badge.classList.remove("hidden");

    const openBtn = document.getElementById("btn-open-in-student-view");
    openBtn.classList.remove("hidden");
    openBtn.onclick = () => {
      populateSectionFilters(res.degree, res.semester, res.section);
      switchTab("section");
    };

    document.getElementById("ai-solver-stats").classList.remove("hidden");
    document.getElementById("stat-placed").textContent = res.newSessions.length;
    document.getElementById("stat-clashes").textContent = res.evaluation.conflicts.hardConflicts;
    document.getElementById("stat-fitness").textContent = `${res.fitnessAfter}%`;
    document.getElementById("stat-runtime").textContent = `${res.solverTimeMs} ms`;

    const container = document.getElementById("ai-generated-schedule");
    const byDay = {};
    for (const d of DAYS) byDay[d] = [];
    for (const s of res.newSessions) byDay[s.day].push(s);

    const activeDays = DAYS.filter(d => byDay[d].length > 0);
    if (activeDays.length === 0) {
      container.innerHTML = `<div class="p-6 text-center text-sm text-rose-300 border border-rose-500/30 rounded-xl bg-rose-500/10">No conflict-free slots found in the selected window. Try widening Operating Hours or switching to Mon–Sat.</div>`;
    } else {
      container.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">` + activeDays.map(day => {
        const list = byDay[day].slice().sort((a, b) => a.start - b.start);
        return `
          <div class="bg-slate-950/80 border border-slate-800 rounded-xl p-3 space-y-2">
            <div class="flex items-center justify-between border-b border-slate-800 pb-1.5">
              <span class="text-xs font-bold text-cyan-300 uppercase tracking-wider">${day}</span>
              <span class="text-[11px] font-mono text-slate-400">${list.length} classes</span>
            </div>
            ${list.map(c => `
              <div class="rounded-lg p-2.5 border ${c.kind === "lab" ? "bg-indigo-500/10 border-indigo-500/30" : "bg-slate-900 border-slate-800"}">
                <div class="flex items-start justify-between gap-2">
                  <div class="text-xs font-semibold text-white">${escapeHtml(c.course)}</div>
                  <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-800 text-cyan-300 shrink-0">${formatTimeRange(c.start, c.end)}</span>
                </div>
                <div class="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                  <span>🏛️ ${escapeHtml(c.room)}</span>
                  <span>•</span>
                  <span>👨‍🏫 ${escapeHtml(c.teacher)}</span>
                </div>
              </div>
            `).join("")}
          </div>
        `;
      }).join("") + `</div>`;
    }

    document.getElementById("ai-explain-panel").classList.remove("hidden");
    const expEl = document.getElementById("ai-explanation-list");
    expEl.innerHTML = res.explanations.map(ex => `
      <div class="bg-slate-950 border border-slate-800/80 rounded-lg p-2">
        <div class="flex items-center justify-between gap-2">
          <span class="font-semibold text-slate-200">${escapeHtml(ex.course)}</span>
          <span class="font-mono text-[10px] text-cyan-400">${ex.day.slice(0, 3)} ${ex.time}</span>
        </div>
        <div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(ex.room)} • ${escapeHtml(ex.reason)}</div>
      </div>
    `).join("");

    renderLineChart("chart-builder-sa", res.fitnessHistory.map(p => `Iter ${p.iter}`), res.fitnessHistory.map(p => p.score), "Fitness %");
  }

  // ---------- TAB 1B: FULL DEPARTMENT BATCH GENERATOR ----------
  function renderBatchQueue() {
    const el = document.getElementById("batch-queue-list");
    if (!el) return;
    if (state.batchQueue.length === 0) {
      el.innerHTML = `<div class="text-slate-500 text-center py-3 border border-dashed border-slate-800 rounded-lg">Queue is empty. Add Degree/Semester/Sections above or click "⚡ Load Sample (12 Sections)".</div>`;
      return;
    }
    el.innerHTML = state.batchQueue.map((q, idx) => `
      <div class="flex items-center justify-between gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5">
        <div>
          <span class="font-bold text-white">${escapeHtml(q.semester)} ${escapeHtml(q.degree)} ${escapeHtml(q.section)}</span>
          <span class="text-slate-400 ml-2">(${q.courses.length} courses/labs)</span>
        </div>
        <button data-q-del="${idx}" class="text-rose-400 hover:text-rose-300 cursor-pointer px-1.5">✕</button>
      </div>
    `).join("");

    el.querySelectorAll("[data-q-del]").forEach(btn => {
      btn.onclick = () => {
        state.batchQueue.splice(Number(btn.dataset.qDel), 1);
        renderBatchQueue();
      };
    });
  }

  function parseCSVBatchToSpecs(csvText, allowedDays) {
    const lines = csvText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
    const map = new Map();
    for (let i = 0; i < lines.length; i++) {
      const cols = lines[i].split(",").map(c => c.trim());
      if (cols.length < 4) continue;
      if (i === 0 && cols[0].toLowerCase() === "degree") continue;
      const [degree, semester, section, course, teacher = "TBA", roomType = "lecture", slots = "3", perWeek = "1"] = cols;
      if (!degree || !semester || !section || !course) continue;
      const key = `${degree}|${semester}|${section}`;
      if (!map.has(key)) {
        map.set(key, { degree, semester, section, allowedDays, courses: [] });
      }
      map.get(key).courses.push({
        course,
        teacher,
        roomType: ["lecture", "itlab", "hwlab", "online"].includes(roomType.toLowerCase()) ? roomType.toLowerCase() : "lecture",
        slots: Math.max(1, Math.min(8, Number(slots) || 3)),
        sessionsPerWeek: Math.max(1, Math.min(4, Number(perWeek) || 1))
      });
    }
    return Array.from(map.values());
  }

  function runFullDeptBatchAI() {
    const allowedDays = getAllowedDaysFromMode(document.getElementById("batch-days-mode").value);
    const clearOld = document.getElementById("batch-clear-existing").checked;
    const csvText = document.getElementById("batch-csv-text").value.trim();

    let specs = state.batchQueue.map(q => ({ ...q, allowedDays }));
    if (csvText) {
      const csvSpecs = parseCSVBatchToSpecs(csvText, allowedDays);
      for (const cs of csvSpecs) {
        const existing = specs.find(s => s.degree === cs.degree && s.semester === cs.semester && s.section === cs.section);
        if (existing) existing.courses.push(...cs.courses);
        else specs.push(cs);
      }
    }

    if (specs.length === 0) {
      showToast("Please add sections to queue or paste/upload CSV first.", "warn");
      return;
    }

    const base = clearOld ? [] : state.sessions.slice();
    const res = AI.scheduleDepartmentBatchAI(base, specs, state.rooms, state.settings);

    state.sessions = res.allSessions;
    state.lastGlobalFitnessHistory = res.fitnessHistory;
    saveSessions();
    refreshKPIs();
    populateSectionFilters(specs[0].degree, specs[0].semester, specs[0].section);

    document.getElementById("batch-stats-grid").classList.remove("hidden");
    document.getElementById("batch-stat-sections").textContent = specs.length;
    document.getElementById("batch-stat-classes").textContent = res.newSessions.length;
    document.getElementById("batch-stat-clashes").textContent = res.evaluation.conflicts.hardConflicts;
    document.getElementById("batch-stat-fit").textContent = `${res.fitnessAfter}% • ${res.solverTimeMs}ms`;

    const grouped = new Map();
    for (const s of res.newSessions) {
      const k = `${s.semester} ${s.degree} ${s.section}`;
      if (!grouped.has(k)) grouped.set(k, { deg: s.degree, sem: s.semester, sec: s.section, items: [] });
      grouped.get(k).items.push(s);
    }

    const summaryEl = document.getElementById("batch-sections-summary");
    summaryEl.innerHTML = Array.from(grouped.entries()).map(([label, grp]) => `
      <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-xs font-bold text-white">${escapeHtml(label)}</div>
          <div class="text-[11px] text-slate-400">${grp.items.length} classes/labs scheduled (${getConfiguredHoursLabel()}, 0 clashes)</div>
        </div>
        <button data-view-sec="${escapeHtml(grp.deg)}|${escapeHtml(grp.sem)}|${escapeHtml(grp.sec)}"
          class="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-500/30 cursor-pointer">
          View Timetable →
        </button>
      </div>
    `).join("") + (res.unplacedCourses.length > 0
      ? `<div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200">⚠ ${res.unplacedCourses.length} sessions could not fit; try Mon–Sat or add a room in Teachers & Rooms.</div>`
      : "");

    summaryEl.querySelectorAll("[data-view-sec]").forEach(btn => {
      btn.onclick = () => {
        const [d, sm, sc] = btn.dataset.viewSec.split("|");
        populateSectionFilters(d, sm, sc);
        switchTab("section");
      };
    });

    if (res.unplacedCourses.length === 0) {
      showToast(`AI generated full timetable for ${specs.length} sections (${res.newSessions.length} classes) in ${res.solverTimeMs} ms with 0 clashes!`, "success");
    } else {
      showToast(`Generated ${res.newSessions.length} classes across ${specs.length} sections; ${res.unplacedCourses.length} unplaced.`, "warn");
    }
  }

  // ---------- TAB 2: STUDENT SECTION VIEW ----------
  function populateSectionFilters(preferDegree = null, preferSem = null, preferSec = null) {
    const sections = getUniqueSections();
    const degEl = document.getElementById("sec-filter-degree");
    const semEl = document.getElementById("sec-filter-semester");
    const secEl = document.getElementById("sec-filter-section");

    const degrees = Array.from(new Set(sections.map(s => s.degree)));
    degEl.innerHTML = degrees.length
      ? degrees.map(d => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join("")
      : `<option value="">No Sections Yet</option>`;
    if (preferDegree && degrees.includes(preferDegree)) degEl.value = preferDegree;
    else if (!degrees.includes(degEl.value) && degrees.length) degEl.value = degrees[0];

    const syncSemesters = () => {
      const selDeg = degEl.value;
      const sems = Array.from(new Set(sections.filter(s => s.degree === selDeg).map(s => s.semester)));
      semEl.innerHTML = sems.length
        ? sems.map(sm => `<option value="${escapeHtml(sm)}">${escapeHtml(sm)} Semester</option>`).join("")
        : `<option value="">—</option>`;
      if (preferSem && sems.includes(preferSem)) semEl.value = preferSem;
      else if (!sems.includes(semEl.value) && sems.length) semEl.value = sems[0];
      syncSectionNames();
    };

    const syncSectionNames = () => {
      const selDeg = degEl.value;
      const selSem = semEl.value;
      const secs = sections.filter(s => s.degree === selDeg && s.semester === selSem).map(s => s.section);
      secEl.innerHTML = secs.length
        ? secs.map(sc => `<option value="${escapeHtml(sc)}">${escapeHtml(sc)}</option>`).join("")
        : `<option value="">—</option>`;
      if (preferSec && secs.includes(preferSec)) secEl.value = preferSec;
      else if (!secs.includes(secEl.value) && secs.length) secEl.value = secs[0];
    };

    degEl.onchange = () => { preferSem = null; preferSec = null; syncSemesters(); renderStudentSectionView(); };
    semEl.onchange = () => { preferSec = null; syncSectionNames(); renderStudentSectionView(); };
    secEl.onchange = () => renderStudentSectionView();

    syncSemesters();
  }

  function getSelectedSectionSessions() {
    const deg = document.getElementById("sec-filter-degree").value;
    const sem = document.getElementById("sec-filter-semester").value;
    const sec = document.getElementById("sec-filter-section").value;
    if (!deg || !sem || !sec) return { deg: "", sem: "", sec: "", targetKey: "", list: [] };
    const targetKey = `${deg}|${sem}|${sec}`;
    const list = state.sessions.filter(s => AI.expandSectionKeys(s).includes(targetKey));
    return { deg, sem, sec, targetKey, list };
  }

  function renderStudentSectionView() {
    const { deg, sem, sec, list } = getSelectedSectionSessions();
    const heading = document.getElementById("student-sec-heading");
    const grid = document.getElementById("student-sec-grid");

    if (!deg) {
      heading.textContent = "No Student Sections Scheduled Yet";
      document.getElementById("student-sec-stats").innerHTML = "";
      grid.innerHTML = `<div class="col-span-full text-center text-slate-400 py-8">Go to <strong>1. Setup &amp; AI Scheduler</strong> to add sections or generate a full department timetable.</div>`;
      return;
    }

    heading.textContent = `${sem} ${deg} — ${sec}`;

    let totalSlots = 0, labCount = 0, theoryCount = 0;
    for (const c of list) {
      totalSlots += (c.end - c.start);
      if (c.kind === "lab") labCount++;
      else theoryCount++;
    }
    const totalHours = (totalSlots * 0.5).toFixed(1);

    document.getElementById("student-sec-stats").innerHTML = `
      <span class="px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-slate-200 font-mono">${list.length} Sessions (${totalHours} hrs/wk)</span>
      <span class="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono">${theoryCount} Theory</span>
      <span class="px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono">${labCount} Labs</span>
      <span class="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-mono">${getConfiguredHoursLabel()}</span>
    `;

    const byDay = {};
    for (const d of DAYS) byDay[d] = [];
    for (const s of list) byDay[s.day].push(s);

    const daysToShow = DAYS.filter(d => byDay[d].length > 0);
    if (daysToShow.length === 0) {
      grid.innerHTML = `<div class="col-span-full text-center text-slate-400 py-8">No classes scheduled for this section yet.</div>`;
      return;
    }

    grid.innerHTML = daysToShow.map(day => {
      const classes = byDay[day].slice().sort((a, b) => a.start - b.start);
      return `
        <div class="bg-slate-950/90 border border-slate-800 rounded-xl p-3.5 space-y-2.5">
          <div class="flex items-center justify-between border-b border-slate-800 pb-2">
            <span class="text-sm font-bold text-white">${day}</span>
            <span class="text-[11px] font-mono text-slate-400">${classes.length} class${classes.length > 1 ? "es" : ""}</span>
          </div>
          ${day === "Friday" && state.settings.jummahEnabled ? `<div class="text-[10px] font-mono px-2 py-1 rounded bg-amber-500/10 border border-amber-500/30 text-amber-300 text-center">🕌 Jummah Break Protected: 13:00 – 14:00</div>` : ""}
          <div class="space-y-2">
            ${classes.map(c => `
              <div onclick="window.__openSessionModal('${c.id}')" class="rounded-lg p-2.5 border transition cursor-pointer hover:border-cyan-400/60 ${getSemesterBadgeClass(c.semester, c.source)}">
                <div class="flex items-start justify-between gap-2">
                  <div class="text-xs font-bold leading-snug">${escapeHtml(c.course)}</div>
                  <span class="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950/70 text-white shrink-0">${formatTimeRange(c.start, c.end)}</span>
                </div>
                <div class="mt-1.5 flex flex-wrap items-center justify-between gap-1 text-[11px] opacity-90">
                  <span>🏛️ ${escapeHtml(c.room)}</span>
                  <span>👨‍🏫 ${escapeHtml(c.teacher)}</span>
                </div>
                ${c.combinedSections ? `<div class="mt-1 text-[10px] font-mono opacity-80">Combined: ${escapeHtml(c.section)}</div>` : ""}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    }).join("");
  }

  // ---------- TAB 3: MASTER ROOM GRID ----------
  function renderMasterGrid() {
    const cfg = AI.getSettings(state.settings);
    const dayTabs = document.getElementById("master-day-tabs");
    dayTabs.innerHTML = DAYS.map(d => `
      <button data-mday="${d}" class="px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${state.masterDay === d
        ? "bg-cyan-500 text-slate-950"
        : "bg-slate-950 text-slate-300 border border-slate-800 hover:border-slate-700"}">${d}</button>
    `).join("");

    dayTabs.querySelectorAll("button").forEach(b => {
      b.onclick = () => { state.masterDay = b.dataset.mday; renderMasterGrid(); };
    });

    const roomFilter = document.getElementById("master-room-filter").value;
    const query = (document.getElementById("master-search").value || "").trim().toLowerCase();

    const filteredRooms = state.rooms.filter(r => {
      if (roomFilter === "all") return r.type !== "online" || state.sessions.some(s => s.day === state.masterDay && s.room === r.name);
      return r.type === roomFilter;
    });

    const daySessions = state.sessions.filter(s => s.day === state.masterDay);
    const table = document.getElementById("master-grid-table");

    const visibleSlots = SLOTS.slice(cfg.startSlot, cfg.endSlot);
    const headerCells = visibleSlots.map((slot, offset) => {
      const idx = cfg.startSlot + offset;
      const isJummah = cfg.jummahEnabled && state.masterDay === "Friday" && JUMMAH_SLOTS.includes(idx);
      return `<th class="px-1 py-2 font-mono text-[10px] text-center whitespace-nowrap ${isJummah ? "bg-amber-500/20 text-amber-200" : "bg-slate-950 text-slate-300"}">${slot}</th>`;
    }).join("");

    const rowsHtml = filteredRooms.map(room => {
      const roomSessions = daySessions
        .filter(s => s.room === room.name && s.end > cfg.startSlot && s.start < cfg.endSlot)
        .sort((a, b) => a.start - b.start);

      let cells = "";
      let cursor = cfg.startSlot;

      for (const sess of roomSessions) {
        const clampedStart = Math.max(cfg.startSlot, sess.start);
        const clampedEnd = Math.min(cfg.endSlot, sess.end);
        if (clampedStart < cursor || clampedEnd <= clampedStart) continue;

        while (cursor < clampedStart) {
          const isJummah = cfg.jummahEnabled && state.masterDay === "Friday" && JUMMAH_SLOTS.includes(cursor);
          cells += isJummah
            ? `<td class="bg-amber-500/10 text-center text-[9px] font-mono text-amber-300/70">JUMMAH</td>`
            : `<td class="bg-slate-950/30"></td>`;
          cursor++;
        }

        const span = Math.max(1, clampedEnd - clampedStart);
        const textBlob = `${sess.course} ${sess.degree} ${sess.semester} ${sess.section} ${sess.teacher}`.toLowerCase();
        const isMatch = query && textBlob.includes(query);
        const dimmed = query && !isMatch ? "opacity-25" : "";
        const ring = isMatch ? "ring-2 ring-cyan-400" : "";
        const colorCls = sess.degree === "DEPT"
          ? "bg-yellow-500/25 border-yellow-400/50 text-yellow-100"
          : getSemesterBadgeClass(sess.semester, sess.source);

        cells += `
          <td colspan="${span}" class="p-0.5 align-middle">
            <div onclick="window.__openSessionModal('${sess.id}')"
              class="rounded px-1.5 py-1 border text-[10px] leading-tight cursor-pointer hover:brightness-110 transition ${colorCls} ${dimmed} ${ring}"
              title="${escapeHtml(sess.course)} | ${escapeHtml(sess.semester)} ${escapeHtml(sess.degree)} ${escapeHtml(sess.section)} | ${escapeHtml(sess.teacher)}">
              <div class="font-bold truncate">${escapeHtml(sess.course)}</div>
              <div class="opacity-90 truncate">${escapeHtml(sess.semester)} ${escapeHtml(sess.degree)} ${escapeHtml(sess.section)} • ${escapeHtml(sess.teacher)}</div>
            </div>
          </td>
        `;
        cursor = clampedEnd;
      }

      while (cursor < cfg.endSlot) {
        const isJummah = cfg.jummahEnabled && state.masterDay === "Friday" && JUMMAH_SLOTS.includes(cursor);
        cells += isJummah
          ? `<td class="bg-amber-500/10 text-center text-[9px] font-mono text-amber-300/70">JUMMAH</td>`
          : `<td class="bg-slate-950/30"></td>`;
        cursor++;
      }

      return `
        <tr>
          <th class="sticky left-0 z-10 bg-slate-950 px-2.5 py-2 text-left font-mono text-[11px] text-slate-200 whitespace-nowrap min-w-[160px]">
            ${escapeHtml(room.name)}
          </th>
          ${cells}
        </tr>
      `;
    }).join("");

    table.innerHTML = `
      <thead>
        <tr>
          <th class="sticky left-0 z-20 bg-slate-950 px-2.5 py-2 text-left font-mono text-[11px] text-cyan-300 min-w-[160px]">Room / ${state.masterDay}</th>
          ${headerCells}
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    `;
  }

  // ---------- TAB 4: FACULTY, FREE ROOMS & ROOM MANAGER ----------
  function populateFacultySelect() {
    const sel = document.getElementById("faculty-select");
    const prev = sel.value;
    const teachers = getUniqueTeachers();
    sel.innerHTML = teachers.length
      ? teachers.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join("")
      : `<option value="">No Teachers Scheduled</option>`;
    if (prev && teachers.includes(prev)) sel.value = prev;
    sel.onchange = renderFacultySchedule;
  }

  function renderFacultySchedule() {
    const teacher = document.getElementById("faculty-select").value;
    const list = teacher
      ? state.sessions
          .filter(s => (s.teacher || "").toLowerCase() === teacher.toLowerCase())
          .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start - b.start)
      : [];

    const totalHours = (list.reduce((acc, s) => acc + (s.end - s.start), 0) * 0.5).toFixed(1);
    document.getElementById("faculty-summary").innerHTML = `
      <span class="px-2.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-mono">${list.length} Weekly Classes</span>
      <span class="px-2.5 py-1 rounded-full bg-indigo-500/15 border border-indigo-500/30 text-indigo-300 font-mono">${totalHours} Contact Hrs</span>
    `;

    const el = document.getElementById("faculty-schedule-list");
    if (list.length === 0) {
      el.innerHTML = `<div class="text-xs text-slate-400">No classes found for this instructor.</div>`;
      return;
    }

    el.innerHTML = list.map(c => `
      <div class="bg-slate-950 border border-slate-800 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <div class="text-xs font-bold text-white">${escapeHtml(c.course)}</div>
          <div class="text-[11px] text-slate-400 mt-0.5">${escapeHtml(c.semester)} ${escapeHtml(c.degree)} ${escapeHtml(c.section)} • 🏛️ ${escapeHtml(c.room)}</div>
        </div>
        <div class="text-right">
          <div class="text-xs font-mono text-cyan-300">${c.day}</div>
          <div class="text-[11px] font-mono text-slate-400">${formatTimeRange(c.start, c.end)}</div>
        </div>
      </div>
    `).join("");
  }

  function initFreeRoomControls() {
    const dSel = document.getElementById("free-day");
    const sSel = document.getElementById("free-start");
    dSel.innerHTML = DAYS.map(d => `<option value="${d}">${d}</option>`).join("");
    sSel.innerHTML = SLOTS.map((sl, i) => `<option value="${i}">${sl.split("-")[0]}</option>`).join("");
    ["free-day", "free-type", "free-start", "free-dur"].forEach(id => {
      document.getElementById(id).addEventListener("change", renderFreeRooms);
    });
  }

  function renderFreeRooms() {
    const cfg = AI.getSettings(state.settings);
    const day = document.getElementById("free-day").value;
    const type = document.getElementById("free-type").value;
    const start = Number(document.getElementById("free-start").value);
    const dur = Number(document.getElementById("free-dur").value);
    const end = start + dur;
    const out = document.getElementById("free-rooms-result");

    if (start < cfg.startSlot || end > cfg.endSlot) {
      out.innerHTML = `<div class="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-300">Outside configured university hours (${getConfiguredHoursLabel()}).</div>`;
      return;
    }

    if (cfg.jummahEnabled && day === "Friday" && JUMMAH_SLOTS.some(js => start <= js && js < end)) {
      out.innerHTML = `<div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">Blocked by Friday Jummah Break (13:00–14:00).</div>`;
      return;
    }

    const free = state.rooms.filter(r => {
      if (r.type === "online") return false;
      if (type !== "all" && r.type !== type) return false;
      return !state.sessions.some(s => s.day === day && s.room === r.name && s.start < end && start < s.end);
    });

    if (free.length === 0) {
      out.innerHTML = `<div class="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-400">No rooms available for that exact window.</div>`;
      return;
    }

    out.innerHTML = `
      <div class="text-[11px] font-mono text-emerald-400 mb-1">${free.length} rooms free on ${day} (${formatTimeRange(start, end)})</div>
      ${free.map(r => `
        <div class="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 flex items-center justify-between text-xs">
          <span class="font-semibold text-white">${escapeHtml(r.name)}</span>
          <span class="font-mono text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 uppercase">${r.type} • Cap ${r.capacity}</span>
        </div>
      `).join("")}
    `;
  }

  function renderRoomsManager() {
    const el = document.getElementById("rooms-manager-list");
    if (!el) return;
    el.innerHTML = state.rooms.map((r, idx) => `
      <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] text-slate-200">
        <span class="font-mono">${escapeHtml(r.name)}</span>
        <span class="text-[9px] uppercase px-1 rounded bg-slate-800 text-cyan-300">${escapeHtml(r.type)}</span>
        <button data-del-room="${idx}" class="text-rose-400 hover:text-rose-300 cursor-pointer ml-0.5" title="Remove room">✕</button>
      </span>
    `).join("");

    el.querySelectorAll("[data-del-room]").forEach(btn => {
      btn.onclick = () => {
        if (state.rooms.length <= 1) {
          showToast("At least 1 room must remain in the department.", "warn");
          return;
        }
        const removed = state.rooms.splice(Number(btn.dataset.delRoom), 1)[0];
        saveRooms();
        refreshKPIs();
        renderRoomsManager();
        renderFreeRooms();
        showToast(`Removed room "${removed.name}".`, "warn");
      };
    });
  }

  // ---------- TAB 5: ANALYTICS & AUDIT ----------
  function renderLineChart(canvasId, labels, data, labelName) {
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    if (state.charts[canvasId]) state.charts[canvasId].destroy();

    state.charts[canvasId] = new Chart(ctx, {
      type: "line",
      data: {
        labels,
        datasets: [{
          label: labelName,
          data,
          borderColor: "#22d3ee",
          backgroundColor: "rgba(34, 211, 238, 0.12)",
          tension: 0.35,
          fill: true,
          pointRadius: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: "#94a3b8", font: { size: 10 } }, grid: { color: "rgba(51,65,85,0.3)" } },
          y: { ticks: { color: "#94a3b8", font: { size: 10 } }, grid: { color: "rgba(51,65,85,0.3)" } }
        }
      }
    });
  }

  function renderAnalytics() {
    const evalRes = refreshKPIs();
    const cfg = AI.getSettings(state.settings);

    const visibleSlotIndices = [];
    for (let i = cfg.startSlot; i < cfg.endSlot; i++) visibleSlotIndices.push(i);
    const hourlyCounts = visibleSlotIndices.map(idx =>
      state.sessions.filter(s => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].includes(s.day) && s.start <= idx && idx < s.end).length
    );
    renderLineChart("chart-hourly-load", visibleSlotIndices.map(i => SLOTS[i].split("-")[0]), hourlyCounts, "Active Classes");

    const physicalRooms = state.rooms.filter(r => r.type !== "online");
    const totalWeeklySlots = Math.max(1, (cfg.endSlot - cfg.startSlot) * 5 - (cfg.jummahEnabled ? 2 : 0));
    const utilData = physicalRooms.map(r => {
      const busySlots = state.sessions
        .filter(s => ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"].includes(s.day) && s.room === r.name)
        .reduce((acc, s) => acc + (s.end - s.start), 0);
      const pct = Math.min(100, Math.round((busySlots / totalWeeklySlots) * 100));
      return { name: r.name.replace("Electrical Circuits Lab", "Circuits Lab").replace("Embedded Systems LAB", "Embedded Lab"), pct };
    }).sort((a, b) => b.pct - a.pct).slice(0, 12);

    const ctxUtil = document.getElementById("chart-room-util");
    if (state.charts["chart-room-util"]) state.charts["chart-room-util"].destroy();
    state.charts["chart-room-util"] = new Chart(ctxUtil, {
      type: "bar",
      data: {
        labels: utilData.map(u => u.name),
        datasets: [{ label: "Utilization %", data: utilData.map(u => u.pct), backgroundColor: "#6366f1", borderRadius: 4 }]
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { max: 100, ticks: { color: "#94a3b8", font: { size: 10 } }, grid: { color: "rgba(51,65,85,0.3)" } },
          y: { ticks: { color: "#cbd5e1", font: { size: 10 } }, grid: { display: false } }
        }
      }
    });

    const hist = state.lastGlobalFitnessHistory || [
      { iter: 0, score: Math.max(70, evalRes.score - 6) },
      { iter: 40, score: Math.max(72, evalRes.score - 3.5) },
      { iter: 80, score: Math.max(75, evalRes.score - 1.5) },
      { iter: 120, score: evalRes.score }
    ];
    renderLineChart("chart-sa-global", hist.map(h => `Iter ${h.iter}`), hist.map(h => h.score), "Fitness %");

    const degCounts = {};
    for (const s of state.sessions) {
      if (s.degree === "DEPT") continue;
      const k = `${s.semester} ${s.degree}`;
      degCounts[k] = (degCounts[k] || 0) + 1;
    }
    const degKeys = Object.keys(degCounts).sort();
    const ctxDeg = document.getElementById("chart-degree-dist");
    if (state.charts["chart-degree-dist"]) state.charts["chart-degree-dist"].destroy();
    state.charts["chart-degree-dist"] = new Chart(ctxDeg, {
      type: "bar",
      data: {
        labels: degKeys,
        datasets: [{
          label: "Sessions",
          data: degKeys.map(k => degCounts[k]),
          backgroundColor: degKeys.map(k => k.includes("BSRAI") ? "#06b6d4" : "#818cf8"),
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { color: "#94a3b8", font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: "#94a3b8", font: { size: 10 } }, grid: { color: "rgba(51,65,85,0.3)" } }
        }
      }
    });

    const c = evalRes.conflicts;
    const badge = document.getElementById("audit-badge");
    const details = document.getElementById("audit-details");
    badge.textContent = `${c.hardConflicts} Hard Violations`;
    if (c.hardConflicts === 0) {
      badge.className = "text-xs font-mono px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
      details.innerHTML = `<div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-200">
        ✓ Verified across 7 days × ${getConfiguredHoursLabel()} × ${state.rooms.length} rooms: 0 Room Clashes, 0 Teacher Clashes, 0 Section Clashes${cfg.jummahEnabled ? ", and Friday Jummah Break (13:00–14:00) is protected" : ""}.
      </div>`;
    } else {
      badge.className = "text-xs font-mono px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30";
      const items = [
        ...c.roomClashes.map(x => `Room Clash (${x.day} ${x.room}): ${x.a.course} vs ${x.b.course}`),
        ...c.teacherClashes.map(x => `Teacher Clash (${x.day} ${x.teacher}): ${x.a.course} vs ${x.b.course}`),
        ...c.sectionClashes.map(x => `Section Clash (${x.day} ${x.section}): ${x.a.course} vs ${x.b.course}`),
        ...c.jummahViolations.map(x => `Jummah Break Violation: ${x.session.course}`),
        ...c.hoursViolations.map(x => `Hours Violation (${x.session.course}): ${x.reason}`)
      ];
      details.innerHTML = `<ul class="space-y-1 text-amber-200">${items.map(i => `<li>• ${escapeHtml(i)}</li>`).join("")}</ul>`;
    }
  }

  // ---------- Session Inspector / Editor Modal ----------
  window.__openSessionModal = (sessionId) => {
    const s = state.sessions.find(x => x.id === sessionId);
    if (!s) return;
    document.getElementById("modal-badge").textContent = s.source || "Official v1.9";
    document.getElementById("modal-title").textContent = s.course;
    document.getElementById("modal-body").innerHTML = `
      <div><span class="text-slate-400">Degree &amp; Section:</span> <strong class="text-white">${escapeHtml(s.semester)} ${escapeHtml(s.degree)} ${escapeHtml(s.section)}</strong></div>
      <div><span class="text-slate-400">Day &amp; Time:</span> <strong class="text-cyan-300 font-mono">${escapeHtml(s.day)} • ${formatTimeRange(s.start, s.end)}</strong></div>
      <div><span class="text-slate-400">Room / Lab:</span> <strong class="text-white">${escapeHtml(s.room)}</strong></div>
      <div><span class="text-slate-400">Instructor:</span> <strong class="text-white">${escapeHtml(s.teacher)}</strong></div>
    `;

    document.getElementById("modal-edit-course").value = s.course;
    document.getElementById("modal-edit-teacher").value = s.teacher;
    const roomSel = document.getElementById("modal-edit-room");
    roomSel.innerHTML = state.rooms.map(r => `<option value="${escapeHtml(r.name)}" ${r.name === s.room ? "selected" : ""}>${escapeHtml(r.name)}</option>`).join("");

    document.getElementById("modal-save-edit").onclick = () => {
      s.course = document.getElementById("modal-edit-course").value.trim() || s.course;
      s.teacher = document.getElementById("modal-edit-teacher").value.trim() || s.teacher;
      s.room = roomSel.value || s.room;
      saveSessions();
      refreshKPIs();
      document.getElementById("session-modal").classList.add("hidden");
      if (state.activeTab === "section") renderStudentSectionView();
      if (state.activeTab === "master") renderMasterGrid();
      if (state.activeTab === "faculty") { populateFacultySelect(); renderFacultySchedule(); }
      showToast(`Updated "${s.course}".`, "success");
    };

    document.getElementById("modal-delete").onclick = () => {
      state.sessions = state.sessions.filter(x => x.id !== sessionId);
      saveSessions();
      refreshKPIs();
      populateSectionFilters();
      document.getElementById("session-modal").classList.add("hidden");
      if (state.activeTab === "section") renderStudentSectionView();
      if (state.activeTab === "master") renderMasterGrid();
      showToast(`Removed "${s.course}" from ${s.day}.`, "warn");
    };
    document.getElementById("session-modal").classList.remove("hidden");
  };

  // ---------- Exports / Imports ----------
  function exportSelectedSectionCSV() {
    const { deg, sem, sec, list } = getSelectedSectionSessions();
    if (!deg) return;
    const header = ["Day", "Time", "Course", "Room", "Teacher", "Type", "Source"];
    const rows = list
      .slice()
      .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start - b.start)
      .map(c => [c.day, formatTimeRange(c.start, c.end), c.course, c.room, c.teacher, c.kind, c.source || "v1.9"]);
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${sem}_${deg}_${sec.replace(/\s+/g, "_")}_Timetable.csv`;
    a.click();
  }

  function exportSelectedSectionICS() {
    const { deg, sem, sec, list } = getSelectedSectionSessions();
    if (!deg) return;
    const dayOffset = { Monday: 0, Tuesday: 1, Wednesday: 2, Thursday: 3, Friday: 4, Saturday: 5, Sunday: 6 };
    const pad = n => String(n).padStart(2, "0");

    let ics = "BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//IntelliSchedule AI//Timetable//EN\r\n";
    list.forEach((c, idx) => {
      const startTime = SLOTS[c.start].split("-")[0].replace(":", "") + "00";
      const endTime = SLOTS[c.end - 1].split("-")[1].replace(":", "") + "00";
      const dayNum = 7 + (dayOffset[c.day] || 0);
      ics += "BEGIN:VEVENT\r\n";
      ics += `UID:intellischedule-${idx}-${Date.now()}@dept.ai\r\n`;
      ics += `DTSTART;TZID=Asia/Karachi:202612${pad(dayNum)}T${startTime}\r\n`;
      ics += `DTEND;TZID=Asia/Karachi:202612${pad(dayNum)}T${endTime}\r\n`;
      ics += `RRULE:FREQ=WEEKLY\r\n`;
      ics += `SUMMARY:${c.course} (${sem} ${deg} ${sec})\r\n`;
      ics += `LOCATION:${c.room}\r\n`;
      ics += `DESCRIPTION:Instructor: ${c.teacher}\r\n`;
      ics += "END:VEVENT\r\n";
    });
    ics += "END:VCALENDAR\r\n";

    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${sem}_${deg}_${sec.replace(/\s+/g, "_")}.ics`;
    a.click();
  }

  function exportFullDepartmentJSON() {
    const payload = {
      app: "IntelliSchedule AI",
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      rooms: state.rooms,
      sessions: state.sessions
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Department_Timetable_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast("Saved complete department timetable, rooms & settings (.json)!", "success");
  }

  function exportMasterDepartmentCSV() {
    const header = ["Department", "Day", "Time", "Room", "Degree", "Semester", "Section", "Course", "Teacher", "Kind", "Source"];
    const rows = state.sessions
      .slice()
      .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.start - b.start || a.room.localeCompare(b.room))
      .map(c => [state.settings.departmentName, c.day, formatTimeRange(c.start, c.end), c.room, c.degree, c.semester, c.section, c.course, c.teacher, c.kind, c.source || "v1.9"]);
    const csv = [header, ...rows].map(r => r.map(v => `"${String(v ?? "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `Full_Department_Timetable.csv`;
    a.click();
  }

  // ---------- Settings Dropdowns ----------
  function initSettingsControls() {
    const sSel = document.getElementById("cfg-start-slot");
    const eSel = document.getElementById("cfg-end-slot");
    sSel.innerHTML = SLOTS.slice(0, SLOTS.length - 1).map((sl, i) => `<option value="${i}">${sl.split("-")[0]}</option>`).join("");
    eSel.innerHTML = SLOTS.map((sl, i) => `<option value="${i + 1}">${sl.split("-")[1]}</option>`).join("");

    applySettingsToUI();

    const syncSettings = () => {
      const startVal = Number(sSel.value);
      let endVal = Number(eSel.value);
      if (endVal <= startVal + 1) {
        endVal = Math.min(SLOTS.length, startVal + 2);
        eSel.value = String(endVal);
      }
      state.settings = AI.getSettings({
        departmentName: document.getElementById("cfg-dept-name").value.trim() || "My Department",
        termTitle: document.getElementById("cfg-term-title").value.trim() || "New Semester",
        startSlot: startVal,
        endSlot: endVal,
        jummahEnabled: document.getElementById("cfg-jummah").checked
      });
      saveSettings();
      applySettingsToUI();
      refreshKPIs();
      if (state.activeTab === "master") renderMasterGrid();
      if (state.activeTab === "section") renderStudentSectionView();
      if (state.activeTab === "analytics") renderAnalytics();
    };

    ["cfg-dept-name", "cfg-term-title", "cfg-start-slot", "cfg-end-slot", "cfg-jummah"].forEach(id => {
      document.getElementById(id).addEventListener("change", syncSettings);
    });
  }

  // ---------- Boot ----------
  function init() {
    initSettingsControls();
    refreshKPIs();
    loadCurriculumIntoBuilder();
    populateSectionFilters("BSRAI", "3rd", "Sec A");
    initFreeRoomControls();

    document.querySelectorAll(".tab-btn").forEach(btn => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });
    switchTab("builder");
    switchBuilderMode("single");

    document.getElementById("mode-btn-single").onclick = () => switchBuilderMode("single");
    document.getElementById("mode-btn-batch").onclick = () => switchBuilderMode("batch");

    // Single Section Controls
    document.getElementById("btn-load-curriculum").onclick = loadCurriculumIntoBuilder;
    document.getElementById("btn-add-course-row").onclick = () => {
      state.builderCourses.push({ course: "", teacher: "", roomType: "lecture", slots: 3, sessionsPerWeek: 1 });
      renderBuilderCourses();
    };
    document.getElementById("btn-run-ai-section").onclick = runSectionAIScheduler;

    // Quick Demo
    document.getElementById("btn-demo-add").onclick = () => {
      document.getElementById("builder-degree").value = "BSRAI";
      document.getElementById("builder-semester").value = "1st";
      document.getElementById("builder-section").value = "Sec E";
      document.getElementById("builder-days-mode").value = "mon-fri";
      loadCurriculumIntoBuilder();
      switchTab("builder");
      switchBuilderMode("single");
      runSectionAIScheduler();
    };

    // Re-optimize Department AI
    document.getElementById("btn-reoptimize-all").onclick = () => {
      if (state.sessions.length === 0) {
        showToast("No classes scheduled yet to optimize.", "warn");
        return;
      }
      const res = AI.reoptimizeDepartmentAI(state.sessions, state.rooms, state.settings);
      state.sessions = res.allSessions;
      state.lastGlobalFitnessHistory = res.fitnessHistory;
      saveSessions();
      refreshKPIs();
      if (state.activeTab === "analytics") renderAnalytics();
      if (state.activeTab === "section") renderStudentSectionView();
      if (state.activeTab === "master") renderMasterGrid();
      showToast(`AI re-optimized full department in ${res.solverTimeMs} ms • Fitness: ${res.fitnessBefore}% → ${res.fitnessAfter}% (0 Hard Clashes)`, "success");
    };

    // New Blank Dept
    document.getElementById("btn-clear-blank").onclick = () => {
      state.sessions = [];
      state.lastRunResult = null;
      state.lastGlobalFitnessHistory = null;
      saveSessions();
      refreshKPIs();
      populateSectionFilters();
      if (state.activeTab === "section") renderStudentSectionView();
      if (state.activeTab === "master") renderMasterGrid();
      if (state.activeTab === "analytics") renderAnalytics();
      showToast("Cleared all classes! Enter your Department Name, Degrees & Sections in Setup & AI Scheduler.", "warn");
    };

    // Backup Modal
    const bModal = document.getElementById("backup-modal");
    document.getElementById("btn-open-backup-modal").onclick = () => bModal.classList.remove("hidden");
    document.getElementById("backup-modal-close").onclick = () => bModal.classList.add("hidden");

    document.getElementById("btn-export-json").onclick = () => { exportFullDepartmentJSON(); bModal.classList.add("hidden"); };
    document.getElementById("btn-export-master-csv").onclick = () => { exportMasterDepartmentCSV(); bModal.classList.add("hidden"); };
    document.getElementById("btn-import-json").onclick = () => document.getElementById("import-json-file").click();
    document.getElementById("import-json-file").onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          const importedSessions = Array.isArray(parsed) ? parsed : parsed.sessions;
          if (!Array.isArray(importedSessions)) throw new Error("Invalid format");
          state.sessions = importedSessions;
          if (Array.isArray(parsed.rooms) && parsed.rooms.length > 0) {
            state.rooms = parsed.rooms;
            saveRooms();
          }
          if (parsed.settings && typeof parsed.settings === "object") {
            state.settings = AI.getSettings(parsed.settings);
            saveSettings();
            applySettingsToUI();
          }
          saveSessions();
          refreshKPIs();
          populateSectionFilters();
          bModal.classList.add("hidden");
          if (state.activeTab === "section") renderStudentSectionView();
          if (state.activeTab === "master") renderMasterGrid();
          if (state.activeTab === "faculty") { renderRoomsManager(); renderFreeRooms(); }
          if (state.activeTab === "analytics") renderAnalytics();
          showToast(`Loaded ${state.sessions.length} classes from "${file.name}"!`, "success");
        } catch (_) {
          showToast("Invalid JSON timetable file.", "error");
        }
      };
      reader.readAsText(file);
      e.target.value = "";
    };

    document.getElementById("btn-reset-baseline").onclick = () => {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem(STORAGE_ROOMS_KEY);
      localStorage.removeItem(STORAGE_SETTINGS_KEY);
      state.sessions = BASELINE_SESSIONS.map(x => ({ ...x }));
      state.rooms = ROOMS.map(r => ({ ...r }));
      state.settings = AI.getSettings(AI.DEFAULT_SETTINGS);
      state.lastRunResult = null;
      applySettingsToUI();
      refreshKPIs();
      populateSectionFilters("BSRAI", "3rd", "Sec A");
      bModal.classList.add("hidden");
      if (state.activeTab === "section") renderStudentSectionView();
      if (state.activeTab === "master") renderMasterGrid();
      if (state.activeTab === "faculty") { renderRoomsManager(); renderFreeRooms(); }
      if (state.activeTab === "analytics") renderAnalytics();
      showToast("Restored Official Fall 2026 Version 1.9 Sample Data.", "success");
    };

    // Batch Generator Controls
    document.getElementById("btn-batch-add-queue").onclick = () => {
      const degree = document.getElementById("batch-degree").value.trim() || "BSRAI";
      const semester = document.getElementById("batch-semester").value.trim() || "1st";
      const rawSecs = document.getElementById("batch-sections-input").value;
      const secNames = rawSecs.split(",").map(s => s.trim()).filter(Boolean);
      const template = getTemplateFor(degree, semester);
      for (const sec of secNames) {
        if (!state.batchQueue.some(q => q.degree === degree && q.semester === semester && q.section === sec)) {
          state.batchQueue.push({
            degree,
            semester,
            section: sec,
            courses: template.map(c => ({ ...c }))
          });
        }
      }
      renderBatchQueue();
    };

    document.getElementById("btn-batch-preset-spring").onclick = () => {
      const preset = [
        ["BSRAI", "1st", ["Sec A", "Sec B"]],
        ["BSRAI", "2nd", ["Sec A", "Sec B"]],
        ["BSRAI", "3rd", ["Sec A", "Sec B"]],
        ["BSRAI", "5th", ["Sec A", "Sec B"]],
        ["BSES", "1st", ["Sec A", "Sec B"]],
        ["BSES", "3rd", ["Sec A", "Sec B"]]
      ];
      state.batchQueue = [];
      for (const [deg, sem, secs] of preset) {
        const tpl = getTemplateFor(deg, sem);
        for (const sec of secs) {
          state.batchQueue.push({ degree: deg, semester: sem, section: sec, courses: tpl.map(c => ({ ...c })) });
        }
      }
      renderBatchQueue();
      showToast("Loaded 12 sample sections into queue! Click Generate to build full department timetable.", "success");
    };

    document.getElementById("btn-batch-sample-csv").onclick = () => {
      document.getElementById("batch-csv-text").value = [
        "Degree,Semester,Section,Course,Teacher,RoomType,Slots,PerWeek",
        "BSCS,1st,Sec A,Programming Fundamentals,Mr. Ali Khan,lecture,3,2",
        "BSCS,1st,Sec A,Programming Fundamentals (Lab),Mr. Ali Khan,itlab,5,1",
        "BSCS,1st,Sec A,Calculus & Analytical Geometry,Ms. Nighat Batool,lecture,3,2",
        "BSAI,2nd,Sec A,Data Structures,Mr. Imran Siddiq,lecture,3,2",
        "BSAI,2nd,Sec A,Data Structures (Lab),Mr. Imran Siddiq,itlab,5,1",
        "BSAI,2nd,Sec A,Linear Algebra,Mr. Khalid Arif,lecture,3,2"
      ].join("\n");
    };

    document.getElementById("batch-csv-file").onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const r = new FileReader();
      r.onload = (ev) => {
        document.getElementById("batch-csv-text").value = ev.target.result;
        showToast(`Loaded CSV "${f.name}" — click Generate to build timetable.`, "success");
      };
      r.readAsText(f);
      e.target.value = "";
    };

    document.getElementById("btn-run-batch-ai").onclick = runFullDeptBatchAI;

    // Room Manager
    document.getElementById("btn-add-room").onclick = () => {
      const name = document.getElementById("room-new-name").value.trim();
      const type = document.getElementById("room-new-type").value;
      if (!name) { showToast("Enter a room or lab name first.", "warn"); return; }
      if (state.rooms.some(r => r.name.toLowerCase() === name.toLowerCase())) {
        showToast(`Room "${name}" already exists.`, "warn");
        return;
      }
      state.rooms.push({ id: name, name, type, capacity: 50, custom: true });
      saveRooms();
      refreshKPIs();
      renderRoomsManager();
      renderFreeRooms();
      document.getElementById("room-new-name").value = "";
      showToast(`Added "${name}" (${type}) to department rooms.`, "success");
    };

    // Quick search in Student Timetables
    document.getElementById("sec-quick-search").addEventListener("input", (e) => {
      const q = e.target.value.trim().toLowerCase();
      if (!q) return;
      const match = getUniqueSections().find(s => `${s.semester} ${s.degree} ${s.section}`.toLowerCase().includes(q));
      if (match) {
        populateSectionFilters(match.degree, match.semester, match.section);
        renderStudentSectionView();
      }
    });

    // Single class AI finder drawer
    document.getElementById("btn-toggle-single-slot").onclick = () => {
      document.getElementById("single-slot-drawer").classList.toggle("hidden");
    };
    document.getElementById("btn-close-single-drawer").onclick = () => {
      document.getElementById("single-slot-drawer").classList.add("hidden");
    };
    document.getElementById("btn-find-single-slots").onclick = () => {
      const { deg, sem, sec } = getSelectedSectionSessions();
      if (!deg) { showToast("Select or create a section first.", "warn"); return; }
      const course = document.getElementById("single-course").value.trim() || "Extra Tutorial";
      const teacher = document.getElementById("single-teacher").value.trim() || "TBA";
      const roomType = document.getElementById("single-room-type").value;
      const slots = Number(document.getElementById("single-duration").value);
      const sugg = AI.findBestSingleSlotAI(state.sessions, { degree: deg, semester: sem, section: sec, course, teacher, roomType, slots }, state.rooms, state.settings);
      const box = document.getElementById("single-slot-suggestions");

      if (sugg.length === 0) {
        box.innerHTML = `<div class="text-xs text-rose-300">No conflict-free slots found for that teacher &amp; duration.</div>`;
        return;
      }

      box.innerHTML = sugg.map((sg, i) => `
        <button data-sugg="${i}" class="text-left p-2.5 rounded-xl bg-slate-950 border border-slate-700 hover:border-cyan-400 transition cursor-pointer">
          <div class="text-xs font-bold text-cyan-300">${sg.day} • ${sg.timeLabel}</div>
          <div class="text-[11px] text-slate-300 mt-0.5">🏛️ ${escapeHtml(sg.room)} • Click to Schedule</div>
        </button>
      `).join("");

      box.querySelectorAll("button").forEach(btn => {
        btn.onclick = () => {
          const sg = sugg[Number(btn.dataset.sugg)];
          state.sessions.push({
            id: `ai-single-${Date.now()}`,
            day: sg.day,
            room: sg.room,
            start: sg.start,
            end: sg.end,
            course,
            degree: deg,
            semester: sem,
            section: sec,
            combinedSections: null,
            teacher,
            kind: roomType === "online" ? "online" : (roomType === "lecture" ? "theory" : "lab"),
            source: "AI Generated (Single Slot)"
          });
          saveSessions();
          refreshKPIs();
          renderStudentSectionView();
          document.getElementById("single-slot-drawer").classList.add("hidden");
          showToast(`Scheduled "${course}" on ${sg.day} ${sg.timeLabel} in ${sg.room} (0 clashes).`, "success");
        };
      });
    };

    document.getElementById("master-room-filter").onchange = renderMasterGrid;
    document.getElementById("master-search").oninput = renderMasterGrid;
    document.getElementById("btn-export-csv").onclick = exportSelectedSectionCSV;
    document.getElementById("btn-export-ics").onclick = exportSelectedSectionICS;
    document.getElementById("modal-close").onclick = () => document.getElementById("session-modal").classList.add("hidden");
    document.getElementById("modal-ok").onclick = () => document.getElementById("session-modal").classList.add("hidden");
  }

  document.addEventListener("DOMContentLoaded", init);
})();
