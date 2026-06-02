// =================== DATA ===================
const MUSCLES = [
  "chest","front-delts","side-delts","rear-delts","biceps","forearms",
  "abs","obliques","quads","calves",
  "traps","lats","mid-back","lower-back","triceps","glutes","hamstrings"
];
const MUSCLE_LABEL = {
  "chest":"Chest","front-delts":"Front Delts","side-delts":"Side Delts","rear-delts":"Rear Delts",
  "biceps":"Biceps","forearms":"Forearms","abs":"Abs","obliques":"Obliques",
  "quads":"Quads","calves":"Calves","traps":"Traps","lats":"Lats",
  "mid-back":"Mid Back","lower-back":"Lower Back","triceps":"Triceps",
  "glutes":"Glutes","hamstrings":"Hamstrings"
};

const EXERCISES = [
  { id:"bench-press",    name:"Bench Press",     primary:"chest",      secondary:["front-delts","triceps"], instructions:"Lie on bench, grip bar shoulder-width plus, lower to mid-chest under control, press up." },
  { id:"incline-press",  name:"Incline DB Press",primary:"chest",      secondary:["front-delts","triceps"], instructions:"Set bench to 30°. Press dumbbells from chest height to lockout without flaring elbows." },
  { id:"push-up",        name:"Push Up",         primary:"chest",      secondary:["triceps","front-delts","abs"], instructions:"Plank position, lower chest to floor, drive back up keeping core tight." },
  { id:"ohp",            name:"Overhead Press",  primary:"front-delts",secondary:["side-delts","triceps","traps"], instructions:"Bar at collarbone, brace core, press overhead, lock out biceps by ears." },
  { id:"lat-raise",      name:"Lateral Raise",   primary:"side-delts", secondary:["traps"], instructions:"Slight bend in elbows, raise dumbbells to shoulder height, control the descent." },
  { id:"face-pull",      name:"Face Pull",       primary:"rear-delts", secondary:["traps","mid-back"], instructions:"Cable at head height, pull rope toward face with elbows high." },
  { id:"pull-up",        name:"Pull Up",         primary:"lats",       secondary:["biceps","mid-back","forearms"], instructions:"Dead hang, pull chest toward bar, lower with control." },
  { id:"row-bb",         name:"Barbell Row",     primary:"mid-back",   secondary:["lats","biceps","rear-delts"], instructions:"Hinge to ~45°, row bar to lower ribcage, squeeze shoulder blades." },
  { id:"deadlift",       name:"Deadlift",        primary:"lower-back", secondary:["hamstrings","glutes","traps","forearms"], instructions:"Bar over mid-foot, hinge and grip, drive floor away keeping bar close." },
  { id:"squat",          name:"Back Squat",      primary:"quads",      secondary:["glutes","hamstrings","lower-back","abs"], instructions:"Bar on traps, descend below parallel, drive through mid-foot." },
  { id:"rdl",            name:"Romanian Deadlift",primary:"hamstrings",secondary:["glutes","lower-back"], instructions:"Soft knees, hinge at hips, lower bar along legs, return when you feel stretch." },
  { id:"hip-thrust",     name:"Hip Thrust",      primary:"glutes",     secondary:["hamstrings"], instructions:"Upper back on bench, bar over hips, drive hips to lockout." },
  { id:"calf-raise",     name:"Calf Raise",      primary:"calves",     secondary:[], instructions:"Rise onto balls of feet, pause at top, slow descent for full stretch." },
  { id:"curl",           name:"Barbell Curl",    primary:"biceps",     secondary:["forearms"], instructions:"Elbows pinned to sides, curl bar without swinging." },
  { id:"hammer-curl",    name:"Hammer Curl",     primary:"biceps",     secondary:["forearms"], instructions:"Neutral grip, curl dumbbells alongside torso." },
  { id:"tricep-ext",     name:"Tricep Extension",primary:"triceps",    secondary:[], instructions:"Keep elbows fixed, extend forearms fully overhead or downward." },
  { id:"dips",           name:"Dips",            primary:"triceps",    secondary:["chest","front-delts"], instructions:"Lean slightly forward for chest, upright for triceps. Lower to ~90°." },
  { id:"plank",          name:"Plank",           primary:"abs",        secondary:["obliques","lower-back"], instructions:"Forearms down, glutes squeezed, neutral spine. Hold." },
  { id:"crunch",         name:"Crunch",          primary:"abs",        secondary:[], instructions:"Curl ribs toward hips, no neck pulling." },
  { id:"russian-twist",  name:"Russian Twist",   primary:"obliques",   secondary:["abs"], instructions:"Sit, lean back, rotate weight side-to-side." },
  { id:"shrug",          name:"Shrug",           primary:"traps",      secondary:[], instructions:"Lift shoulders straight up, no rolling." },
  { id:"reverse-fly",    name:"Reverse Fly",     primary:"rear-delts", secondary:["mid-back"], instructions:"Hinge, raise dumbbells out wide with slight elbow bend." },
];

const DEFAULT_ROUTINES = [
  { id:"push",  name:"Push Day",   exercises:["bench-press","ohp","lat-raise","tricep-ext","dips"] },
  { id:"pull",  name:"Pull Day",   exercises:["pull-up","row-bb","face-pull","curl","hammer-curl"] },
  { id:"legs",  name:"Leg Day",    exercises:["squat","rdl","hip-thrust","calf-raise"] },
  { id:"arms",  name:"Arm Day",    exercises:["curl","hammer-curl","tricep-ext","dips","forearms"] },
  { id:"full",  name:"Full Body",  exercises:["squat","bench-press","row-bb","ohp","plank"] },
];

const ACHIEVEMENTS = [
  { id:"first",     icon:"🎯", name:"First Rep",    desc:"Log your first workout",      check: s => s.workouts.length >= 1 },
  { id:"five",      icon:"🔥", name:"On Fire",      desc:"Complete 5 workouts",         check: s => s.workouts.length >= 5 },
  { id:"twenty",    icon:"💪", name:"Iron Will",    desc:"Complete 20 workouts",        check: s => s.workouts.length >= 20 },
  { id:"ten-k",     icon:"⚡", name:"10k Club",     desc:"Lift 10,000 lb total",        check: s => totalVolume(s) >= 10000 },
  { id:"hundred-k", icon:"👑", name:"100k Club",    desc:"Lift 100,000 lb total",       check: s => totalVolume(s) >= 100000 },
  { id:"streak3",   icon:"🌟", name:"3 Day Streak", desc:"3 consecutive days",          check: s => getStreak(s) >= 3 },
  { id:"streak7",   icon:"⭐", name:"Week Warrior", desc:"7 consecutive days",          check: s => getStreak(s) >= 7 },
  { id:"balance",   icon:"⚖️", name:"In Balance",   desc:"Body balance score ≥ 80",     check: s => balanceScore(s) >= 80 },
];

// =================== STATE ===================
const STORE_KEY = "forge.state.v1";
const defaultState = () => ({
  workouts: [],
  routines: DEFAULT_ROUTINES.map(r => ({ ...r })),
  currentLog: null,
});
let STATE = load();

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return { ...defaultState(), ...JSON.parse(raw) };
  } catch {}
  return defaultState();
}
function save() { localStorage.setItem(STORE_KEY, JSON.stringify(STATE)); }

// =================== ANALYTICS ===================
function exerciseById(id) { return EXERCISES.find(e => e.id === id); }
function muscleVolume(state) {
  const map = {};
  MUSCLES.forEach(m => map[m] = 0);
  for (const w of state.workouts) {
    for (const ex of w.exercises) {
      const def = exerciseById(ex.id);
      if (!def) continue;
      const vol = ex.sets.reduce((s, set) => s + (set.reps * set.weight), 0);
      map[def.primary] = (map[def.primary] || 0) + vol;
      def.secondary.forEach(m => { map[m] = (map[m] || 0) + vol * 0.5; });
    }
  }
  return map;
}
function muscleLevels(state) {
  const vol = muscleVolume(state);
  const levels = {};
  for (const m of MUSCLES) {
    const v = vol[m] || 0;
    if      (v >= 50000) levels[m] = 4;
    else if (v >= 20000) levels[m] = 3;
    else if (v >= 8000)  levels[m] = 2;
    else if (v >= 1500)  levels[m] = 1;
    else                 levels[m] = 0;
  }
  return levels;
}
function totalVolume(state) {
  return state.workouts.reduce((sum, w) =>
    sum + w.exercises.reduce((s, ex) =>
      s + ex.sets.reduce((ss, set) => ss + set.reps * set.weight, 0), 0), 0);
}
function totalXP(state) { return Math.floor(totalVolume(state) / 10); }
function balanceScore(state) {
  const vol = muscleVolume(state);
  const vals = MUSCLES.map(m => vol[m] || 0);
  const max = Math.max(...vals, 1);
  if (max < 1500) return 0;
  const norm = vals.map(v => v / max);
  const avg = norm.reduce((a,b)=>a+b,0) / norm.length;
  const variance = norm.reduce((s,v) => s + (v-avg)**2, 0) / norm.length;
  const sd = Math.sqrt(variance);
  return Math.max(0, Math.min(100, Math.round(100 * (1 - sd))));
}
function getStreak(state) {
  if (!state.workouts.length) return 0;
  const days = new Set(state.workouts.map(w => new Date(w.date).toDateString()));
  let streak = 0;
  const d = new Date();
  while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
  if (streak === 0) {
    d.setDate(d.getDate() - 1);
    while (days.has(d.toDateString())) { streak++; d.setDate(d.getDate() - 1); }
  }
  return streak;
}
function suggestedMuscles(state) {
  const levels = muscleLevels(state);
  const vol = muscleVolume(state);
  return [...MUSCLES].sort((a,b) => (levels[a]-levels[b]) || (vol[a]-vol[b])).slice(0,4);
}
function laggingMuscles(state) {
  const vol = muscleVolume(state);
  const avg = MUSCLES.reduce((s,m) => s + vol[m], 0) / MUSCLES.length;
  return MUSCLES.filter(m => vol[m] < avg * 0.5);
}
function weeklyStats(state) {
  const weekAgo = Date.now() - 7*24*3600*1000;
  const recent = state.workouts.filter(w => new Date(w.date).getTime() >= weekAgo);
  let vol = 0, sets = 0;
  for (const w of recent) for (const ex of w.exercises) {
    sets += ex.sets.length;
    vol += ex.sets.reduce((s,st) => s + st.reps * st.weight, 0);
  }
  return { count: recent.length, volume: vol, sets };
}
function personalRecords(state) {
  const prs = {};
  for (const w of state.workouts) for (const ex of w.exercises) {
    for (const set of ex.sets) {
      if (!prs[ex.id] || set.weight > prs[ex.id].weight) {
        prs[ex.id] = { weight: set.weight, reps: set.reps, date: w.date };
      }
    }
  }
  return prs;
}

// =================== ROUTER ===================
const routes = {
  dashboard: renderDashboard,
  bodymap:   renderBodyMap,
  workouts:  renderWorkouts,
  library:   renderLibrary,
  logger:    renderLogger,
  progress:  renderProgress,
};
function navigate(name) {
  if (!routes[name]) name = "dashboard";
  document.querySelectorAll("nav a").forEach(a => a.classList.toggle("active", a.dataset.route === name));
  const view = document.getElementById("view");
  view.innerHTML = "";
  const tpl = document.getElementById("tpl-" + name);
  view.appendChild(tpl.content.cloneNode(true));
  routes[name]();
  // ensure SVG ring gradient exists once
  ensureSvgDefs();
}
window.addEventListener("hashchange", () => navigate(location.hash.slice(1) || "dashboard"));

// =================== DASHBOARD ===================
function renderDashboard() {
  const v = document.getElementById("view");

  const sug = suggestedMuscles(STATE);
  const chips = v.querySelector("[data-suggested]");
  chips.innerHTML = sug.map(m => `<span class="chip"><span class="dot"></span>${MUSCLE_LABEL[m]}</span>`).join("");

  const score = balanceScore(STATE);
  v.querySelector("[data-balance]").textContent = score;
  const ring = v.querySelector("[data-balance-ring]");
  const C = 2 * Math.PI * 50;
  ring.style.strokeDashoffset = C - (score/100) * C;
  v.querySelector("[data-balance-note]").textContent =
    score >= 80 ? "Excellent symmetry." :
    score >= 50 ? "Coming along — keep balancing weak points." :
    score > 0   ? "Hit the lagging muscles to even out." :
                  "Log a few workouts to start scoring.";

  v.querySelector("[data-streak]").textContent = getStreak(STATE);

  const stats = weeklyStats(STATE);
  v.querySelector("[data-stat-workouts]").textContent = stats.count;
  v.querySelector("[data-stat-volume]").textContent = stats.volume.toLocaleString() + " lb";
  v.querySelector("[data-stat-sets]").textContent = stats.sets;

  const recent = v.querySelector("[data-recent]");
  const items = [...STATE.workouts].slice(-5).reverse();
  if (!items.length) {
    recent.innerHTML = `<li><span class="muted">No workouts yet — hit Start Workout.</span></li>`;
  } else {
    recent.innerHTML = items.map(w => {
      const vol = w.exercises.reduce((s,ex)=>s+ex.sets.reduce((ss,st)=>ss+st.reps*st.weight,0),0);
      return `<li><span>${w.name}</span><small>${new Date(w.date).toLocaleDateString()} · ${vol.toLocaleString()} lb · +${Math.floor(vol/10)} XP</small></li>`;
    }).join("");
  }
}

// =================== BODY MAP ===================
function renderBodyMap() {
  const v = document.getElementById("view");
  const container = v.querySelector("#bodySvg");
  let side = "front";

  const draw = () => {
    container.innerHTML = side === "front" ? FRONT_SVG : BACK_SVG;
    const levels = muscleLevels(STATE);
    container.querySelectorAll(".muscle").forEach(el => {
      const m = el.dataset.muscle;
      const lvl = levels[m] || 0;
      el.style.fill = `var(--lvl-${lvl})`;
      el.addEventListener("click", () => selectMuscle(m, el));
    });
  };

  const selectMuscle = (m, el) => {
    container.querySelectorAll(".muscle").forEach(e => e.classList.remove("active"));
    el.classList.add("active");
    const vol = muscleVolume(STATE)[m] || 0;
    const lvl = muscleLevels(STATE)[m] || 0;
    const nextThresh = [1500, 8000, 20000, 50000, Infinity][lvl];
    const pct = Math.min(100, (vol / (nextThresh === Infinity ? vol || 1 : nextThresh)) * 100);
    const lagging = laggingMuscles(STATE).includes(m);
    v.querySelector("[data-md-name]").textContent = MUSCLE_LABEL[m];
    v.querySelector("[data-md-body]").innerHTML = `
      <p class="muted small">Level ${lvl} / 4 ${lagging ? '· <span style="color:var(--bad)">Lagging</span>' : ''}</p>
      <div class="level-bar"><div style="width:${pct}%"></div></div>
      <div class="stat-row"><span>Total Volume</span><b>${Math.round(vol).toLocaleString()} lb</b></div>
      <div class="stat-row"><span>Status</span><b>${["Untrained","Beginner","Developed","Strong","Elite"][lvl]}</b></div>
    `;
  };

  v.querySelectorAll(".body-toggle button").forEach(b => {
    b.addEventListener("click", () => {
      v.querySelectorAll(".body-toggle button").forEach(x => x.classList.remove("active"));
      b.classList.add("active");
      side = b.dataset.side;
      draw();
    });
  });
  draw();

  const lag = laggingMuscles(STATE);
  v.querySelector("[data-lagging]").innerHTML = lag.length
    ? lag.map(m => `<span class="chip weak">${MUSCLE_LABEL[m]}</span>`).join("")
    : `<span class="muted small">No lagging muscles. Nice balance.</span>`;
}

// =================== WORKOUTS ===================
function renderWorkouts() {
  const grid = document.getElementById("routineGrid");
  grid.innerHTML = STATE.routines.map(r => {
    const exes = r.exercises.map(id => exerciseById(id)?.name).filter(Boolean);
    return `
      <div class="routine-card" data-id="${r.id}">
        <h3>${r.name}</h3>
        <div class="ex-count">${exes.length} exercises</div>
        <ul>${exes.slice(0,5).map(n=>`<li>${n}</li>`).join("")}${exes.length>5?`<li>+${exes.length-5} more</li>`:""}</ul>
        <div class="actions">
          <button class="btn primary" data-action="start">Start</button>
          <button class="btn" data-action="edit">Edit</button>
          <button class="btn danger" data-action="del">Delete</button>
        </div>
      </div>`;
  }).join("");

  grid.querySelectorAll(".routine-card").forEach(card => {
    const id = card.dataset.id;
    card.querySelector('[data-action="start"]').onclick = () => startRoutine(id);
    card.querySelector('[data-action="edit"]').onclick = () => editRoutine(id);
    card.querySelector('[data-action="del"]').onclick = () => {
      STATE.routines = STATE.routines.filter(r => r.id !== id); save(); renderWorkouts();
    };
  });

  document.getElementById("newRoutine").onclick = () => editRoutine(null);
}

function editRoutine(id) {
  const existing = id ? STATE.routines.find(r => r.id === id) : null;
  showModal(`
    <h3>${existing ? "Edit" : "New"} Routine</h3>
    <label>Name</label>
    <input id="rName" value="${existing?.name || ""}" placeholder="e.g. Upper Body"/>
    <label>Exercises</label>
    <div class="checkbox-list">
      ${EXERCISES.map(e => `
        <label><input type="checkbox" value="${e.id}" ${existing?.exercises.includes(e.id) ? "checked" : ""}/>${e.name} <small style="color:var(--muted)">· ${MUSCLE_LABEL[e.primary]}</small></label>
      `).join("")}
    </div>
    <div class="actions">
      <button class="btn" id="mCancel">Cancel</button>
      <button class="btn primary" id="mSave">Save</button>
    </div>
  `);
  document.getElementById("mCancel").onclick = hideModal;
  document.getElementById("mSave").onclick = () => {
    const name = document.getElementById("rName").value.trim() || "Untitled";
    const exes = [...document.querySelectorAll(".checkbox-list input:checked")].map(i => i.value);
    if (existing) { existing.name = name; existing.exercises = exes; }
    else STATE.routines.push({ id: "r"+Date.now(), name, exercises: exes });
    save(); hideModal(); renderWorkouts();
  };
}

function startRoutine(id) {
  const r = STATE.routines.find(x => x.id === id);
  if (!r) return;
  STATE.currentLog = {
    name: r.name, routineId: id,
    exercises: r.exercises.map(eid => ({ id: eid, sets: [{ reps: 0, weight: 0, done: false }] })),
  };
  save();
  location.hash = "#logger";
}

// =================== LIBRARY ===================
function renderLibrary() {
  const grid = document.getElementById("libGrid");
  const draw = (q = "") => {
    const items = EXERCISES.filter(e =>
      e.name.toLowerCase().includes(q.toLowerCase()) ||
      e.primary.includes(q.toLowerCase()) ||
      e.secondary.some(s => s.includes(q.toLowerCase()))
    );
    grid.innerHTML = items.map(e => `
      <div class="card ex-card">
        <h3>${e.name}</h3>
        <div class="demo-ph">▶ DEMO PLACEHOLDER</div>
        <div class="ex-meta">
          <span>Primary: <b>${MUSCLE_LABEL[e.primary]}</b></span>
          <span>Secondary: <b>${e.secondary.map(s => MUSCLE_LABEL[s]).join(", ") || "—"}</b></span>
        </div>
        <p class="ex-instructions">${e.instructions}</p>
      </div>
    `).join("");
  };
  draw();
  document.getElementById("libSearch").addEventListener("input", e => draw(e.target.value));
}

// =================== LOGGER ===================
function renderLogger() {
  if (!STATE.currentLog) {
    STATE.currentLog = { name: "Freestyle", routineId: null, exercises: [] };
  }
  const sel = document.getElementById("loggerRoutine");
  sel.innerHTML = `<option value="">— Freestyle —</option>` +
    STATE.routines.map(r => `<option value="${r.id}" ${STATE.currentLog.routineId===r.id?"selected":""}>${r.name}</option>`).join("");
  sel.onchange = () => {
    const r = STATE.routines.find(x => x.id === sel.value);
    STATE.currentLog = r
      ? { name: r.name, routineId: r.id, exercises: r.exercises.map(eid => ({ id: eid, sets: [{ reps:0, weight:0, done:false }] })) }
      : { name: "Freestyle", routineId: null, exercises: [] };
    save(); renderLogger();
  };

  const box = document.getElementById("loggerExercises");
  if (!STATE.currentLog.exercises.length) {
    box.innerHTML = `<div class="card"><p class="muted">No exercises in this session. Add one below or pick a routine.</p></div>`;
  } else {
    box.innerHTML = STATE.currentLog.exercises.map((ex, ei) => {
      const def = exerciseById(ex.id);
      return `
        <div class="log-ex">
          <header>
            <h4>${def?.name || ex.id} <small style="color:var(--muted); font-weight:400">· ${MUSCLE_LABEL[def?.primary] || ""}</small></h4>
            <button data-rm="${ei}" title="Remove">✕</button>
          </header>
          <table class="sets-table">
            <thead><tr><th>Set</th><th>Reps</th><th>Weight</th><th>✓</th></tr></thead>
            <tbody>
              ${ex.sets.map((s, si) => `
                <tr>
                  <td>${si+1}</td>
                  <td><input type="number" min="0" value="${s.reps||""}" data-field="reps" data-ei="${ei}" data-si="${si}" placeholder="0"/></td>
                  <td><input type="number" min="0" value="${s.weight||""}" data-field="weight" data-ei="${ei}" data-si="${si}" placeholder="0"/></td>
                  <td><input type="checkbox" class="set-done" ${s.done?"checked":""} data-field="done" data-ei="${ei}" data-si="${si}"/></td>
                </tr>`).join("")}
            </tbody>
          </table>
          <button class="add-set" data-add="${ei}">+ Add Set</button>
        </div>`;
    }).join("");

    box.querySelectorAll("input").forEach(inp => {
      inp.addEventListener("change", () => {
        const ei = +inp.dataset.ei, si = +inp.dataset.si, f = inp.dataset.field;
        const ex = STATE.currentLog.exercises[ei];
        if (f === "done") ex.sets[si].done = inp.checked;
        else ex.sets[si][f] = +inp.value || 0;
        save();
      });
    });
    box.querySelectorAll("[data-add]").forEach(b => b.onclick = () => {
      STATE.currentLog.exercises[+b.dataset.add].sets.push({ reps:0, weight:0, done:false });
      save(); renderLogger();
    });
    box.querySelectorAll("[data-rm]").forEach(b => b.onclick = () => {
      STATE.currentLog.exercises.splice(+b.dataset.rm, 1);
      save(); renderLogger();
    });
  }

  document.getElementById("addExerciseToLog").onclick = () => pickExerciseModal();
  document.getElementById("finishWorkout").onclick = finishWorkout;
}

function pickExerciseModal() {
  showModal(`
    <h3>Add Exercise</h3>
    <input class="search" id="exPick" placeholder="Search..." style="width:100%; margin-bottom:10px;"/>
    <div class="checkbox-list" id="exList">
      ${EXERCISES.map(e => `<label data-name="${e.name.toLowerCase()}"><input type="radio" name="ex" value="${e.id}"/>${e.name} <small style="color:var(--muted)">· ${MUSCLE_LABEL[e.primary]}</small></label>`).join("")}
    </div>
    <div class="actions">
      <button class="btn" id="mCancel">Cancel</button>
      <button class="btn primary" id="mAdd">Add</button>
    </div>
  `);
  document.getElementById("exPick").oninput = e => {
    const q = e.target.value.toLowerCase();
    document.querySelectorAll("#exList label").forEach(l => {
      l.style.display = l.dataset.name.includes(q) ? "" : "none";
    });
  };
  document.getElementById("mCancel").onclick = hideModal;
  document.getElementById("mAdd").onclick = () => {
    const v = document.querySelector('input[name="ex"]:checked')?.value;
    if (!v) return;
    STATE.currentLog.exercises.push({ id: v, sets: [{ reps:0, weight:0, done:false }] });
    save(); hideModal(); renderLogger();
  };
}

function finishWorkout() {
  const log = STATE.currentLog;
  if (!log || !log.exercises.length) { toast("Nothing to save"); return; }
  // keep only completed sets
  const cleaned = log.exercises
    .map(ex => ({ id: ex.id, sets: ex.sets.filter(s => s.done && s.reps > 0) }))
    .filter(ex => ex.sets.length);
  if (!cleaned.length) { toast("Check off some sets first"); return; }
  const workout = { id:"w"+Date.now(), name: log.name, date: new Date().toISOString(), exercises: cleaned };
  STATE.workouts.push(workout);
  const xp = Math.floor(workout.exercises.reduce((s,ex)=>s+ex.sets.reduce((ss,st)=>ss+st.reps*st.weight,0),0) / 10);
  STATE.currentLog = null;
  save();
  toast(`Workout saved · +${xp} XP`);
  location.hash = "#dashboard";
}

// =================== PROGRESS ===================
function renderProgress() {
  const v = document.getElementById("view");
  v.querySelector("[data-prog-volume]").textContent = totalVolume(STATE).toLocaleString() + " lb";
  v.querySelector("[data-prog-count]").textContent = STATE.workouts.length;
  v.querySelector("[data-prog-streak]").textContent = getStreak(STATE) + " d";
  v.querySelector("[data-prog-xp]").textContent = totalXP(STATE).toLocaleString();

  const levels = muscleLevels(STATE);
  const vol = muscleVolume(STATE);
  v.querySelector("[data-muscle-bars]").innerHTML = MUSCLES
    .sort((a,b) => (levels[b]-levels[a]) || (vol[b]-vol[a]))
    .map(m => `
      <div class="mb-row">
        <span>${MUSCLE_LABEL[m]}</span>
        <div class="bar"><div style="width:${Math.min(100, (vol[m]/50000)*100)}%"></div></div>
        <span class="lvl">L${levels[m]}</span>
      </div>`).join("");

  const prs = personalRecords(STATE);
  const prList = v.querySelector('[data-prs"]') || v.querySelector('[data-prs]');
  const prHtml = Object.entries(prs)
    .sort((a,b) => b[1].weight - a[1].weight).slice(0,8)
    .map(([id, pr]) => `<li><span>${exerciseById(id)?.name || id}</span><small>${pr.weight} lb × ${pr.reps}</small></li>`).join("");
  if (prList) prList.innerHTML = prHtml || `<li><span class="muted">No PRs yet.</span></li>`;

  v.querySelector("[data-achievements]").innerHTML = ACHIEVEMENTS.map(a => {
    const unlocked = a.check(STATE);
    return `<div class="ach ${unlocked?"unlocked":""}"><div class="icon">${a.icon}</div><div class="name">${a.name}</div><div class="desc">${a.desc}</div></div>`;
  }).join("");

  const hist = v.querySelector("[data-history]");
  const list = [...STATE.workouts].reverse();
  hist.innerHTML = list.length
    ? list.map(w => {
        const vv = w.exercises.reduce((s,ex)=>s+ex.sets.reduce((ss,st)=>ss+st.reps*st.weight,0),0);
        return `<li><span>${w.name}</span><small>${new Date(w.date).toLocaleString()} · ${vv.toLocaleString()} lb</small></li>`;
      }).join("")
    : `<li><span class="muted">No history yet.</span></li>`;
}

// =================== MODAL / TOAST ===================
function showModal(html) {
  const root = document.getElementById("modalRoot");
  root.innerHTML = `<div class="modal">${html}</div>`;
  root.classList.add("show");
}
function hideModal() {
  const root = document.getElementById("modalRoot");
  root.classList.remove("show");
  root.innerHTML = "";
}
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast"; t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2200);
}

// =================== SVG DEFS ===================
function ensureSvgDefs() {
  if (document.getElementById("ringGrad")) return;
  const svg = document.createElementNS("http://www.w3.org/2000/svg","svg");
  svg.setAttribute("width","0"); svg.setAttribute("height","0");
  svg.style.position = "absolute";
  svg.innerHTML = `
    <defs>
      <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#6aa6ff"/>
        <stop offset="100%" stop-color="#ffffff"/>
      </linearGradient>
    </defs>`;
  document.body.appendChild(svg);
}

// =================== BODY AVATAR SVG ===================
const FRONT_SVG = `
<svg viewBox="0 0 200 380" xmlns="http://www.w3.org/2000/svg">
  <!-- head -->
  <ellipse class="body-base" cx="100" cy="28" rx="20" ry="24"/>
  <!-- neck -->
  <rect class="body-base" x="92" y="48" width="16" height="12"/>
  <!-- torso outline -->
  <path class="body-base" d="M60,62 Q100,55 140,62 L148,160 Q100,170 52,160 Z"/>
  <!-- arms -->
  <path class="body-base" d="M60,62 L40,90 L34,160 L42,200 L50,200 L56,160 L62,110 Z"/>
  <path class="body-base" d="M140,62 L160,90 L166,160 L158,200 L150,200 L144,160 L138,110 Z"/>
  <!-- forearms -->
  <path class="body-base" d="M42,200 L36,260 L48,270 L54,210 Z"/>
  <path class="body-base" d="M158,200 L164,260 L152,270 L146,210 Z"/>
  <!-- pelvis -->
  <path class="body-base" d="M58,158 Q100,168 142,158 L138,195 Q100,205 62,195 Z"/>
  <!-- legs -->
  <path class="body-base" d="M64,195 L60,295 L78,295 L86,200 Z"/>
  <path class="body-base" d="M136,195 L140,295 L122,295 L114,200 Z"/>
  <!-- calves -->
  <path class="body-base" d="M62,295 L60,360 L80,360 L80,295 Z"/>
  <path class="body-base" d="M138,295 L140,360 L120,360 L120,295 Z"/>

  <!-- MUSCLES (front) -->
  <!-- chest -->
  <path class="muscle" data-muscle="chest" d="M66,72 Q100,65 134,72 L132,108 Q100,118 68,108 Z"/>
  <!-- front delts -->
  <ellipse class="muscle" data-muscle="front-delts" cx="58" cy="78" rx="12" ry="14"/>
  <ellipse class="muscle" data-muscle="front-delts" cx="142" cy="78" rx="12" ry="14"/>
  <!-- side delts -->
  <ellipse class="muscle" data-muscle="side-delts" cx="46" cy="92" rx="7" ry="14"/>
  <ellipse class="muscle" data-muscle="side-delts" cx="154" cy="92" rx="7" ry="14"/>
  <!-- biceps -->
  <ellipse class="muscle" data-muscle="biceps" cx="46" cy="128" rx="9" ry="22"/>
  <ellipse class="muscle" data-muscle="biceps" cx="154" cy="128" rx="9" ry="22"/>
  <!-- forearms -->
  <ellipse class="muscle" data-muscle="forearms" cx="44" cy="225" rx="8" ry="22"/>
  <ellipse class="muscle" data-muscle="forearms" cx="156" cy="225" rx="8" ry="22"/>
  <!-- abs -->
  <rect class="muscle" data-muscle="abs" x="86" y="115" width="28" height="48" rx="6"/>
  <!-- obliques -->
  <path class="muscle" data-muscle="obliques" d="M70,118 L84,118 L84,160 L72,158 Z"/>
  <path class="muscle" data-muscle="obliques" d="M130,118 L116,118 L116,160 L128,158 Z"/>
  <!-- quads -->
  <path class="muscle" data-muscle="quads" d="M68,200 L86,202 L82,288 L66,288 Z"/>
  <path class="muscle" data-muscle="quads" d="M132,200 L114,202 L118,288 L134,288 Z"/>
  <!-- calves (front view shins area) -->
  <ellipse class="muscle" data-muscle="calves" cx="71" cy="325" rx="9" ry="22"/>
  <ellipse class="muscle" data-muscle="calves" cx="129" cy="325" rx="9" ry="22"/>
</svg>`;

const BACK_SVG = `
<svg viewBox="0 0 200 380" xmlns="http://www.w3.org/2000/svg">
  <ellipse class="body-base" cx="100" cy="28" rx="20" ry="24"/>
  <rect class="body-base" x="92" y="48" width="16" height="12"/>
  <path class="body-base" d="M60,62 Q100,55 140,62 L148,160 Q100,170 52,160 Z"/>
  <path class="body-base" d="M60,62 L40,90 L34,160 L42,200 L50,200 L56,160 L62,110 Z"/>
  <path class="body-base" d="M140,62 L160,90 L166,160 L158,200 L150,200 L144,160 L138,110 Z"/>
  <path class="body-base" d="M42,200 L36,260 L48,270 L54,210 Z"/>
  <path class="body-base" d="M158,200 L164,260 L152,270 L146,210 Z"/>
  <path class="body-base" d="M58,158 Q100,168 142,158 L138,195 Q100,205 62,195 Z"/>
  <path class="body-base" d="M64,195 L60,295 L78,295 L86,200 Z"/>
  <path class="body-base" d="M136,195 L140,295 L122,295 L114,200 Z"/>
  <path class="body-base" d="M62,295 L60,360 L80,360 L80,295 Z"/>
  <path class="body-base" d="M138,295 L140,360 L120,360 L120,295 Z"/>

  <!-- traps -->
  <path class="muscle" data-muscle="traps" d="M82,60 Q100,54 118,60 L112,92 Q100,96 88,92 Z"/>
  <!-- rear delts -->
  <ellipse class="muscle" data-muscle="rear-delts" cx="58" cy="78" rx="12" ry="14"/>
  <ellipse class="muscle" data-muscle="rear-delts" cx="142" cy="78" rx="12" ry="14"/>
  <!-- lats -->
  <path class="muscle" data-muscle="lats" d="M66,92 L88,98 L86,150 L62,150 Z"/>
  <path class="muscle" data-muscle="lats" d="M134,92 L112,98 L114,150 L138,150 Z"/>
  <!-- mid back -->
  <path class="muscle" data-muscle="mid-back" d="M88,95 L112,95 L112,140 L88,140 Z"/>
  <!-- lower back -->
  <path class="muscle" data-muscle="lower-back" d="M82,143 L118,143 L116,165 L84,165 Z"/>
  <!-- triceps -->
  <ellipse class="muscle" data-muscle="triceps" cx="46" cy="128" rx="9" ry="22"/>
  <ellipse class="muscle" data-muscle="triceps" cx="154" cy="128" rx="9" ry="22"/>
  <!-- forearms back -->
  <ellipse class="muscle" data-muscle="forearms" cx="44" cy="225" rx="8" ry="22"/>
  <ellipse class="muscle" data-muscle="forearms" cx="156" cy="225" rx="8" ry="22"/>
  <!-- glutes -->
  <ellipse class="muscle" data-muscle="glutes" cx="82" cy="180" rx="16" ry="14"/>
  <ellipse class="muscle" data-muscle="glutes" cx="118" cy="180" rx="16" ry="14"/>
  <!-- hamstrings -->
  <path class="muscle" data-muscle="hamstrings" d="M68,205 L86,205 L82,288 L66,288 Z"/>
  <path class="muscle" data-muscle="hamstrings" d="M132,205 L114,205 L118,288 L134,288 Z"/>
  <!-- calves -->
  <ellipse class="muscle" data-muscle="calves" cx="71" cy="325" rx="9" ry="22"/>
  <ellipse class="muscle" data-muscle="calves" cx="129" cy="325" rx="9" ry="22"/>
</svg>`;

// =================== INIT ===================
document.getElementById("quickStart").addEventListener("click", () => {
  location.hash = "#logger";
});
ensureSvgDefs();
navigate(location.hash.slice(1) || "dashboard");
