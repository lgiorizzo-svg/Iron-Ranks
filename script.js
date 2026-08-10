/* ==========================================================================
   IRON RANKS — Personal Strength Tracker
   Data model, rank engine, state management, rendering, interactions.
   ========================================================================== */

/* --------------------------------------------------------------------- */
/* EXERCISE LIBRARY                                                       */
/* Thresholds are estimated-1RM (kg) for: Bronze, Silver, Gold, Platinum, */
/* Diamond, Champion, Grand Champion, Legend.                             */
/* --------------------------------------------------------------------- */

const TIERS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Champion', 'Grand Champion', 'Legend'];
const TIER_SLUGS = ['bronze', 'silver', 'gold', 'platinum', 'diamond', 'champion', 'grandchampion', 'legend'];

const MUSCLES = [
  { id: 'chest', name: 'Chest' },
  { id: 'back', name: 'Back' },
  { id: 'shoulders', name: 'Shoulders' },
  { id: 'biceps', name: 'Biceps' },
  { id: 'triceps', name: 'Triceps' },
  { id: 'quads', name: 'Quads' },
  { id: 'calves', name: 'Calves' },
];

const ANCHOR_BY_MUSCLE = {
  chest: 'bench-press',
  back: 'deadlift',
  shoulders: 'overhead-press',
  biceps: 'barbell-curl',
  triceps: 'close-grip-bench',
  quads: 'back-squat',
  calves: 'standing-calf-raise',
};

const BUILTIN_EXERCISES = [
  // Chest
  { id: 'bench-press', name: 'Barbell Bench Press', muscle: 'chest', thresholds: [45, 70, 100, 130, 170, 185, 200, 220] },
  { id: 'incline-bench-press', name: 'Incline Barbell Bench Press', muscle: 'chest', thresholds: [40, 60, 85, 110, 145, 160, 170, 185] },
  { id: 'dumbbell-bench-press', name: 'Dumbbell Bench Press', muscle: 'chest', note: 'both dumbbells combined', thresholds: [40, 65, 90, 115, 155, 165, 180, 200] },
  { id: 'incline-dumbbell-press', name: 'Incline Dumbbell Press', muscle: 'chest', note: 'combined', thresholds: [35, 55, 75, 100, 130, 140, 150, 165] },
  { id: 'machine-chest-press', name: 'Machine Chest Press', muscle: 'chest', thresholds: [45, 75, 105, 135, 180, 195, 210, 230] },
  { id: 'cable-fly', name: 'Cable Fly', muscle: 'chest', thresholds: [15, 25, 35, 45, 60, 65, 70, 75] },
  // Back
  { id: 'deadlift', name: 'Deadlift', muscle: 'back', thresholds: [80, 110, 150, 200, 250, 270, 295, 320] },
  { id: 'barbell-row', name: 'Barbell Row', muscle: 'back', thresholds: [50, 70, 100, 130, 160, 175, 190, 210] },
  { id: 'pendlay-row', name: 'Pendlay Row', muscle: 'back', thresholds: [50, 65, 90, 120, 150, 160, 175, 190] },
  { id: 't-bar-row', name: 'T-Bar Row', muscle: 'back', thresholds: [50, 70, 100, 130, 160, 175, 190, 210] },
  { id: 'lat-pulldown', name: 'Lat Pulldown', muscle: 'back', thresholds: [45, 60, 85, 110, 140, 150, 162, 175] },
  { id: 'seated-cable-row', name: 'Seated Cable Row', muscle: 'back', thresholds: [50, 65, 90, 120, 150, 160, 175, 190] },
  { id: 'weighted-pullup', name: 'Weighted Pull-Up', muscle: 'back', addedWeightOnly: true, thresholds: [0, 10, 25, 40, 60, 70, 80, 95] },
  // Shoulders
  { id: 'overhead-press', name: 'Standing Barbell Overhead Press', muscle: 'shoulders', thresholds: [25, 40, 55, 75, 95, 105, 115, 130] },
  { id: 'push-press', name: 'Push Press', muscle: 'shoulders', thresholds: [30, 50, 65, 90, 115, 125, 140, 155] },
  { id: 'seated-db-shoulder-press', name: 'Seated Dumbbell Shoulder Press', muscle: 'shoulders', note: 'combined', thresholds: [20, 30, 45, 60, 75, 85, 95, 105] },
  { id: 'arnold-press', name: 'Arnold Press', muscle: 'shoulders', note: 'combined', thresholds: [20, 30, 40, 55, 70, 80, 85, 100] },
  { id: 'lateral-raise', name: 'Lateral Raise', muscle: 'shoulders', note: 'per dumbbell', thresholds: [4, 6, 8, 11, 14, 16, 17, 20] },
  { id: 'face-pull', name: 'Face Pull', muscle: 'shoulders', thresholds: [5, 8, 11, 15, 19, 21, 23, 26] },
  // Biceps
  { id: 'barbell-curl', name: 'Barbell Curl', muscle: 'biceps', thresholds: [20, 30, 40, 55, 70, 78, 86, 96] },
  { id: 'ez-bar-curl', name: 'EZ-Bar Curl', muscle: 'biceps', thresholds: [20, 28, 38, 52, 66, 74, 82, 90] },
  { id: 'dumbbell-curl', name: 'Dumbbell Curl', muscle: 'biceps', note: 'combined', thresholds: [17, 25, 34, 47, 59, 66, 73, 82] },
  { id: 'hammer-curl', name: 'Hammer Curl', muscle: 'biceps', note: 'combined', thresholds: [18, 27, 36, 49, 63, 70, 77, 86] },
  { id: 'preacher-curl', name: 'Preacher Curl (Barbell)', muscle: 'biceps', thresholds: [16, 24, 32, 44, 56, 62, 69, 77] },
  { id: 'concentration-curl', name: 'Concentration Curl', muscle: 'biceps', note: 'per arm', thresholds: [7, 10, 14, 19, 24, 27, 30, 34] },
  // Triceps
  { id: 'close-grip-bench', name: 'Close-Grip Bench Press', muscle: 'triceps', thresholds: [40, 60, 90, 115, 150, 162, 175, 190] },
  { id: 'weighted-dips', name: 'Weighted Dips', muscle: 'triceps', addedWeightOnly: true, thresholds: [0, 10, 20, 35, 50, 60, 72, 85] },
  { id: 'tricep-pushdown', name: 'Tricep Pushdown (Cable)', muscle: 'triceps', thresholds: [24, 36, 54, 69, 90, 97, 105, 114] },
  { id: 'skull-crusher', name: 'Skull Crusher / Lying Extension', muscle: 'triceps', thresholds: [22, 33, 49, 63, 82, 89, 96, 104] },
  { id: 'overhead-tricep-extension', name: 'Overhead Tricep Extension', muscle: 'triceps', thresholds: [20, 30, 45, 57, 75, 81, 87, 95] },
  // Quads
  { id: 'back-squat', name: 'Back Squat', muscle: 'quads', thresholds: [65, 100, 140, 190, 240, 260, 280, 305] },
  { id: 'front-squat', name: 'Front Squat', muscle: 'quads', thresholds: [55, 85, 120, 160, 205, 220, 240, 260] },
  { id: 'hack-squat', name: 'Hack Squat (Machine)', muscle: 'quads', thresholds: [90, 140, 195, 265, 335, 365, 390, 425] },
  { id: 'leg-press', name: 'Leg Press', muscle: 'quads', thresholds: [115, 180, 250, 340, 430, 470, 505, 550] },
  { id: 'bulgarian-split-squat', name: 'Bulgarian Split Squat', muscle: 'quads', note: 'per leg', thresholds: [22, 35, 49, 66, 84, 91, 98, 107] },
  { id: 'leg-extension', name: 'Leg Extension (Machine)', muscle: 'quads', thresholds: [32, 50, 70, 95, 120, 130, 140, 152] },
  // Calves
  { id: 'standing-calf-raise', name: 'Standing Calf Raise', muscle: 'calves', thresholds: [40, 70, 110, 150, 200, 220, 240, 265] },
  { id: 'seated-calf-raise', name: 'Seated Calf Raise', muscle: 'calves', thresholds: [28, 49, 77, 105, 140, 154, 168, 185] },
  { id: 'leg-press-calf-raise', name: 'Leg Press Calf Raise', muscle: 'calves', thresholds: [60, 105, 165, 225, 300, 330, 360, 397] },
];

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

/* --------------------------------------------------------------------- */
/* UTILITIES                                                              */
/* --------------------------------------------------------------------- */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function pad2(n) { return String(n).padStart(2, '0'); }

function isoDate(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

function todayISO() { return isoDate(new Date()); }

// Monday = 1 ... Sunday = 7
function dayIndexOf(date) {
  const jsDay = date.getDay();
  return jsDay === 0 ? 7 : jsDay;
}

function startOfWeek(date) {
  const idx = dayIndexOf(date); // 1..7, Monday..Sunday
  const d = new Date(date);
  d.setDate(d.getDate() - (idx - 1));
  d.setHours(0, 0, 0, 0);
  return d;
}

function formatNiceDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
}

function epley1RM(weight, reps) {
  const w = Number(weight) || 0;
  const r = Number(reps) || 0;
  if (w <= 0 || r <= 0) return 0;
  return w * (1 + r / 30);
}

function round1(n) { return Math.round(n * 10) / 10; }

/* --------------------------------------------------------------------- */
/* STATE                                                                  */
/* --------------------------------------------------------------------- */

const STORAGE_KEY = 'ironRanksState_v1';
let state = null;

function freshState() {
  const plan = {};
  for (let i = 1; i <= 7; i++) plan[i] = [];
  return {
    version: 2,
    meta: { createdAt: new Date().toISOString() },
    customExercises: {},   // id -> exercise object
    plan,                  // dayIdx(1-7) -> [{id, exerciseId, setTargets:[{reps,weight},...]}]
    logs: {},               // dateISO -> { dayIdx, entries: { entryId: {exerciseId, sets:[{reps,weight}], done, prSetIndex} } }
    prs: {},                // exerciseId -> { best1RM, weight, reps, date }  (current best only)
    prHistory: [],           // [{exerciseId, date, best1RM}, ...] every PR ever hit, for achievement counting
    thresholdOverrides: {}, // exerciseId -> [8 numbers]
    achievements: {},       // achievementId -> { unlockedAt: dateISO }
  };
}

// Old plan entries were { sets, reps, weight } (one uniform weight for the whole exercise).
// New entries are { setTargets: [{reps, weight}, ...] } (each set can differ). This upgrades
// any old-format entry in place so existing saved plans keep working after the update.
function migratePlanEntry(entry) {
  if (!entry) return entry;
  if (Array.isArray(entry.setTargets)) return entry;
  const count = Math.max(1, Number(entry.sets) || 1);
  const reps = Math.max(1, Number(entry.reps) || 1);
  const weight = Math.max(0, Number(entry.weight) || 0);
  return {
    id: entry.id,
    exerciseId: entry.exerciseId,
    setTargets: Array.from({ length: count }, () => ({ reps, weight })),
  };
}

function mergeIntoFreshState(parsed) {
  const fresh = freshState();
  const mergedPlanRaw = { ...fresh.plan, ...(parsed.plan || {}) };
  const migratedPlan = {};
  Object.keys(mergedPlanRaw).forEach((day) => {
    migratedPlan[day] = (mergedPlanRaw[day] || []).map(migratePlanEntry);
  });
  return {
    ...fresh,
    ...parsed,
    meta: { ...fresh.meta, ...(parsed.meta || {}) },
    customExercises: { ...(parsed.customExercises || {}) },
    plan: migratedPlan,
    logs: { ...(parsed.logs || {}) },
    prs: { ...(parsed.prs || {}) },
    prHistory: [...(parsed.prHistory || [])],
    thresholdOverrides: { ...(parsed.thresholdOverrides || {}) },
    achievements: { ...(parsed.achievements || {}) },
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    return mergeIntoFreshState(parsed);
  } catch (err) {
    console.error('Failed to load saved data, starting fresh.', err);
    return freshState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Failed to save data.', err);
    toast("Couldn't save — your phone storage may be full.");
  }
}

/* --------------------------------------------------------------------- */
/* EXERCISE LOOKUP                                                       */
/* --------------------------------------------------------------------- */

function allExercises() {
  return [...BUILTIN_EXERCISES, ...Object.values(state.customExercises)];
}

function getExercise(id) {
  const builtin = BUILTIN_EXERCISES.find((e) => e.id === id);
  if (builtin) return builtin;
  return state.customExercises[id] || null;
}

function exerciseThresholds(id) {
  if (state.thresholdOverrides[id]) return state.thresholdOverrides[id];
  const ex = getExercise(id);
  return ex ? ex.thresholds : [0, 0, 0, 0, 0, 0, 0, 0];
}

function exercisesByMuscle(muscleId) {
  return allExercises().filter((e) => e.muscle === muscleId);
}

/* --------------------------------------------------------------------- */
/* RANK ENGINE                                                            */
/* --------------------------------------------------------------------- */

// Returns tier index (0-7) or -1 if below Bronze
function tierIndexFor(best1RM, thresholds) {
  let idx = -1;
  for (let i = 0; i < thresholds.length; i++) {
    if (best1RM >= thresholds[i]) idx = i;
  }
  return idx;
}

function exerciseRankInfo(exerciseId) {
  const pr = state.prs[exerciseId];
  const thresholds = exerciseThresholds(exerciseId);
  const best1RM = pr ? pr.best1RM : 0;
  const tierIdx = pr ? tierIndexFor(best1RM, thresholds) : -1;
  return { exerciseId, best1RM, tierIdx, thresholds, pr: pr || null };
}

function muscleRankInfo(muscleId) {
  const exercises = exercisesByMuscle(muscleId);
  let best = { tierIdx: -1, best1RM: 0, exerciseId: null, thresholds: null };
  exercises.forEach((ex) => {
    if (!state.prs[ex.id]) return;
    const info = exerciseRankInfo(ex.id);
    if (info.tierIdx > best.tierIdx || (info.tierIdx === best.tierIdx && info.best1RM > best.best1RM)) {
      best = info;
    }
  });
  return best;
}

function progressToNext(info) {
  if (!info.thresholds) return { pct: 0, label: 'No sets logged yet', maxed: false };
  const t = info.thresholds;
  const idx = info.tierIdx;
  if (idx >= t.length - 1) {
    return { pct: 100, label: 'MAX RANK', maxed: true };
  }
  const lower = idx >= 0 ? t[idx] : 0;
  const upper = t[idx + 1];
  const pct = upper > lower ? Math.max(0, Math.min(100, ((info.best1RM - lower) / (upper - lower)) * 100)) : 100;
  const remaining = round1(Math.max(0, upper - info.best1RM));
  const nextName = TIERS[idx + 1];
  return { pct, label: `${remaining} kg e1RM to ${nextName}`, maxed: false };
}

/* --------------------------------------------------------------------- */
/* RANK BADGE ICON                                                        */
/* Medal-style icon: rings + center dot + rim escalate with tier, instead */
/* of a plain colored text pill. tierIdx -1 = unranked (dashed outline).  */
/* --------------------------------------------------------------------- */

const TIER_VARS = ['--bronze', '--silver', '--gold', '--platinum', '--diamond', '--champion', '--grandchampion', '--legend'];

function rankBadgeSVG(tierIdx, size) {
  size = size || 44;
  if (tierIdx == null || tierIdx < 0) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true" class="rank-badge-icon"><circle cx="28" cy="28" r="20" fill="none" stroke="var(--ink-faint)" stroke-width="2" stroke-dasharray="4 3"/></svg>`;
  }
  const fillVar = `var(${TIER_VARS[tierIdx]})`;
  const isLegend = tierIdx === 7;
  const accent = isLegend ? 'var(--gold)' : 'var(--paper)';
  const ringCount = Math.min(tierIdx, 3);
  const ringRadii = [14, 10, 7];
  let rings = '';
  for (let i = 0; i < ringCount; i++) {
    rings += `<circle cx="28" cy="28" r="${ringRadii[i]}" fill="none" stroke="var(--paper)" stroke-width="1.5"/>`;
  }
  const dot = tierIdx >= 4 ? `<circle cx="28" cy="28" r="2.5" fill="${accent}"/>` : '';
  const rimWidth = tierIdx >= 6 ? 2.5 : tierIdx >= 5 ? 2 : 0;
  const rimAttr = rimWidth ? ` stroke="${accent}" stroke-width="${rimWidth}"` : '';
  let ticks = '';
  if (isLegend) {
    ticks = `
      <line x1="28" y1="6" x2="28" y2="1" stroke="var(--gold)" stroke-width="2" stroke-linecap="round"/>
      <line x1="28" y1="50" x2="28" y2="55" stroke="var(--gold)" stroke-width="2" stroke-linecap="round"/>
      <line x1="6" y1="28" x2="1" y2="28" stroke="var(--gold)" stroke-width="2" stroke-linecap="round"/>
      <line x1="50" y1="28" x2="55" y2="28" stroke="var(--gold)" stroke-width="2" stroke-linecap="round"/>
    `;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 56 56" aria-hidden="true" class="rank-badge-icon">
    ${ticks}
    <circle cx="28" cy="28" r="20" fill="${fillVar}"${rimAttr}/>
    ${rings}
    ${dot}
  </svg>`;
}

/* --------------------------------------------------------------------- */
/* TODAY / LOGGING                                                       */
/* --------------------------------------------------------------------- */

function ensureLogForDate(dateISO, dayIdx) {
  const planEntries = state.plan[dayIdx] || [];
  if (state.logs[dateISO]) {
    // The log for today may have been created before a new exercise was added to today's
    // plan later in the same day (e.g. via the Plan tab). Merge any missing entries in
    // without touching sets that are already in progress or done.
    const log = state.logs[dateISO];
    let changed = false;
    planEntries.forEach((pe) => {
      if (!log.entries[pe.id]) {
        log.entries[pe.id] = {
          exerciseId: pe.exerciseId,
          done: false,
          prSetIndex: -1,
          sets: pe.setTargets.map((st) => ({ reps: st.reps, weight: st.weight })),
        };
        changed = true;
      }
    });
    if (changed) saveState();
    return log;
  }
  if (planEntries.length === 0) return null;
  const entries = {};
  planEntries.forEach((pe) => {
    entries[pe.id] = {
      exerciseId: pe.exerciseId,
      done: false,
      prSetIndex: -1,
      sets: pe.setTargets.map((st) => ({ reps: st.reps, weight: st.weight })),
    };
  });
  state.logs[dateISO] = { dayIdx, entries };
  saveState();
  return state.logs[dateISO];
}

// Compact display string for a plan entry's set targets, e.g. "3 × 8 @ 82.5kg" when uniform,
// or "8/8/6 reps @ 70→77.5→85kg" when weights and/or reps vary set to set.
function formatSetTargets(setTargets, addedWeightOnly) {
  const prefix = addedWeightOnly ? '+' : '';
  const weights = setTargets.map((st) => st.weight);
  const reps = setTargets.map((st) => st.reps);
  const allSameWeight = weights.every((w) => w === weights[0]);
  const allSameReps = reps.every((r) => r === reps[0]);
  if (allSameWeight && allSameReps) {
    return `${setTargets.length} × ${reps[0]} @ ${prefix}${weights[0]}kg`;
  }
  const weightStr = allSameWeight ? `${prefix}${weights[0]}kg` : `${weights.map((w) => `${prefix}${w}`).join(' → ')}kg`;
  const repsStr = allSameReps ? String(reps[0]) : reps.join('/');
  return `${repsStr} reps @ ${weightStr}`;
}

function checkAndRecordPR(exerciseId, sets, dateISO) {
  let bestSetE1RM = 0;
  let bestSetIndex = -1;
  sets.forEach((s, i) => {
    const e = epley1RM(s.weight, s.reps);
    if (e > bestSetE1RM) { bestSetE1RM = e; bestSetIndex = i; }
  });
  const prevInfo = exerciseRankInfo(exerciseId);
  const prevTier = prevInfo.tierIdx;
  const prevBest = prevInfo.best1RM;
  let isPR = false;
  if (bestSetE1RM > prevBest) {
    isPR = true;
    const bestSet = sets[bestSetIndex];
    state.prs[exerciseId] = {
      best1RM: round1(bestSetE1RM),
      weight: bestSet.weight,
      reps: bestSet.reps,
      date: dateISO,
    };
    state.prHistory.push({ exerciseId, date: dateISO, best1RM: round1(bestSetE1RM) });
  }
  const newTier = exerciseRankInfo(exerciseId).tierIdx;
  return { isPR, tierUp: isPR && newTier > prevTier, newTier, bestSetIndex: isPR ? bestSetIndex : -1 };
}

/* --------------------------------------------------------------------- */
/* RENDER: TODAY                                                         */
/* --------------------------------------------------------------------- */

function renderToday() {
  const screen = $('#screen-today');
  const dateISO = todayISO();
  const dayIdx = dayIndexOf(new Date());
  const planEntries = state.plan[dayIdx] || [];
  const log = planEntries.length ? ensureLogForDate(dateISO, dayIdx) : null;

  const totalCount = planEntries.length;
  const doneCount = log ? Object.values(log.entries).filter((e) => e.done).length : 0;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;

  let html = `
    <div class="today-header-card">
      <div class="eyebrow">${formatNiceDate(dateISO)}</div>
      <div class="today-day-name">${DAY_NAMES[dayIdx - 1]}</div>
      ${totalCount ? `
        <div class="today-progress-caption">${doneCount} / ${totalCount} exercises logged</div>
        <div class="today-progress-track"><div class="today-progress-fill" style="width:${pct}%"></div></div>
      ` : `<div class="today-progress-caption">No exercises planned for this day.</div>`}
      ${renderWeekStrip(dateISO)}
    </div>
  `;

  if (!totalCount) {
    html += `
      <div class="rest-day-banner">
        Rest day — nothing planned for ${DAY_NAMES[dayIdx - 1]}.<br>
        Head to the <strong>Plan</strong> tab to add exercises here.
      </div>
    `;
  } else {
    html += '<div class="exercise-list">';
    planEntries.forEach((pe) => {
      const logEntry = log.entries[pe.id];
      html += renderExerciseCard(pe, logEntry);
    });
    html += '</div>';

    if (doneCount === totalCount) {
      html += `<div class="all-done-banner">All done for today. Nice work.</div>`;
    }
  }

  screen.innerHTML = html;
}

function renderWeekStrip(todayDateISO) {
  const monday = startOfWeek(new Date());
  let cells = '';
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(d.getDate() + i);
    const iso = isoDate(d);
    const dIdx = i + 1;
    const planned = (state.plan[dIdx] || []).length;
    const log = state.logs[iso];
    const isToday = iso === todayDateISO;
    const isDone = !!log && planned > 0 && Object.values(log.entries).filter((e) => e.done).length === planned;
    const isEmpty = planned === 0;
    let cls = 'week-strip-day';
    if (isToday) cls += ' is-today';
    if (isDone) cls += ' is-done';
    if (isEmpty) cls += ' is-empty';
    cells += `
      <div class="${cls}" data-preview-day="${dIdx}">
        <span class="wsd-label">${DAY_SHORT[i]}</span>
        <span class="wsd-count">${isEmpty ? '–' : planned}</span>
      </div>
    `;
  }
  return `<div class="week-strip">${cells}</div>`;
}

function renderExerciseCard(planEntry, logEntry) {
  const ex = getExercise(planEntry.exerciseId);
  if (!ex) return '';
  const done = logEntry.done;
  const musName = MUSCLES.find((m) => m.id === ex.muscle).name;
  const unit = ex.addedWeightOnly ? 'kg added' : 'kg';

  const hasPRThisSession = done && logEntry.prSetIndex >= 0;

  let rows = '';
  logEntry.sets.forEach((s, i) => {
    const isPR = done && logEntry.prSetIndex === i;
    rows += `
      <div class="set-row">
        <span class="set-row-label">#${i + 1}</span>
        <div class="set-input-wrap">
          <input class="set-input" type="number" inputmode="decimal" min="0" step="0.5"
            value="${s.weight}" data-entry="${planEntry.id}" data-set="${i}" data-field="weight" ${done ? 'disabled' : ''}>
          <span class="set-unit">${unit}</span>
        </div>
        <div class="set-input-wrap">
          <input class="set-input" type="number" inputmode="numeric" min="0" step="1"
            value="${s.reps}" data-entry="${planEntry.id}" data-set="${i}" data-field="reps" ${done ? 'disabled' : ''}>
          <span class="set-unit">reps</span>
        </div>
        <span>${isPR ? '<span class="set-pr-tag">PR</span>' : ''}</span>
      </div>
    `;
  });

  const target = formatSetTargets(planEntry.setTargets, ex.addedWeightOnly);

  return `
    <div class="exercise-card ${done ? 'is-done' : ''} ${hasPRThisSession ? 'has-pr' : ''}">
      <div class="exercise-card-top">
        <div>
          <div class="exercise-name">${ex.name}</div>
          <div class="exercise-muscle-tag">${musName}</div>
        </div>
        <div class="exercise-target">${target}</div>
      </div>
      <div class="set-rows">${rows}</div>
      <div class="exercise-actions">
        ${done
          ? `<button class="btn-small" data-undo-entry="${planEntry.id}">Undo</button>`
          : `<button class="btn-small" data-done-entry="${planEntry.id}">Mark Done</button>`}
      </div>
    </div>
  `;
}

/* --------------------------------------------------------------------- */
/* RENDER: PLAN                                                          */
/* --------------------------------------------------------------------- */

let openPlanDay = dayIndexOf(new Date());

function renderPlan() {
  const screen = $('#screen-plan');
  const todayIdx = dayIndexOf(new Date());
  let html = `
    <p class="screen-subheading">Your weekly plan repeats every week. Bump weights with the +/− steppers as you get stronger, or tap a day to add, edit, or remove exercises.</p>
  `;
  for (let dIdx = 1; dIdx <= 7; dIdx++) {
    const entries = state.plan[dIdx] || [];
    const isToday = dIdx === todayIdx;
    const isOpen = openPlanDay === dIdx;
    html += `
      <div class="plan-day-card">
        <div class="plan-day-header ${isToday ? 'is-today' : ''}" data-toggle-day="${dIdx}">
          <span class="plan-day-name">${DAY_NAMES[dIdx - 1]}${isToday ? ' · Today' : ''}</span>
          <span class="plan-day-count">${entries.length} exercise${entries.length === 1 ? '' : 's'}</span>
        </div>
        <div class="plan-day-body ${isOpen ? 'open' : ''}">
          ${entries.length === 0 ? `<div class="empty-state" style="padding:18px 10px;">Nothing planned yet.</div>` : ''}
          ${entries.map((pe) => renderPlanExerciseRow(pe)).join('')}
          <button class="plan-day-add" data-add-exercise-day="${dIdx}">+ Add Exercise</button>
        </div>
      </div>
    `;
  }
  screen.innerHTML = html;
}

function renderPlanExerciseRow(pe) {
  const ex = getExercise(pe.exerciseId);
  if (!ex) return '';
  const summary = formatSetTargets(pe.setTargets, ex.addedWeightOnly);
  return `
    <div class="plan-exercise-row">
      <div class="plan-exercise-info">
        <div class="plan-exercise-name">${ex.name}</div>
        <div class="plan-exercise-sub">${summary}</div>
      </div>
      <div class="stepper" title="Bump every set's weight up or down together">
        <button class="stepper-btn" data-step-weight="${pe.id}" data-delta="-2.5" type="button">−</button>
        <span class="stepper-value">${pe.setTargets.length} set${pe.setTargets.length === 1 ? '' : 's'}</span>
        <button class="stepper-btn" data-step-weight="${pe.id}" data-delta="2.5" type="button">+</button>
      </div>
      <button class="plan-exercise-edit-btn" data-edit-entry="${pe.id}" title="Edit">✎</button>
    </div>
  `;
}

/* --------------------------------------------------------------------- */
/* RENDER: LOG                                                            */
/* --------------------------------------------------------------------- */

function renderLog() {
  const screen = $('#screen-log');
  const dates = Object.keys(state.logs).sort((a, b) => (a < b ? 1 : -1));
  if (dates.length === 0) {
    screen.innerHTML = `<div class="log-empty">No sessions logged yet. Whatever you complete on the Today tab shows up here.</div>`;
    return;
  }
  let html = '';
  dates.forEach((dateISO) => {
    const log = state.logs[dateISO];
    const loggedEntries = Object.values(log.entries).filter((e) => e.done);
    if (loggedEntries.length === 0) return;
    html += `
      <div class="log-day-card">
        <div class="log-day-top">
          <span class="log-day-date">${formatNiceDate(dateISO)}</span>
          <span class="log-day-name">${DAY_NAMES[log.dayIdx - 1]}</span>
        </div>
        ${loggedEntries.map((e) => {
          const ex = getExercise(e.exerciseId);
          if (!ex) return '';
          const unit = ex.addedWeightOnly ? '+kg' : 'kg';
          const setsStr = e.sets.map((s) => `${s.reps}×${s.weight}${unit}`).join(', ');
          return `
            <div class="log-exercise-line">
              <span class="lex-name">${ex.name}</span>
              <span class="lex-sets">${setsStr}</span>
            </div>
          `;
        }).join('')}
      </div>
    `;
  });
  screen.innerHTML = html || `<div class="log-empty">No completed sessions yet.</div>`;
}

/* --------------------------------------------------------------------- */
/* RENDER: RANKS                                                          */
/* --------------------------------------------------------------------- */

function renderRanks() {
  const screen = $('#screen-ranks');
  let html = '<p class="screen-subheading">Each muscle\'s rank is based on your best lift for it — heaviest weight, reps included.</p>';

  MUSCLES.forEach((m) => {
    const info = muscleRankInfo(m.id);
    const tierIdx = info.tierIdx;
    const slug = tierIdx >= 0 ? TIER_SLUGS[tierIdx] : 'unranked';
    const tierName = tierIdx >= 0 ? TIERS[tierIdx] : 'Unranked';
    const prog = info.thresholds ? progressToNext(info) : { pct: 0, label: 'Log a set to get ranked', maxed: false };
    const sourceEx = info.exerciseId ? getExercise(info.exerciseId) : null;

    html += `
      <div class="rank-card tier-${slug}">
        <div class="rank-card-top">
          <div class="rank-badge-icon-wrap">${rankBadgeSVG(tierIdx, 48)}</div>
          <div class="rank-card-info">
            <div class="eyebrow">Muscle Group</div>
            <div class="rank-muscle-name">${m.name}</div>
            <div class="rank-tier-label tier-${slug}">${tierName}</div>
          </div>
        </div>
        ${sourceEx ? `<div class="rank-source">via ${sourceEx.name} · ${round1(info.best1RM)} kg e1RM</div>` : ''}
        <div class="rank-progress-track"><div class="rank-progress-fill" style="width:${prog.pct}%"></div></div>
        <div class="rank-progress-caption">${prog.maxed ? 'MAX RANK — Legend reached' : prog.label}</div>
      </div>
    `;
  });

  // PR board
  const prExerciseIds = Object.keys(state.prs);
  html += `<h2 class="screen-heading">All-Time PRs</h2>`;
  if (prExerciseIds.length === 0) {
    html += `<div class="empty-state">No PRs logged yet — your first completed set on any exercise becomes your first PR.</div>`;
  } else {
    html += '<div class="pr-table">';
    prExerciseIds
      .map((id) => ({ id, ex: getExercise(id), pr: state.prs[id] }))
      .filter((x) => x.ex)
      .sort((a, b) => a.ex.name.localeCompare(b.ex.name))
      .forEach((x) => {
        const unit = x.ex.addedWeightOnly ? '+kg' : 'kg';
        const exTierIdx = exerciseRankInfo(x.id).tierIdx;
        html += `
          <div class="pr-row">
            <div class="pr-row-left">
              <span class="pr-row-icon">${rankBadgeSVG(exTierIdx, 22)}</span>
              <div>
                <div class="pr-row-name">${x.ex.name}</div>
                <div class="pr-row-sub">${x.pr.reps} × ${x.pr.weight}${unit} · ${formatNiceDate(x.pr.date)}</div>
              </div>
            </div>
            <div class="pr-row-value">${round1(x.pr.best1RM)} kg</div>
          </div>
        `;
      });
    html += '</div>';
  }

  screen.innerHTML = html;

  // apply tier colors to progress fills (inline, since CSS classes on dynamically-added
  // elements already define this via .tier-X .rank-progress-fill — no JS needed)
}

/* --------------------------------------------------------------------- */
/* RENDER: SETTINGS                                                       */
/* --------------------------------------------------------------------- */

let openThresholdId = null;

function renderSettings() {
  const screen = $('#screen-settings');
  let html = `
    <div class="card">
      <div class="settings-row">
        <div>
          <div class="settings-row-label">Units</div>
          <div class="settings-row-note">Kilograms (kg) — fixed for this app</div>
        </div>
      </div>
      <div class="settings-row">
        <div>
          <div class="settings-row-label">Data storage</div>
          <div class="settings-row-note">Saved automatically on this phone. No account, no internet needed.</div>
        </div>
      </div>
    </div>

    <h2 class="screen-heading">Backup</h2>
    <p class="screen-subheading">Your data auto-saves on this device. Export a backup occasionally in case you ever clear your browser data.</p>
    <button class="btn-secondary" id="btn-export">Export Backup File</button>
    <button class="btn-secondary" id="btn-import">Import Backup File</button>

    <h2 class="screen-heading">Rank Thresholds</h2>
    <p class="screen-subheading">Every exercise's Bronze → Legend targets (estimated 1RM, kg). Edit any of these to match your own level.</p>
  `;

  MUSCLES.forEach((m) => {
    html += `<div class="eyebrow" style="margin:14px 0 6px;">${m.name}</div>`;
    exercisesByMuscle(m.id).forEach((ex) => {
      const isOpen = openThresholdId === ex.id;
      const t = exerciseThresholds(ex.id);
      html += `
        <div class="threshold-exercise">
          <div class="threshold-exercise-head" data-toggle-threshold="${ex.id}">
            <span>${ex.name}${!BUILTIN_EXERCISES.find((b) => b.id === ex.id) ? ' <span style="color:var(--ink-faint);font-size:0.7rem;">(custom)</span>' : ''}</span>
            <span class="btn-small">${isOpen ? 'Close' : 'Edit'}</span>
          </div>
          <div class="threshold-exercise-body ${isOpen ? 'open' : ''}">
            <div class="threshold-grid">
              ${TIERS.map((tierName, i) => `
                <div class="threshold-field">
                  <label>${tierName}</label>
                  <input type="number" step="0.5" min="0" value="${t[i]}" data-threshold-ex="${ex.id}" data-threshold-idx="${i}">
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;
    });
  });

  html += `
    <h2 class="screen-heading">Reset</h2>
    <p class="screen-subheading">Wipes your plan, logs, PRs, and ranks from this device. Cannot be undone.</p>
    <button class="btn-secondary btn-danger" id="btn-reset">Reset All Data</button>
  `;

  screen.innerHTML = html;
}

/* --------------------------------------------------------------------- */
/* MODAL SYSTEM                                                          */
/* --------------------------------------------------------------------- */

function openModal(html) {
  $('#modal-panel').innerHTML = `<button class="modal-close" data-close-modal type="button">&times;</button>${html}`;
  $('#modal-overlay').classList.remove('hidden');
}

function closeModal() {
  $('#modal-overlay').classList.add('hidden');
  $('#modal-panel').innerHTML = '';
  addFlow = null;
  editFlow = null;
}

/* ---- Add-exercise flow (Plan tab) ---- */

let addFlow = null; // { dayIdx, muscle, exerciseId, creatingCustom }

function startAddExercise(dayIdx) {
  addFlow = { dayIdx, muscle: 'chest', exerciseId: null, creatingCustom: false };
  renderAddExerciseModal();
}

function renderAddExerciseModal() {
  const f = addFlow;
  const list = exercisesByMuscle(f.muscle);
  const chosen = f.exerciseId ? getExercise(f.exerciseId) : null;

  let html = `
    <div class="modal-title">Add Exercise — ${DAY_NAMES[f.dayIdx - 1]}</div>
    <p class="modal-sub">Pick a muscle, then an exercise.</p>
    <div class="muscle-chip-row">
      ${MUSCLES.map((m) => `<span class="muscle-chip ${f.muscle === m.id ? 'active' : ''}" data-pick-muscle="${m.id}">${m.name}</span>`).join('')}
    </div>
  `;

  if (!f.creatingCustom) {
    html += `<div class="exercise-pick-list">`;
    list.forEach((ex) => {
      html += `
        <div class="exercise-pick-item ${f.exerciseId === ex.id ? 'active' : ''}" data-pick-exercise="${ex.id}" style="${f.exerciseId === ex.id ? 'border-color:var(--ink);background:var(--paper-alt);' : ''}">
          <span>${ex.name}${ex.note ? ` <span class="epi-sub">(${ex.note})</span>` : ''}</span>
        </div>
      `;
    });
    html += `</div>`;
    html += `<button class="exercise-pick-custom-btn" data-start-custom type="button">+ Create custom exercise for ${MUSCLES.find((m) => m.id === f.muscle).name}</button>`;
  } else {
    html += `
      <div class="field-group">
        <label>Exercise Name</label>
        <input type="text" id="custom-ex-name" placeholder="e.g. Cable Crossover">
      </div>
      <div class="field-group">
        <label><input type="checkbox" id="custom-ex-addedweight" style="width:auto;margin-right:6px;">This is a bodyweight move — track added weight only</label>
      </div>
      <p class="modal-sub" style="margin-top:-4px;">Starting rank thresholds are copied from ${MUSCLES.find((m) => m.id === f.muscle).name}'s defaults — you can fine-tune them later in Settings.</p>
      <button class="btn-secondary" data-confirm-custom type="button">Create Exercise</button>
    `;
  }

  if (chosen && !f.creatingCustom) {
    if (!f.setTargets) f.setTargets = [{ reps: 8, weight: 0 }, { reps: 8, weight: 0 }, { reps: 8, weight: 0 }];
    const unit = chosen.addedWeightOnly ? '+kg' : 'kg';
    html += `
      <div class="field-group" style="margin-top:16px;">
        <div class="eyebrow">Sets for ${chosen.name}</div>
      </div>
      <div class="set-target-rows">
        ${f.setTargets.map((st, i) => `
          <div class="set-target-row">
            <span class="set-row-label">#${i + 1}</span>
            <input type="number" class="set-input" min="1" step="1" value="${st.reps}" data-newset-idx="${i}" data-newset-field="reps" placeholder="reps">
            <input type="number" class="set-input" min="0" step="0.5" value="${st.weight}" data-newset-idx="${i}" data-newset-field="weight" placeholder="${unit}">
            ${f.setTargets.length > 1 ? `<button class="stepper-btn" data-remove-newset="${i}" type="button" title="Remove set">×</button>` : '<span></span>'}
          </div>
        `).join('')}
      </div>
      <button class="btn-small" data-add-newset type="button" style="margin-top:10px;">+ Add Set</button>
      <button class="btn-primary" data-confirm-add type="button" style="margin-top:16px;">Add to ${DAY_NAMES[f.dayIdx - 1]}</button>
    `;
  }

  openModal(html);
}

// Reads whatever is currently typed in the add-exercise modal's set rows back into
// addFlow.setTargets before we re-render (adding/removing a row) or confirm, so in-progress
// edits aren't lost.
function syncNewSetTargetsFromDOM() {
  if (!addFlow || !addFlow.setTargets) return;
  $$('.set-target-rows .set-target-row', $('#modal-panel')).forEach((row, i) => {
    if (!addFlow.setTargets[i]) return;
    const repsInput = row.querySelector('[data-newset-field="reps"]');
    const weightInput = row.querySelector('[data-newset-field="weight"]');
    if (repsInput) addFlow.setTargets[i].reps = Math.max(1, Number(repsInput.value) || 1);
    if (weightInput) addFlow.setTargets[i].weight = Math.max(0, Number(weightInput.value) || 0);
  });
}

/* ---- Edit plan entry modal ---- */

let editFlow = null; // { entryId, dayIdx, setTargets: [...] }

function openEditEntryModal(entryId) {
  let dayIdx = null, entry = null;
  for (let d = 1; d <= 7; d++) {
    const found = (state.plan[d] || []).find((e) => e.id === entryId);
    if (found) { dayIdx = d; entry = found; break; }
  }
  if (!entry) return;
  editFlow = { entryId, dayIdx, setTargets: entry.setTargets.map((st) => ({ ...st })) };
  renderEditEntryModal();
}

function renderEditEntryModal() {
  const f = editFlow;
  const entry = (state.plan[f.dayIdx] || []).find((e) => e.id === f.entryId);
  if (!entry) return;
  const ex = getExercise(entry.exerciseId);
  const unit = ex.addedWeightOnly ? '+kg' : 'kg';
  const dayOptions = DAY_NAMES.map((n, i) => `<option value="${i + 1}" ${i + 1 === f.dayIdx ? 'selected' : ''}>${n}</option>`).join('');

  const html = `
    <div class="modal-title">${ex.name}</div>
    <p class="modal-sub">${MUSCLES.find((m) => m.id === ex.muscle).name}</p>
    <div class="set-target-rows">
      ${f.setTargets.map((st, i) => `
        <div class="set-target-row">
          <span class="set-row-label">#${i + 1}</span>
          <input type="number" class="set-input" min="1" step="1" value="${st.reps}" data-editset-idx="${i}" data-editset-field="reps" placeholder="reps">
          <input type="number" class="set-input" min="0" step="0.5" value="${st.weight}" data-editset-idx="${i}" data-editset-field="weight" placeholder="${unit}">
          ${f.setTargets.length > 1 ? `<button class="stepper-btn" data-remove-editset="${i}" type="button" title="Remove set">×</button>` : '<span></span>'}
        </div>
      `).join('')}
    </div>
    <button class="btn-small" data-add-editset type="button" style="margin-top:10px;">+ Add Set</button>
    <div class="field-group" style="margin-top:16px;">
      <label>Day</label>
      <select id="edit-day">${dayOptions}</select>
    </div>
    <button class="btn-primary" data-save-entry="${f.entryId}" type="button">Save Changes</button>
    <button class="btn-secondary btn-danger" data-remove-entry="${f.entryId}" type="button">Remove From Plan</button>
  `;
  openModal(html);
}

function syncEditSetTargetsFromDOM() {
  if (!editFlow) return;
  $$('.set-target-rows .set-target-row', $('#modal-panel')).forEach((row, i) => {
    if (!editFlow.setTargets[i]) return;
    const repsInput = row.querySelector('[data-editset-field="reps"]');
    const weightInput = row.querySelector('[data-editset-field="weight"]');
    if (repsInput) editFlow.setTargets[i].reps = Math.max(1, Number(repsInput.value) || 1);
    if (weightInput) editFlow.setTargets[i].weight = Math.max(0, Number(weightInput.value) || 0);
  });
}

/* ---- Day preview modal (week strip) ---- */

function openDayPreviewModal(dIdx) {
  const entries = state.plan[dIdx] || [];
  let html = `
    <div class="modal-title">${DAY_NAMES[dIdx - 1]}</div>
  `;
  if (entries.length === 0) {
    html += `<p class="modal-sub">Nothing planned for this day.</p>`;
  } else {
    html += `<div class="pr-table">`;
    entries.forEach((pe) => {
      const ex = getExercise(pe.exerciseId);
      if (!ex) return;
      html += `
        <div class="pr-row">
          <div class="pr-row-name">${ex.name}</div>
          <div class="pr-row-value" style="font-size:0.78rem;">${formatSetTargets(pe.setTargets, ex.addedWeightOnly)}</div>
        </div>
      `;
    });
    html += `</div>`;
  }
  openModal(html);
}

/* --------------------------------------------------------------------- */
/* SCREEN SWITCHING                                                       */
/* --------------------------------------------------------------------- */

/* --------------------------------------------------------------------- */
/* ACHIEVEMENTS                                                           */
/* --------------------------------------------------------------------- */

const ACHIEVEMENTS = [
  // Consistency & Habits
  { id: 'first-blood', category: 'Consistency & Habits', name: 'First Blood', tag: 'Getting Started', desc: 'Log your very first exercise set.' },
  { id: 'iron-will', category: 'Consistency & Habits', name: 'Iron Will', tag: 'Daily Focus', desc: 'Complete all planned exercises in a single day.' },
  { id: 'weekly-warrior', category: 'Consistency & Habits', name: 'Weekly Warrior', tag: 'Consistency', desc: 'Log workouts on 3 distinct days within a single week.' },
  { id: 'unstoppable-streak', category: 'Consistency & Habits', name: 'Unstoppable Streak', tag: 'Dedication', desc: 'Log at least one workout every week for 4 consecutive weeks.' },
  { id: 'perfect-week', category: 'Consistency & Habits', name: 'Perfect Week', tag: 'Flawless', desc: 'Complete every exercise on every day you had planned, for one full week.' },
  { id: 'iron-habit', category: 'Consistency & Habits', name: 'Iron Habit', tag: 'Long Haul', desc: 'Log at least one workout every week for 8 consecutive weeks.' },
  { id: 'the-vault', category: 'Consistency & Habits', name: 'The Vault', tag: 'Milestone', desc: 'Log 100 completed exercises in total, all-time.' },
  // Rank & Tier Milestones
  { id: 'bronze-age', category: 'Rank & Tier Milestones', name: 'Bronze Age', tag: 'Tier Upgrade', desc: 'Reach Bronze rank or higher on any muscle group.' },
  { id: 'golden-era', category: 'Rank & Tier Milestones', name: 'Golden Era', tag: 'Tier Upgrade', desc: 'Reach Gold rank or higher on at least 3 different muscle groups.' },
  { id: 'platinum-push', category: 'Rank & Tier Milestones', name: 'Platinum Push', tag: 'Tier Upgrade', desc: 'Reach Platinum rank or higher on any muscle group.' },
  { id: 'diamond-mindset', category: 'Rank & Tier Milestones', name: 'Diamond Mindset', tag: 'Mastery', desc: 'Reach Diamond rank on any exercise.' },
  { id: 'champions-circle', category: 'Rank & Tier Milestones', name: "Champion's Circle", tag: 'Elite', desc: 'Reach Champion rank or higher on any muscle group.' },
  { id: 'podium-finish', category: 'Rank & Tier Milestones', name: 'Podium Finish', tag: 'Near Perfect', desc: 'Reach Grand Champion rank on any muscle group.' },
  { id: 'living-legend', category: 'Rank & Tier Milestones', name: 'Living Legend', tag: 'Apex', desc: 'Reach Legend rank on any lift.' },
  { id: 'legend-status', category: 'Rank & Tier Milestones', name: 'Legend Status', tag: 'Apex', desc: 'Reach Legend rank on 3 different muscle groups.' },
  { id: 'full-arsenal', category: 'Rank & Tier Milestones', name: 'Full Arsenal', tag: 'Balanced Build', desc: 'Earn at least Bronze rank across all 7 muscle groups.' },
  // PRs & Heavy Lifting
  { id: 'pr-machine', category: 'PRs & Heavy Lifting', name: 'PR Machine', tag: 'Progress', desc: 'Set 5 Personal Records in total.' },
  { id: 'double-trouble', category: 'PRs & Heavy Lifting', name: 'Double Trouble', tag: 'High Energy', desc: 'Set 2 PRs in a single workout session.' },
  { id: 'century-club', category: 'PRs & Heavy Lifting', name: 'Century Club', tag: 'Strength Milestone', desc: 'Log a set with 100kg or more on any lift.' },
  { id: 'pr-century', category: 'PRs & Heavy Lifting', name: 'PR Century', tag: 'Progress', desc: 'Set 25 Personal Records in total.' },
  { id: 'double-century', category: 'PRs & Heavy Lifting', name: 'Double Century', tag: 'Strength Milestone', desc: 'Log a set with 200kg or more on any lift.' },
  // Muscle & Routine Variety
  { id: 'full-spectrum', category: 'Muscle & Routine Variety', name: 'Full Spectrum', tag: 'Full Body', desc: 'Log at least one exercise for all 7 muscle groups within the same week.' },
  { id: 'architect', category: 'Muscle & Routine Variety', name: 'Architect', tag: 'Customization', desc: 'Create and log your first custom exercise.' },
  { id: 'volume-overload', category: 'Muscle & Routine Variety', name: 'Volume Overload', tag: 'Endurance', desc: 'Complete a workout session containing 5 or more distinct exercises.' },
  { id: 'library-builder', category: 'Muscle & Routine Variety', name: 'Library Builder', tag: 'Customization', desc: 'Create 5 custom exercises.' },
  { id: 'jack-of-all-trades', category: 'Muscle & Routine Variety', name: 'Jack of All Trades', tag: 'Variety', desc: 'Log 3 different exercises for the same muscle group.' },
  { id: 'full-deck', category: 'Muscle & Routine Variety', name: 'Full Deck', tag: 'Commitment', desc: 'Have at least one exercise planned on all 7 days of your weekly plan.' },
];

const ACHIEVEMENT_CATEGORIES = ['Consistency & Habits', 'Rank & Tier Milestones', 'PRs & Heavy Lifting', 'Muscle & Routine Variety'];
const ACHIEVEMENT_CATEGORY_ICONS = {
  'Consistency & Habits': '🏋️',
  'Rank & Tier Milestones': '🥇',
  'PRs & Heavy Lifting': '🔥',
  'Muscle & Routine Variety': '🎯',
};

const ACHIEVEMENT_CHECKS = {
  'first-blood': (c) => c.totalCompletedExercises >= 1,
  'iron-will': (c) => c.hasFullDayComplete,
  'weekly-warrior': (c) => c.maxDistinctDaysInAWeek >= 3,
  'unstoppable-streak': (c) => c.maxConsecutiveWeeks >= 4,
  'perfect-week': (c) => c.hasPerfectWeek,
  'iron-habit': (c) => c.maxConsecutiveWeeks >= 8,
  'the-vault': (c) => c.totalCompletedExercises >= 100,

  'bronze-age': (c) => c.musclesAtBronzePlus >= 1,
  'golden-era': (c) => c.musclesAtGoldPlus >= 3,
  'platinum-push': (c) => c.musclesAtPlatinumPlus >= 1,
  'diamond-mindset': (c) => c.anyExerciseDiamondPlus,
  'champions-circle': (c) => c.musclesAtChampionPlus >= 1,
  'podium-finish': (c) => c.musclesAtGrandChampionPlus >= 1,
  'living-legend': (c) => c.anyExerciseLegend,
  'legend-status': (c) => c.musclesAtLegend >= 3,
  'full-arsenal': (c) => c.musclesAtBronzePlus >= 7,

  'pr-machine': (c) => c.totalPRCount >= 5,
  'double-trouble': (c) => c.maxPRsInOneSession >= 2,
  'century-club': (c) => c.anySetWeight100,
  'pr-century': (c) => c.totalPRCount >= 25,
  'double-century': (c) => c.anySetWeight200,

  'full-spectrum': (c) => c.hasFullSpectrumWeek,
  'architect': (c) => c.customExerciseCount >= 1,
  'volume-overload': (c) => c.maxSessionExerciseCount >= 5,
  'library-builder': (c) => c.customExerciseCount >= 5,
  'jack-of-all-trades': (c) => c.maxDistinctExercisesForOneMuscle >= 3,
  'full-deck': (c) => c.allSevenDaysPlanned,
};

// Scans everything logged/ranked/planned so far and boils it down into the flat set of
// numbers/flags the achievement conditions above check against.
function computeAchievementContext() {
  const allLogDates = Object.keys(state.logs).sort();
  let totalCompletedExercises = 0;
  let hasFullDayComplete = false;
  let anySetWeight100 = false;
  let anySetWeight200 = false;
  let maxSessionExerciseCount = 0;
  const exercisesByMuscleLogged = {}; // muscle -> Set(exerciseId)
  const perDateDoneCounts = {};
  const perDateMuscles = {}; // date -> Set(muscle)
  const activeDates = new Set(); // dates with >=1 done entry

  allLogDates.forEach((date) => {
    const log = state.logs[date];
    let doneCountThisDate = 0;
    const musclesThisDate = new Set();
    Object.values(log.entries).forEach((entry) => {
      if (!entry.done) return;
      doneCountThisDate++;
      totalCompletedExercises++;
      activeDates.add(date);
      const ex = getExercise(entry.exerciseId);
      if (ex) {
        if (!exercisesByMuscleLogged[ex.muscle]) exercisesByMuscleLogged[ex.muscle] = new Set();
        exercisesByMuscleLogged[ex.muscle].add(ex.id);
        musclesThisDate.add(ex.muscle);
      }
      entry.sets.forEach((s) => {
        if (s.weight >= 100) anySetWeight100 = true;
        if (s.weight >= 200) anySetWeight200 = true;
      });
    });
    perDateDoneCounts[date] = doneCountThisDate;
    perDateMuscles[date] = musclesThisDate;
    if (doneCountThisDate > maxSessionExerciseCount) maxSessionExerciseCount = doneCountThisDate;
    const totalEntries = Object.keys(log.entries).length;
    if (totalEntries > 0 && doneCountThisDate === totalEntries) hasFullDayComplete = true;
  });

  // Weeks with any activity, keyed by that week's Monday (ISO date string)
  const weekActivity = {};
  activeDates.forEach((date) => {
    const [y, m, d] = date.split('-').map(Number);
    const monday = isoDate(startOfWeek(new Date(y, m - 1, d)));
    if (!weekActivity[monday]) weekActivity[monday] = new Set();
    weekActivity[monday].add(date);
  });
  const maxDistinctDaysInAWeek = Object.values(weekActivity).reduce((max, s) => Math.max(max, s.size), 0);

  const activeWeekKeys = Object.keys(weekActivity).sort();
  let maxConsecutiveWeeks = activeWeekKeys.length ? 1 : 0;
  let run = 1;
  for (let i = 1; i < activeWeekKeys.length; i++) {
    const diffDays = Math.round((new Date(activeWeekKeys[i]) - new Date(activeWeekKeys[i - 1])) / 86400000);
    run = diffDays === 7 ? run + 1 : 1;
    if (run > maxConsecutiveWeeks) maxConsecutiveWeeks = run;
  }

  const plannedDaysCount = [1, 2, 3, 4, 5, 6, 7].filter((d) => (state.plan[d] || []).length > 0).length;

  let hasPerfectWeek = false;
  let hasFullSpectrumWeek = false;
  Object.keys(weekActivity).forEach((wk) => {
    const datesThisWeek = weekActivity[wk];
    let allFull = true;
    const unionMuscles = new Set();
    datesThisWeek.forEach((date) => {
      const totalEntries = Object.keys(state.logs[date].entries).length;
      if (!(totalEntries > 0 && perDateDoneCounts[date] === totalEntries)) allFull = false;
      perDateMuscles[date].forEach((m) => unionMuscles.add(m));
    });
    if (allFull && plannedDaysCount > 0 && datesThisWeek.size >= plannedDaysCount) hasPerfectWeek = true;
    if (unionMuscles.size >= 7) hasFullSpectrumWeek = true;
  });

  const muscleTierIdxByMuscle = {};
  MUSCLES.forEach((m) => { muscleTierIdxByMuscle[m.id] = muscleRankInfo(m.id).tierIdx; });
  const muscleTierValues = Object.values(muscleTierIdxByMuscle);

  let anyExerciseDiamondPlus = false;
  let anyExerciseLegend = false;
  Object.keys(state.prs).forEach((exId) => {
    const t = exerciseRankInfo(exId).tierIdx;
    if (t >= 4) anyExerciseDiamondPlus = true;
    if (t >= 7) anyExerciseLegend = true;
  });

  const prCountByDate = {};
  state.prHistory.forEach((p) => { prCountByDate[p.date] = (prCountByDate[p.date] || 0) + 1; });
  const maxPRsInOneSession = Object.values(prCountByDate).reduce((max, n) => Math.max(max, n), 0);

  return {
    totalCompletedExercises,
    hasFullDayComplete,
    maxDistinctDaysInAWeek,
    maxConsecutiveWeeks,
    hasPerfectWeek,
    hasFullSpectrumWeek,
    musclesAtBronzePlus: muscleTierValues.filter((t) => t >= 0).length,
    musclesAtGoldPlus: muscleTierValues.filter((t) => t >= 2).length,
    musclesAtPlatinumPlus: muscleTierValues.filter((t) => t >= 3).length,
    musclesAtChampionPlus: muscleTierValues.filter((t) => t >= 5).length,
    musclesAtGrandChampionPlus: muscleTierValues.filter((t) => t >= 6).length,
    musclesAtLegend: muscleTierValues.filter((t) => t >= 7).length,
    anyExerciseDiamondPlus,
    anyExerciseLegend,
    totalPRCount: state.prHistory.length,
    maxPRsInOneSession,
    anySetWeight100,
    anySetWeight200,
    customExerciseCount: Object.keys(state.customExercises).length,
    maxDistinctExercisesForOneMuscle: Object.values(exercisesByMuscleLogged).reduce((max, s) => Math.max(max, s.size), 0),
    allSevenDaysPlanned: plannedDaysCount === 7,
    maxSessionExerciseCount,
  };
}

// Checks every not-yet-unlocked achievement against current progress, unlocks any newly met
// ones (permanently — they don't get revoked later), and returns the list of newly unlocked
// achievements. Toasts fire on a stagger so multiple simultaneous unlocks don't overlap.
function checkAchievements() {
  const ctx = computeAchievementContext();
  const newlyUnlocked = [];
  ACHIEVEMENTS.forEach((a) => {
    if (state.achievements[a.id]) return;
    const checkFn = ACHIEVEMENT_CHECKS[a.id];
    if (checkFn && checkFn(ctx)) {
      state.achievements[a.id] = { unlockedAt: todayISO() };
      newlyUnlocked.push(a);
    }
  });
  if (newlyUnlocked.length) {
    saveState();
    newlyUnlocked.forEach((a, i) => {
      setTimeout(() => toast(`Achievement unlocked: ${a.name}`, true), i * 1600);
    });
  }
  return newlyUnlocked;
}

function renderAchievements() {
  const screen = $('#screen-achievements');
  const unlockedCount = Object.keys(state.achievements).length;
  let html = `<p class="achievements-progress">${unlockedCount} / ${ACHIEVEMENTS.length} unlocked</p>`;
  ACHIEVEMENT_CATEGORIES.forEach((cat) => {
    html += `<div class="eyebrow" style="margin:16px 0 6px;">${ACHIEVEMENT_CATEGORY_ICONS[cat]} ${cat}</div>`;
    ACHIEVEMENTS.filter((a) => a.category === cat).forEach((a) => {
      const unlocked = state.achievements[a.id];
      html += `
        <div class="achievement-card ${unlocked ? 'is-unlocked' : ''}">
          <div class="achievement-top">
            <span class="achievement-name">${a.name}</span>
            <span class="achievement-tag">${a.tag}</span>
          </div>
          <div class="achievement-desc">${a.desc}</div>
          ${unlocked ? `<div class="achievement-unlocked-date">Unlocked ${formatNiceDate(unlocked.unlockedAt)}</div>` : ''}
        </div>
      `;
    });
  });
  screen.innerHTML = html;
}

const RENDERERS = { today: renderToday, plan: renderPlan, log: renderLog, ranks: renderRanks, achievements: renderAchievements, settings: renderSettings };

function switchScreen(name) {
  $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.screen === name));
  $$('.screen').forEach((s) => s.classList.toggle('active', s.id === `screen-${name}`));
  RENDERERS[name]();
}

function renderActiveScreen() {
  const activeTab = $('.tab.active');
  const name = activeTab ? activeTab.dataset.screen : 'today';
  RENDERERS[name]();
}

/* --------------------------------------------------------------------- */
/* TOAST                                                                  */
/* --------------------------------------------------------------------- */

let toastTimer = null;
function toast(msg, isPR, iconHTML) {
  const el = $('#toast');
  if (iconHTML) {
    el.innerHTML = `<span class="toast-badge-row">${iconHTML}<span>${msg}</span></span>`;
  } else {
    el.textContent = msg;
  }
  el.classList.remove('hidden');
  el.classList.toggle('is-pr', !!isPR);
  requestAnimationFrame(() => el.classList.add('show'));
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.classList.add('hidden'), 250);
  }, isPR ? 3200 : 2000);
}

/* --------------------------------------------------------------------- */
/* BACKUP / RESTORE                                                       */
/* --------------------------------------------------------------------- */

function exportBackup() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `iron-ranks-backup-${todayISO()}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast('Backup saved to your downloads.');
}

function importBackup(file) {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      state = mergeIntoFreshState(parsed);
      saveState();
      checkAchievements();
      renderActiveScreen();
      toast('Backup restored.');
    } catch (err) {
      toast("Couldn't read that file — is it an Iron Ranks backup?");
    }
  };
  reader.readAsText(file);
}

/* --------------------------------------------------------------------- */
/* EVENTS                                                                 */
/* --------------------------------------------------------------------- */

function bindEvents() {
  // Tabs
  $$('.tab').forEach((tab) => {
    tab.addEventListener('click', () => switchScreen(tab.dataset.screen));
  });

  // Modal close (backdrop + button)
  $('#modal-overlay').addEventListener('click', (e) => {
    if (e.target.id === 'modal-overlay' || e.target.closest('[data-close-modal]')) closeModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !$('#modal-overlay').classList.contains('hidden')) closeModal();
  });

  // Global click delegation
  document.addEventListener('click', (e) => {
    // Today: mark done
    const doneBtn = e.target.closest('[data-done-entry]');
    if (doneBtn) {
      const entryId = doneBtn.dataset.doneEntry;
      const dateISO = todayISO();
      const log = state.logs[dateISO];
      const entry = log.entries[entryId];
      const result = checkAndRecordPR(entry.exerciseId, entry.sets, dateISO);
      entry.done = true;
      entry.prSetIndex = result.bestSetIndex;
      saveState();
      const newAchievements = checkAchievements();
      renderToday();
      const ex = getExercise(entry.exerciseId);
      if (result.tierUp) {
        const newTierName = TIERS[result.newTier];
        const musName = MUSCLES.find((m) => m.id === ex.muscle).name;
        toast(`New PR! ${musName} reached ${newTierName}.`, true, rankBadgeSVG(result.newTier, 26));
      } else if (result.isPR) {
        toast(`New PR on ${ex.name}!`, true);
      } else {
        toast(`${ex.name} logged.`);
      }
    }

    // Today: undo
    const undoBtn = e.target.closest('[data-undo-entry]');
    if (undoBtn) {
      const entryId = undoBtn.dataset.undoEntry;
      const log = state.logs[todayISO()];
      log.entries[entryId].done = false;
      saveState();
      renderToday();
    }

    // Week strip preview
    const previewDay = e.target.closest('[data-preview-day]');
    if (previewDay) {
      const dIdx = Number(previewDay.dataset.previewDay);
      if (dIdx !== dayIndexOf(new Date())) openDayPreviewModal(dIdx);
    }

    // Plan: toggle day
    const toggleDay = e.target.closest('[data-toggle-day]');
    if (toggleDay) {
      const dIdx = Number(toggleDay.dataset.toggleDay);
      openPlanDay = openPlanDay === dIdx ? null : dIdx;
      renderPlan();
    }

    // Plan: add exercise
    const addExDay = e.target.closest('[data-add-exercise-day]');
    if (addExDay) {
      startAddExercise(Number(addExDay.dataset.addExerciseDay));
    }

    // Plan: stepper (bumps every set's weight together, preserving pyramid shape)
    const stepBtn = e.target.closest('[data-step-weight]');
    if (stepBtn) {
      const entryId = stepBtn.dataset.stepWeight;
      const delta = Number(stepBtn.dataset.delta);
      for (let d = 1; d <= 7; d++) {
        const entry = (state.plan[d] || []).find((en) => en.id === entryId);
        if (entry) {
          entry.setTargets = entry.setTargets.map((st) => ({ ...st, weight: Math.max(0, round1(st.weight + delta)) }));
          break;
        }
      }
      saveState();
      renderPlan();
    }

    // Plan: edit entry
    const editEntryBtn = e.target.closest('[data-edit-entry]');
    if (editEntryBtn) openEditEntryModal(editEntryBtn.dataset.editEntry);

    // Modal: pick muscle
    const pickMuscle = e.target.closest('[data-pick-muscle]');
    if (pickMuscle && addFlow) {
      addFlow.muscle = pickMuscle.dataset.pickMuscle;
      addFlow.exerciseId = null;
      addFlow.creatingCustom = false;
      addFlow.setTargets = null;
      renderAddExerciseModal();
    }

    // Modal: pick exercise
    const pickEx = e.target.closest('[data-pick-exercise]');
    if (pickEx && addFlow) {
      addFlow.exerciseId = pickEx.dataset.pickExercise;
      addFlow.setTargets = null;
      renderAddExerciseModal();
    }

    // Modal: start custom exercise creation
    const startCustom = e.target.closest('[data-start-custom]');
    if (startCustom && addFlow) {
      addFlow.creatingCustom = true;
      renderAddExerciseModal();
    }

    // Modal: confirm custom exercise creation
    const confirmCustom = e.target.closest('[data-confirm-custom]');
    if (confirmCustom && addFlow) {
      const name = ($('#custom-ex-name').value || '').trim();
      if (!name) { toast('Give the exercise a name first.'); return; }
      const addedWeightOnly = $('#custom-ex-addedweight').checked;
      const id = 'custom-' + uid();
      const anchorId = ANCHOR_BY_MUSCLE[addFlow.muscle];
      const anchorThresholds = exerciseThresholds(anchorId);
      state.customExercises[id] = {
        id, name, muscle: addFlow.muscle,
        addedWeightOnly,
        thresholds: addedWeightOnly ? [0, 10, 25, 40, 60, 70, 80, 95] : [...anchorThresholds],
      };
      saveState();
      checkAchievements();
      addFlow.exerciseId = id;
      addFlow.creatingCustom = false;
      addFlow.setTargets = null;
      renderAddExerciseModal();
      toast(`${name} added to your library.`);
    }

    // Modal: add-exercise set row controls
    const addNewSet = e.target.closest('[data-add-newset]');
    if (addNewSet && addFlow) {
      syncNewSetTargetsFromDOM();
      const last = addFlow.setTargets[addFlow.setTargets.length - 1];
      addFlow.setTargets.push({ reps: last.reps, weight: last.weight });
      renderAddExerciseModal();
    }
    const removeNewSet = e.target.closest('[data-remove-newset]');
    if (removeNewSet && addFlow) {
      syncNewSetTargetsFromDOM();
      const idx = Number(removeNewSet.dataset.removeNewset);
      if (addFlow.setTargets.length > 1) addFlow.setTargets.splice(idx, 1);
      renderAddExerciseModal();
    }

    // Modal: confirm add to plan
    const confirmAdd = e.target.closest('[data-confirm-add]');
    if (confirmAdd && addFlow && addFlow.exerciseId) {
      syncNewSetTargetsFromDOM();
      const setTargets = addFlow.setTargets.map((st) => ({
        reps: Math.max(1, Number(st.reps) || 1),
        weight: Math.max(0, Number(st.weight) || 0),
      }));
      const entry = { id: uid(), exerciseId: addFlow.exerciseId, setTargets };
      state.plan[addFlow.dayIdx].push(entry);
      saveState();
      checkAchievements();
      openPlanDay = addFlow.dayIdx;
      closeModal();
      renderPlan();
      toast('Exercise added to plan.');
    }

    // Modal: edit-entry set row controls
    const addEditSet = e.target.closest('[data-add-editset]');
    if (addEditSet && editFlow) {
      syncEditSetTargetsFromDOM();
      const last = editFlow.setTargets[editFlow.setTargets.length - 1];
      editFlow.setTargets.push({ reps: last.reps, weight: last.weight });
      renderEditEntryModal();
    }
    const removeEditSet = e.target.closest('[data-remove-editset]');
    if (removeEditSet && editFlow) {
      syncEditSetTargetsFromDOM();
      const idx = Number(removeEditSet.dataset.removeEditset);
      if (editFlow.setTargets.length > 1) editFlow.setTargets.splice(idx, 1);
      renderEditEntryModal();
    }

    // Modal: save edited entry
    const saveEntry = e.target.closest('[data-save-entry]');
    if (saveEntry && editFlow) {
      syncEditSetTargetsFromDOM();
      const entryId = saveEntry.dataset.saveEntry;
      const newDay = Number($('#edit-day').value);
      const oldDay = editFlow.dayIdx;
      const idx = (state.plan[oldDay] || []).findIndex((en) => en.id === entryId);
      if (idx > -1) {
        const entry = state.plan[oldDay][idx];
        entry.setTargets = editFlow.setTargets.map((st) => ({
          reps: Math.max(1, Number(st.reps) || 1),
          weight: Math.max(0, Number(st.weight) || 0),
        }));
        if (newDay !== oldDay) {
          state.plan[oldDay] = state.plan[oldDay].filter((en) => en.id !== entryId);
          state.plan[newDay].push(entry);
          openPlanDay = newDay;
        }
        saveState();
        checkAchievements();
      }
      closeModal();
      renderPlan();
      toast('Plan updated.');
    }

    // Modal: remove entry
    const removeEntry = e.target.closest('[data-remove-entry]');
    if (removeEntry) {
      const entryId = removeEntry.dataset.removeEntry;
      for (let d = 1; d <= 7; d++) {
        state.plan[d] = (state.plan[d] || []).filter((en) => en.id !== entryId);
      }
      saveState();
      closeModal();
      renderPlan();
      toast('Removed from plan.');
    }

    // Settings: toggle threshold editor
    const toggleThreshold = e.target.closest('[data-toggle-threshold]');
    if (toggleThreshold) {
      const id = toggleThreshold.dataset.toggleThreshold;
      openThresholdId = openThresholdId === id ? null : id;
      renderSettings();
    }

    // Settings: export / import / reset
    if (e.target.id === 'btn-export' || e.target.id === 'btn-backup') exportBackup();
    if (e.target.id === 'btn-import') $('#file-import').click();
    if (e.target.id === 'btn-reset') {
      if (confirm('This deletes your plan, logs, PRs, and ranks from this device. This cannot be undone. Continue?')) {
        state = freshState();
        saveState();
        renderActiveScreen();
        toast('All data reset.');
      }
    }
  });

  // Header backup shortcut always exports (quick access)
  $('#btn-backup').addEventListener('click', exportBackup);

  $('#file-import').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) importBackup(file);
    e.target.value = '';
  });

  // Global input delegation (today set inputs, threshold inputs)
  document.addEventListener('input', (e) => {
    const setInput = e.target.closest('[data-entry]');
    if (setInput) {
      const entryId = setInput.dataset.entry;
      const setIdx = Number(setInput.dataset.set);
      const field = setInput.dataset.field;
      const log = state.logs[todayISO()];
      if (log && log.entries[entryId]) {
        log.entries[entryId].sets[setIdx][field] = Number(setInput.value) || 0;
        saveState();
      }
    }

    const thresholdInput = e.target.closest('[data-threshold-ex]');
    if (thresholdInput) {
      const exId = thresholdInput.dataset.thresholdEx;
      const idx = Number(thresholdInput.dataset.thresholdIdx);
      const current = [...exerciseThresholds(exId)];
      current[idx] = Number(thresholdInput.value) || 0;
      state.thresholdOverrides[exId] = current;
      saveState();
    }
  });
}

/* --------------------------------------------------------------------- */
/* PWA / SERVICE WORKER                                                   */
/* --------------------------------------------------------------------- */

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && location.hostname !== 'localhost') return;
  navigator.serviceWorker.register('service-worker.js').catch(() => {});
  // When a new service worker takes control (i.e. an update was installed), reload once
  // so the fresh code actually takes effect immediately instead of needing a manual
  // reload. The reloading flag guards against a refresh loop.
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloading) return;
    reloading = true;
    location.reload();
  });
}

/* --------------------------------------------------------------------- */
/* INIT                                                                   */
/* --------------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', () => {
  state = loadState();
  bindEvents();
  switchScreen('today');
  checkAchievements();
  registerServiceWorker();
});
