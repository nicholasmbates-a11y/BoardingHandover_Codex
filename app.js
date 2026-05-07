"use strict";

const STORE_KEY = "boardingHouseTool.v1";
const OLD_KEYS = ["boardingHouseTool.demo.v1"];

const NAV_ITEMS = [
  ["home", "Home / Duty Dashboard"],
  ["pupils", "Pupils"],
  ["handover", "Handover"],
  ["followups", "Follow-Ups"],
  ["behaviour", "Behaviour & Rewards"],
  ["achievements", "Achievements"],
  ["calendar", "Calendar"],
  ["rota", "Staff Rota"],
  ["maintenance", "Maintenance / Operations"],
  ["contacts", "Contact Log"],
  ["student", "Student View / Display"],
  ["ai", "AI Drafting Prompts"],
  ["exports", "Exports / Summaries"],
  ["settings", "Settings"]
];

const HANDOVER_CATEGORIES = [
  "wellbeing note",
  "concern to keep an eye on",
  "action required",
  "behaviour / standards",
  "positive / shout-out",
  "parent / school contact",
  "medical awareness note",
  "house operations / maintenance",
  "weekend / calendar note",
  "general house notice"
];

const PRIORITIES = ["For awareness", "Needs attention", "Priority"];
const TARGET_TYPES = ["pupil", "group", "wholeHouse"];
const NOTE_STATUSES = ["Open", "Resolved / closed"];
const TASK_STATUSES = ["Open", "In progress", "Done"];
const VISIBILITY = ["Staff-only", "Public / student-facing"];
const SENSITIVITY = ["Safe to include", "Check before including", "Do not include"];
const ENTRY_KINDS = ["Positive", "Concern"];
const ACHIEVEMENT_CATEGORIES = [
  "academic success",
  "sport",
  "music/drama/art",
  "service/leadership",
  "kindness/community contribution",
  "external achievement",
  "university/application milestone",
  "other"
];
const MAINTENANCE_CATEGORIES = [
  "room/area repair",
  "cleaning",
  "furniture",
  "IT/equipment",
  "laundry",
  "kitchen/common room",
  "health and safety",
  "other"
];
const MAINTENANCE_STATUSES = ["Open", "Reported", "In progress", "Fixed", "Follow-up needed", "Closed / no further action"];
const CONTACT_TYPES = [
  "parent email",
  "parent phone call",
  "parent meeting",
  "tutor contacted",
  "Head of Year contacted",
  "medical centre contacted",
  "boarding leadership contacted",
  "other school contact",
  "other"
];
const ROOM_AREA_TYPES = ["room", "corridor", "common room", "kitchen", "laundry", "bathroom", "study space", "office", "outdoor", "other"];
const CALENDAR_TYPES = [
  "house event",
  "room check",
  "birthday",
  "parent contact reminder",
  "pupil follow-up",
  "staff duty note",
  "maintenance follow-up",
  "weekend activity",
  "deadline / important date"
];
const RECURRENCE_OPTIONS = ["one-off", "daily", "weekly", "fortnightly", "monthly"];
const DUTY_TYPES = ["weekday duty", "weekend duty", "overnight", "cover", "other"];
const SUGGESTION_CATEGORIES = [
  "house improvement idea",
  "weekend activity suggestion",
  "food/snack suggestion",
  "wellbeing/worries box",
  "maintenance issue",
  "shout-out nomination",
  "general feedback"
];
const SUGGESTION_STATUSES = ["New", "Reviewed", "Actioned", "Not possible"];
const DISPLAY_ITEM_TYPES = [
  "shout-out",
  "birthday",
  "upcoming event",
  "achievement",
  "weekend activity",
  "photo prompt",
  "you said / we did",
  "general"
];
const AI_PROMPT_MODES = ["Email / update", "Weekly bulletin"];
const AI_EMAIL_TEMPLATES = [
  "positive boarding update",
  "room standards concern",
  "missed expectation / behaviour concern",
  "wellbeing check-in",
  "follow-up after parent phone call",
  "weekend arrangement reminder",
  "activity / house event reminder",
  "general parent update",
  "tutor / Head of Year update",
  "medical centre update"
];
const AI_AUDIENCES = ["parents", "internal staff"];
const AI_TONES = [
  "warm and reassuring",
  "professional and factual",
  "supportive but concerned",
  "firm but fair",
  "brief reminder",
  "celebratory / positive"
];
const AI_DATE_RANGES = ["today", "this week", "last 7 days", "custom"];
const AI_COPY_WARNING = "Please check that only appropriate information is included before pasting this into an external AI tool.";

const DEFAULT_CATEGORIES = {
  handover: HANDOVER_CATEGORIES,
  positive: [
    "shout-out",
    "kindness/community contribution",
    "leadership",
    "helped staff",
    "academic effort",
    "house event contribution",
    "improved room standards",
    "other positive"
  ],
  concern: [
    "missed expectation",
    "poor room standards",
    "repeated reminder",
    "poor conduct",
    "late to house routine",
    "common room/kitchen issue",
    "concern to keep an eye on",
    "other concern"
  ],
  achievement: ACHIEVEMENT_CATEGORIES,
  maintenance: MAINTENANCE_CATEGORIES,
  contact: CONTACT_TYPES,
  calendar: CALENDAR_TYPES,
  suggestion: SUGGESTION_CATEGORIES,
  display: DISPLAY_ITEM_TYPES
};

const DEFAULT_POINTS = {
  smallPositive: 1,
  strongContribution: 2,
  exceptionalContribution: 3,
  minorConcern: -1,
  repeatedConcern: -2,
  seriousConcern: -3
};

const app = document.querySelector("#app");
const nav = document.querySelector("#mainNav");
const houseTitle = document.querySelector("#houseTitle");
const activeStaffSelect = document.querySelector("#activeStaff");
const themeToggle = document.querySelector("#themeToggle");
const quickAddButton = document.querySelector("#quickAddButton");
const dialog = document.querySelector("#entryDialog");
const dialogForm = document.querySelector("#entryForm");
const dialogFields = document.querySelector("#dialogFields");
const dialogTitle = document.querySelector("#dialogTitle");
const dialogKicker = document.querySelector("#dialogKicker");

let state = loadState();
let activeSection = location.hash.replace("#", "") || "home";
let selectedPupilId = "";
const includeArchived = {};

function defaultState() {
  return {
    settings: {
      houseName: "Boarding House",
      currentStaffId: "",
      darkMode: false,
      demoDataLoaded: false,
      pointDefaults: { ...DEFAULT_POINTS },
      categories: { ...DEFAULT_CATEGORIES },
      backupReminderFrequencyDays: 7,
      lastBackupExportedAt: "",
      activeTermId: ""
    },
    pupils: [],
    staff: [],
    terms: [],
    roomsAreas: defaultRoomAreas(),
    handoverNotes: [],
    followUpTasks: [],
    behaviourRewards: [],
    achievements: [],
    calendarItems: [],
    dutyRota: [],
    maintenanceItems: [],
    contactLogs: [],
    studentSuggestions: [],
    displayItems: [],
    dailyBriefingNotes: [],
    backupMeta: {
      lastBackupExportedAt: "",
      lastBackupImportedAt: "",
      backupReminderDismissedUntil: "",
      lastTermSummaryPreparedAt: "",
      lastTermSummaryPreparedForTermId: "",
      lastArchivedTermAt: ""
    }
  };
}

function defaultRoomAreas() {
  return [
    ["Individual rooms", "room"],
    ["Corridors", "corridor"],
    ["Common room", "common room"],
    ["Kitchen", "kitchen"],
    ["Laundry", "laundry"],
    ["Bathrooms", "bathroom"],
    ["Study spaces", "study space"],
    ["Office", "office"],
    ["Outdoor areas", "outdoor"]
  ].map(([name, type]) => ({
    id: uid("area"),
    name,
    type,
    notes: "",
    active: true
  }));
}

function loadState() {
  const saved = readJson(STORE_KEY);
  const source = saved || OLD_KEYS.map(readJson).find(Boolean) || {};
  const migrated = migrateState(source);
  return mergeState(defaultState(), migrated);
}

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key) || "null");
  } catch {
    return null;
  }
}

function migrateState(source) {
  if (!source || typeof source !== "object") return {};
  const copy = { ...source };
  if (Array.isArray(copy.handover) && !copy.handoverNotes) copy.handoverNotes = copy.handover;
  if (Array.isArray(copy.followups) && !copy.followUpTasks) copy.followUpTasks = copy.followups;
  if (Array.isArray(copy.behaviour) && !copy.behaviourRewards) copy.behaviourRewards = copy.behaviour;
  if (Array.isArray(copy.calendar) && !copy.calendarItems) copy.calendarItems = copy.calendar;
  if (Array.isArray(copy.rota) && !copy.dutyRota) copy.dutyRota = copy.rota;
  if (Array.isArray(copy.maintenance) && !copy.maintenanceItems) copy.maintenanceItems = copy.maintenance;
  if (Array.isArray(copy.contacts) && !copy.contactLogs) copy.contactLogs = copy.contacts;
  if (Array.isArray(copy.suggestions) && !copy.studentSuggestions) copy.studentSuggestions = copy.suggestions;
  if (copy.dailyNotes && !copy.dailyBriefingNotes) {
    copy.dailyBriefingNotes = Object.entries(copy.dailyNotes).map(([date, note]) => ({
      id: uid("briefing"),
      date,
      note,
      createdAt: nowIso(),
      updatedAt: nowIso(),
      createdByStaffId: copy.settings?.currentStaffId || copy.settings?.activeStaffId || ""
    }));
  }
  if (copy.settings) {
    copy.settings.currentStaffId = copy.settings.currentStaffId || copy.settings.activeStaffId || "";
    copy.settings.darkMode = Boolean(copy.settings.darkMode || copy.settings.eveningMode);
    copy.settings.lastBackupExportedAt = copy.settings.lastBackupExportedAt || copy.settings.lastBackupAt || "";
    copy.settings.backupReminderFrequencyDays = copy.settings.backupReminderFrequencyDays || copy.settings.backupReminderDays || 7;
  }
  copy.backupMeta = {
    lastBackupExportedAt: copy.backupMeta?.lastBackupExportedAt || copy.settings?.lastBackupExportedAt || "",
    lastBackupImportedAt: copy.backupMeta?.lastBackupImportedAt || "",
    backupReminderDismissedUntil: copy.backupMeta?.backupReminderDismissedUntil || "",
    lastTermSummaryPreparedAt: copy.backupMeta?.lastTermSummaryPreparedAt || "",
    lastTermSummaryPreparedForTermId: copy.backupMeta?.lastTermSummaryPreparedForTermId || "",
    lastArchivedTermAt: copy.backupMeta?.lastArchivedTermAt || ""
  };
  copy.pupils = normalisePupils(copy.pupils);
  copy.staff = normaliseStaff(copy.staff);
  copy.roomsAreas = normaliseRoomAreas(copy.roomsAreas || copy.areas);
  copy.handoverNotes = normaliseHandoverNotes(copy.handoverNotes, copy.pupils);
  copy.followUpTasks = normaliseFollowUpTasks(copy.followUpTasks, copy.pupils);
  copy.behaviourRewards = normaliseBehaviourRewards(copy.behaviourRewards);
  copy.achievements = normaliseAchievements(copy.achievements);
  copy.calendarItems = normaliseCalendarItems(copy.calendarItems);
  copy.dutyRota = normaliseDutyRota(copy.dutyRota);
  copy.maintenanceItems = normaliseMaintenanceItems(copy.maintenanceItems, copy.roomsAreas);
  copy.contactLogs = normaliseContactLogs(copy.contactLogs);
  copy.studentSuggestions = normaliseStudentSuggestions(copy.studentSuggestions);
  copy.displayItems = normaliseDisplayItems(copy.displayItems);
  return copy;
}

function normalisePupils(pupils = []) {
  return Array.isArray(pupils) ? pupils.map((pupil) => ({
    ...pupil,
    roomCorridor: pupil.roomCorridor || pupil.room || "",
    active: pupil.active !== false
  })) : [];
}

function normaliseStaff(staff = []) {
  return Array.isArray(staff) ? staff.map((member) => ({
    ...member,
    active: member.active !== false
  })) : [];
}

function normaliseRoomAreas(areas = []) {
  if (!Array.isArray(areas) || !areas.length) return defaultRoomAreas();
  return areas.map((area) => typeof area === "string" ? ({
    id: uid("area"),
    name: area,
    type: "other",
    notes: "",
    active: true
  }) : {
    ...area,
    name: area.name || area.locationText || "Unnamed area",
    type: area.type || "other",
    notes: area.notes || "",
    active: area.active !== false
  });
}

function normaliseHandoverNotes(notes = [], pupils = []) {
  return Array.isArray(notes) ? notes.map((note) => {
    const target = deriveTarget(note, pupils);
    return {
      ...note,
      targetType: note.targetType || target.targetType,
      pupilId: note.pupilId || target.pupilId,
      groupName: note.groupName || target.groupName,
      status: note.status || "Open",
      priority: note.priority || "For awareness",
      visibility: note.visibility || note.publicStatus || "Staff-only",
      publicExpiryDate: note.publicExpiryDate || note.publicExpiry || "",
      sensitivity: note.sensitivity || note.privacy || "Check before including",
      loggedElsewhereWhere: note.loggedElsewhereWhere || note.loggedWhere || "",
      createdByStaffId: note.createdByStaffId || note.staffId || "",
      archived: Boolean(note.archived)
    };
  }) : [];
}

function normaliseFollowUpTasks(tasks = [], pupils = []) {
  return Array.isArray(tasks) ? tasks.map((task) => {
    const target = deriveTarget(task, pupils);
    return {
      ...task,
      targetType: task.targetType || target.targetType,
      pupilId: task.pupilId || target.pupilId,
      groupName: task.groupName || target.groupName,
      assignedToStaffId: task.assignedToStaffId || task.assignedTo || "",
      status: task.status || "Open",
      priority: task.priority || "For awareness",
      sourceType: task.sourceType || (task.sourceId ? "handover" : "manual"),
      createdByStaffId: task.createdByStaffId || task.staffId || "",
      archived: Boolean(task.archived)
    };
  }) : [];
}

function normaliseBehaviourRewards(entries = []) {
  return Array.isArray(entries) ? entries.map((entry) => ({
    ...entry,
    entryKind: entry.entryKind || entry.kind || "Positive",
    pupilId: entry.pupilId || "",
    points: Number(entry.points || 0),
    visibility: entry.visibility || entry.publicStatus || "Staff-only",
    publicExpiryDate: entry.publicExpiryDate || entry.publicExpiry || "",
    sensitivity: entry.sensitivity || entry.privacy || "Check before including",
    createdByStaffId: entry.createdByStaffId || entry.staffId || "",
    archived: Boolean(entry.archived)
  })) : [];
}

function normaliseAchievements(entries = []) {
  return Array.isArray(entries) ? entries.map((entry) => ({
    ...entry,
    includeInBulletin: Boolean(entry.includeInBulletin || entry.includeBulletin),
    includeInShoutOuts: Boolean(entry.includeInShoutOuts || entry.includeShoutOut),
    visibility: entry.visibility || entry.publicStatus || "Staff-only",
    publicExpiryDate: entry.publicExpiryDate || entry.publicExpiry || "",
    sensitivity: entry.sensitivity || entry.privacy || "Safe to include",
    createdByStaffId: entry.createdByStaffId || entry.staffId || "",
    archived: Boolean(entry.archived)
  })) : [];
}

function normaliseMaintenanceItems(items = [], areas = []) {
  return Array.isArray(items) ? items.map((item) => {
    const area = areas.find((entry) => entry.id === item.locationRoomAreaId || entry.name === item.location || entry.name === item.locationText);
    return {
      ...item,
      locationRoomAreaId: item.locationRoomAreaId || area?.id || "",
      locationText: item.locationText || item.location || area?.name || "",
      status: item.status || "Open",
      visibility: item.visibility || "Staff-only",
      publicExpiryDate: item.publicExpiryDate || "",
      sensitivity: item.sensitivity || "Safe to include",
      createdByStaffId: item.createdByStaffId || item.staffId || "",
      archived: Boolean(item.archived)
    };
  }) : [];
}

function normaliseContactLogs(entries = []) {
  return Array.isArray(entries) ? entries.map((entry) => ({
    ...entry,
    contactType: entry.contactType || entry.type || "parent email",
    sensitivity: entry.sensitivity || entry.privacy || "Check before including",
    createdByStaffId: entry.createdByStaffId || entry.staffId || "",
    archived: Boolean(entry.archived)
  })) : [];
}

function normaliseCalendarItems(items = []) {
  return Array.isArray(items) ? items.map((item) => ({
    ...item,
    title: item.title || item.name || "Untitled calendar item",
    type: item.type || item.itemType || "house event",
    date: item.date || item.startDate || String(item.startDateTime || item.createdAt || today()).slice(0, 10),
    time: item.time || (item.startDateTime?.includes("T") ? item.startDateTime.slice(11, 16) : ""),
    linkedPupilId: item.linkedPupilId || item.pupilId || "",
    linkedStaffId: item.linkedStaffId || item.staffId || "",
    linkedRoomAreaId: item.linkedRoomAreaId || item.roomAreaId || "",
    notes: item.notes || item.note || "",
    recurrence: item.recurrence || item.repeat || "one-off",
    recurrenceEndDate: item.recurrenceEndDate || item.repeatEndDate || "",
    visibility: item.visibility || "Staff-only",
    publicExpiryDate: item.publicExpiryDate || "",
    sensitivity: item.sensitivity || "Check before including",
    createdByStaffId: item.createdByStaffId || item.staffId || "",
    archived: Boolean(item.archived)
  })) : [];
}

function normaliseDutyRota(entries = []) {
  return Array.isArray(entries) ? entries.map((entry) => ({
    ...entry,
    date: entry.date || entry.dutyDate || String(entry.createdAt || today()).slice(0, 10),
    staffId: entry.staffId || entry.linkedStaffId || entry.assignedToStaffId || "",
    dutyType: entry.dutyType || entry.type || "weekday duty",
    notes: entry.notes || entry.note || "",
    createdByStaffId: entry.createdByStaffId || "",
    archived: Boolean(entry.archived)
  })) : [];
}

function normaliseStudentSuggestions(entries = []) {
  return Array.isArray(entries) ? entries.map((entry) => ({
    ...entry,
    category: entry.category || "general feedback",
    message: entry.message || entry.text || "",
    status: entry.status || "New",
    convertedToType: entry.convertedToType || "",
    convertedToId: entry.convertedToId || "",
    publicYouSaidWeDid: Boolean(entry.publicYouSaidWeDid),
    publicResponse: entry.publicResponse || "",
    archived: Boolean(entry.archived)
  })) : [];
}

function normaliseDisplayItems(entries = []) {
  return Array.isArray(entries) ? entries.map((entry) => ({
    ...entry,
    title: entry.title || "Display item",
    body: entry.body || entry.message || "",
    type: entry.type || "general",
    sourceType: entry.sourceType || "",
    sourceId: entry.sourceId || "",
    visibility: entry.visibility || "Staff-only",
    publicExpiryDate: entry.publicExpiryDate || "",
    approved: Boolean(entry.approved),
    createdByStaffId: entry.createdByStaffId || entry.staffId || "",
    archived: Boolean(entry.archived)
  })) : [];
}

function deriveTarget(record, pupils = []) {
  if (record.targetType) {
    return {
      targetType: record.targetType,
      pupilId: record.pupilId || "",
      groupName: record.groupName || ""
    };
  }
  const scope = record.scope || "";
  const pupil = pupils.find((item) => item.id === scope || item.name === scope);
  if (pupil) return { targetType: "pupil", pupilId: pupil.id, groupName: "" };
  if (!scope || String(scope).toLowerCase() === "whole house") return { targetType: "wholeHouse", pupilId: "", groupName: "" };
  return { targetType: "group", pupilId: "", groupName: scope };
}

function mergeState(base, saved) {
  Object.entries(saved || {}).forEach(([key, value]) => {
    if (Array.isArray(base[key])) {
      base[key] = Array.isArray(value) ? value : base[key];
    } else if (value && typeof value === "object" && !Array.isArray(value) && base[key]) {
      base[key] = mergeState(base[key], value);
    } else if (key in base) {
      base[key] = value;
    }
  });
  return base;
}

function saveState() {
  localStorage.setItem(STORE_KEY, JSON.stringify(state));
  updateShell();
}

function ensureStarterStaff() {
  if (state.staff.length) return;
  const staff = withStamps({
    id: uid("staff"),
    name: "House Staff",
    role: "Boarding staff",
    usualDutyNotes: "",
    contactNote: "",
    active: true
  }, false);
  state.staff.push(staff);
  state.settings.currentStaffId = staff.id;
  saveState();
}

function uid(prefix) {
  if (window.crypto?.randomUUID) return `${prefix}_${window.crypto.randomUUID()}`;
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

function nowIso() {
  return new Date().toISOString();
}

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function today() {
  return localDateKey(new Date());
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#039;"
  })[char]);
}

function prettyDate(value) {
  if (!value) return "No date";
  const date = value.includes("T") ? new Date(value) : new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function prettyDateTime(value) {
  if (!value) return "No date/time";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function currentStaffId() {
  return state.settings.currentStaffId || state.staff.find((staff) => staff.active !== false)?.id || "";
}

function currentStaff() {
  return getStaff(currentStaffId());
}

function getStaff(id) {
  return state.staff.find((staff) => staff.id === id) || {};
}

function getPupil(id) {
  return state.pupils.find((pupil) => pupil.id === id) || {};
}

function pupilLabel(id) {
  return getPupil(id).name || "";
}

function staffLabel(id) {
  return getStaff(id).name || "Unassigned";
}

function withStamps(record, staffTagged = true) {
  const stamped = {
    ...record,
    id: record.id || uid("entry"),
    createdAt: record.createdAt || nowIso(),
    updatedAt: nowIso()
  };
  if (staffTagged) stamped.createdByStaffId = record.createdByStaffId || currentStaffId();
  return stamped;
}

function isActive(record) {
  return record.active !== false;
}

function recordDate(record) {
  return String(record.createdAt || record.dateReported || record.dueDate || "").slice(0, 10);
}

function weekStart() {
  const date = new Date();
  const day = date.getDay() || 7;
  date.setDate(date.getDate() - day + 1);
  return localDateKey(date);
}

function activeTermRange() {
  const active = state.terms.find((term) => term.id === state.settings.activeTermId) || state.terms.find((term) => term.archived !== true);
  return {
    start: active?.startDate || "1900-01-01",
    end: active?.endDate || "9999-12-31"
  };
}

function activeTerm() {
  return state.terms.find((term) => term.id === state.settings.activeTermId) || state.terms.find((term) => term.archived !== true) || null;
}

function archiveTag(record) {
  return record?.archived ? { text: "Archived", className: "warn" } : "";
}

function visibleForSection(items, section) {
  return includeArchived[section] ? items : items.filter((item) => item.archived !== true);
}

function includeArchivedControl(section) {
  const text = includeArchived[section] ? "Hide Archived" : "Include Archived";
  return `<button data-toggle-archived="${section}">${text}</button>`;
}

function inDateRange(date, start, end) {
  if (!date) return false;
  return date >= start && date <= end;
}

function behaviourForPupil(pupilId) {
  return state.behaviourRewards.filter((entry) => entry.pupilId === pupilId && entry.archived !== true);
}

function behaviourForPupilHistory(pupilId) {
  return state.behaviourRewards.filter((entry) => entry.pupilId === pupilId);
}

function pointsForPupil(pupilId) {
  const week = weekStart();
  const term = activeTermRange();
  const entries = behaviourForPupil(pupilId);
  const sum = (items) => items.reduce((total, item) => total + Number(item.points || 0), 0);
  const termEntries = entries.filter((entry) => inDateRange(recordDate(entry), term.start, term.end));
  return {
    week: sum(entries.filter((entry) => inDateRange(recordDate(entry), week, today()))),
    term: sum(termEntries),
    positive: sum(termEntries.filter((entry) => Number(entry.points || 0) > 0)),
    concern: sum(termEntries.filter((entry) => Number(entry.points || 0) < 0)),
    positiveCount: termEntries.filter((entry) => entry.entryKind === "Positive").length,
    concernCount: termEntries.filter((entry) => entry.entryKind === "Concern").length
  };
}

function defaultPointsFor(kind, category) {
  const defaults = state.settings.pointDefaults || DEFAULT_POINTS;
  if (kind === "Concern") {
    if (category === "repeated reminder" || category === "poor room standards") return defaults.repeatedConcern ?? -2;
    if (category === "poor conduct") return defaults.seriousConcern ?? -3;
    return defaults.minorConcern ?? -1;
  }
  if (["leadership", "kindness/community contribution", "helped staff"].includes(category)) return defaults.strongContribution ?? 2;
  if (category === "house event contribution") return defaults.exceptionalContribution ?? 3;
  return defaults.smallPositive ?? 1;
}

function roomAreaName(id, fallback = "") {
  return state.roomsAreas.find((area) => area.id === id)?.name || fallback || "No area set";
}

function unresolvedMaintenance() {
  return state.maintenanceItems.filter((item) => !["Fixed", "Closed / no further action"].includes(item.status) && item.archived !== true);
}

function addDays(dateString, days) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + days);
  return localDateKey(date);
}

function dateKey(value) {
  return String(value || "").slice(0, 10);
}

function isWeekendDate(dateString) {
  const day = new Date(`${dateString}T00:00:00`).getDay();
  return day === 0 || day === 6;
}

function weekendRange(from = today()) {
  const start = new Date(`${from}T00:00:00`);
  const day = start.getDay();
  const saturdayOffset = day === 6 ? 0 : day === 0 ? -1 : 6 - day;
  const saturday = addDays(from, saturdayOffset);
  return [saturday, addDays(saturday, 1)];
}

function calendarOccurrences(startDate = today(), endDate = addDays(today(), 14), includeArchivedItems = false) {
  const occurrences = [];
  state.calendarItems.filter((item) => includeArchivedItems || item.archived !== true).forEach((item) => {
    const recurrence = item.recurrence || "one-off";
    const stop = item.recurrenceEndDate && item.recurrenceEndDate < endDate ? item.recurrenceEndDate : endDate;
    let date = item.date || dateKey(item.createdAt);
    if (!date) return;
    if (recurrence === "one-off") {
      if (date >= startDate && date <= endDate) occurrences.push({ ...item, occurrenceDate: date });
      return;
    }
    let guard = 0;
    while (date < startDate && guard < 10000) {
      date = nextRecurringDate(date, recurrence);
      guard += 1;
      if (!date) return;
    }
    guard = 0;
    while (date <= stop && guard < 500) {
      if (date >= startDate) occurrences.push({ ...item, occurrenceDate: date });
      date = nextRecurringDate(date, recurrence);
      guard += 1;
      if (!date) break;
    }
  });
  return occurrences.sort(sortCalendar);
}

function nextRecurringDate(dateString, recurrence) {
  if (recurrence === "daily") return addDays(dateString, 1);
  if (recurrence === "weekly") return addDays(dateString, 7);
  if (recurrence === "fortnightly") return addDays(dateString, 14);
  if (recurrence === "monthly") {
    const date = new Date(`${dateString}T00:00:00`);
    date.setMonth(date.getMonth() + 1);
    return localDateKey(date);
  }
  return "";
}

function todayDutyItems() {
  return state.dutyRota.filter((entry) => entry.archived !== true && entry.date === today()).sort(sortRota);
}

function tomorrowDutyItems() {
  const tomorrow = addDays(today(), 1);
  return state.dutyRota.filter((entry) => entry.archived !== true && entry.date === tomorrow).sort(sortRota);
}

function weekendDutyItems() {
  const [saturday, sunday] = weekendRange();
  return state.dutyRota.filter((entry) => entry.archived !== true && entry.date >= saturday && entry.date <= sunday).sort(sortRota);
}

function overdueFollowUps() {
  return state.followUpTasks.filter((task) => task.archived !== true && task.status !== "Done" && task.dueDate && task.dueDate < today()).sort(sortTasks);
}

function isPublicVisible(record, requireApproval = false) {
  if (!record || record.archived === true) return false;
  if (record.visibility !== "Public / student-facing") return false;
  if (record.publicExpiryDate && record.publicExpiryDate < today()) return false;
  if (record.sensitivity && record.sensitivity !== "Safe to include") return false;
  if (requireApproval && record.approved !== true) return false;
  return true;
}

function publicDisplayEntries() {
  const displayItems = state.displayItems
    .filter((item) => isPublicVisible(item, true))
    .map((item) => ({
      id: item.id,
      type: item.type || "general",
      title: item.title,
      body: item.body,
      date: item.createdAt,
      source: "display"
    }));
  const achievements = state.achievements
    .filter((item) => isPublicVisible(item) && item.visibility === "Public / student-facing")
    .map((item) => ({
      id: item.id,
      type: "achievement",
      title: item.title,
      body: [pupilLabel(item.pupilId), item.note].filter(Boolean).join(" - "),
      date: item.createdAt,
      source: "achievement"
    }));
  const shoutOuts = state.behaviourRewards
    .filter((item) => item.entryKind === "Positive" && isPublicVisible(item))
    .map((item) => ({
      id: item.id,
      type: "shout-out",
      title: pupilLabel(item.pupilId) || "House shout-out",
      body: item.note,
      date: item.createdAt,
      source: "positive"
    }));
  const calendar = calendarOccurrences(today(), addDays(today(), 21))
    .filter((item) => isPublicVisible(item) && publicCalendarType(item.type))
    .map((item) => ({
      id: `${item.id}:${item.occurrenceDate || item.date}`,
      type: item.type === "weekend activity" ? "weekend activity" : item.type === "birthday" ? "birthday" : "upcoming event",
      title: item.title,
      body: `${prettyDate(item.occurrenceDate || item.date)}${item.time ? ` at ${item.time}` : ""}${item.notes ? ` - ${item.notes}` : ""}`,
      date: `${item.occurrenceDate || item.date}T${item.time || "00:00"}`,
      source: "calendar"
    }));
  return [...displayItems, ...achievements, ...shoutOuts, ...calendar]
    .filter((item) => item.title || item.body)
    .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
}

function publicCalendarType(type) {
  return ["house event", "birthday", "weekend activity", "deadline / important date"].includes(type);
}

function publicSuggestionLabel(category) {
  if (category === "maintenance issue") return "house repair or area idea";
  return category;
}

function aiDefaultConfig() {
  return {
    mode: "Email / update",
    template: "positive boarding update",
    audience: "parents",
    tone: "warm and reassuring",
    dateRange: "this week",
    startDate: weekStart(),
    endDate: today(),
    pupilId: "",
    keyPoints: ""
  };
}

function aiCurrentConfig() {
  const defaults = aiDefaultConfig();
  return {
    mode: document.querySelector("[name='aiMode']")?.value || defaults.mode,
    template: document.querySelector("[name='aiTemplate']")?.value || defaults.template,
    audience: document.querySelector("[name='aiAudience']")?.value || defaults.audience,
    tone: document.querySelector("[name='aiTone']")?.value || defaults.tone,
    dateRange: document.querySelector("[name='aiDateRange']")?.value || defaults.dateRange,
    startDate: document.querySelector("[name='aiStartDate']")?.value || defaults.startDate,
    endDate: document.querySelector("[name='aiEndDate']")?.value || defaults.endDate,
    pupilId: document.querySelector("[name='aiPupilId']")?.value || "",
    keyPoints: document.querySelector("#aiKeyPoints")?.value.trim() || ""
  };
}

function aiDateRange(config = aiCurrentConfig()) {
  if (config.dateRange === "today") return { start: today(), end: today() };
  if (config.dateRange === "last 7 days") return { start: addDays(today(), -6), end: today() };
  if (config.dateRange === "custom") {
    return {
      start: config.startDate || today(),
      end: config.endDate || config.startDate || today()
    };
  }
  return { start: weekStart(), end: today() };
}

function aiSensitivityState(record = {}) {
  if (record.sensitivity === "Do not include") return "excluded";
  if (record.sensitivity === "Check before including") return "check";
  return "safe";
}

function aiManualSelectionRecord(record = {}) {
  if (record.sensitivity === "Do not include") return record;
  return { ...record, sensitivity: "Check before including" };
}

function aiCandidateItems(config = aiCurrentConfig()) {
  const range = aiDateRange(config);
  const isBulletin = config.mode === "Weekly bulletin";
  const isInternal = config.audience === "internal staff";
  const candidates = [];
  const addCandidate = (group, id, title, text, record = {}, options = {}) => {
    if (!text && !title) return;
    const sensitivity = aiSensitivityState(record);
    if (sensitivity === "excluded") return;
    if (config.pupilId && options.pupilId && options.pupilId !== config.pupilId) return;
    if (options.date && !inDateRange(options.date, range.start, range.end)) return;
    const checked = sensitivity === "safe" && options.defaultChecked !== false;
    candidates.push({
      group,
      id,
      title,
      text,
      sensitivity,
      checked,
      date: options.date || "",
      sourceType: options.sourceType || ""
    });
  };

  if (config.keyPoints) {
    addCandidate("staff-written key points", "key-points", "Staff-written key points", config.keyPoints, { sensitivity: "Safe to include" });
  }

  if (config.pupilId && !isBulletin) {
    const pupil = getPupil(config.pupilId);
    if (pupil.id) {
      addCandidate(
        "pupil details",
        `pupil:${pupil.id}`,
        pupil.name,
        [
          pupil.yearGroup,
          pupil.boardingType,
          pupil.roomCorridor,
          pupil.houseRole
        ].filter(Boolean).join(" | "),
        { sensitivity: "Safe to include" },
        { pupilId: pupil.id }
      );
    }
  }

  state.behaviourRewards.filter((entry) => entry.archived !== true).forEach((entry) => {
    const entryDate = recordDate(entry);
    if (entry.entryKind === "Positive") {
      if (isBulletin && !isPublicVisible(entry)) return;
      addCandidate(
        "recent positives",
        `positive:${entry.id}`,
        pupilLabel(entry.pupilId) || "Positive",
        entry.note,
        entry,
        { date: entryDate, pupilId: entry.pupilId, sourceType: "positive" }
      );
    } else if (!isBulletin) {
      addCandidate(
        "recent concerns",
        `concern:${entry.id}`,
        pupilLabel(entry.pupilId) || "Concern",
        entry.note,
        aiManualSelectionRecord(entry),
        { date: entryDate, pupilId: entry.pupilId, sourceType: "concern", defaultChecked: false }
      );
    }
  });

  if (!isBulletin) {
    state.followUpTasks.filter((task) => task.archived !== true).forEach((task) => {
      addCandidate(
        "recent follow-ups",
        `followup:${task.id}`,
        scopeText(task),
        `${task.task} (${task.status}, due ${prettyDate(task.dueDate)})`,
        aiManualSelectionRecord(task),
        { date: task.dueDate || recordDate(task), pupilId: task.pupilId, defaultChecked: false }
      );
    });

    state.contactLogs.filter((entry) => entry.archived !== true).forEach((entry) => {
      if (!isInternal && entry.loggedElsewhere) return;
      addCandidate(
        "contact summaries",
        `contact:${entry.id}`,
        pupilLabel(entry.pupilId) || entry.contactType,
        `${entry.contactType}: ${entry.summary}`,
        aiManualSelectionRecord(entry),
        { date: recordDate(entry), pupilId: entry.pupilId, defaultChecked: false }
      );
    });
  }

  state.achievements.filter((entry) => entry.archived !== true).forEach((entry) => {
    if (isBulletin && !isPublicVisible(entry)) return;
    addCandidate(
      "achievements",
      `achievement:${entry.id}`,
      entry.title,
      [pupilLabel(entry.pupilId), entry.note].filter(Boolean).join(" - "),
      entry,
      { date: recordDate(entry), pupilId: entry.pupilId }
    );
  });

  calendarOccurrences(range.start, isBulletin ? addDays(range.end, 14) : range.end).forEach((item) => {
    if (isBulletin && (!isPublicVisible(item) || !publicCalendarType(item.type))) return;
    addCandidate(
      "calendar items",
      `calendar:${item.id}:${item.occurrenceDate || item.date}`,
      item.title,
      `${prettyDate(item.occurrenceDate || item.date)}${item.time ? ` at ${item.time}` : ""}${item.notes ? ` - ${item.notes}` : ""}`,
      item,
      { date: item.occurrenceDate || item.date, pupilId: item.linkedPupilId, sourceType: "calendar" }
    );
  });

  state.displayItems.filter((item) => item.archived !== true).forEach((item) => {
    if (!isPublicVisible(item, true)) return;
    addCandidate(
      "display items / You Said We Did",
      `display:${item.id}`,
      item.title,
      item.body,
      { sensitivity: "Safe to include" },
      { date: recordDate(item), sourceType: "display" }
    );
  });

  return candidates;
}

function render() {
  ensureStarterStaff();
  if (!NAV_ITEMS.some(([id]) => id === activeSection)) activeSection = "home";
  updateShell();
  renderNav();
  const renderer = renderers[activeSection] || renderHome;
  app.innerHTML = renderer();
  wireView();
  app.focus();
}

function updateShell() {
  houseTitle.textContent = state.settings.houseName || "Boarding House";
  document.body.classList.toggle("evening", Boolean(state.settings.darkMode));
  document.body.classList.toggle("student-mode", activeSection === "student");
  activeStaffSelect.innerHTML = state.staff
    .filter(isActive)
    .map((staff) => `<option value="${staff.id}">${escapeHtml(staff.name)}</option>`)
    .join("");
  activeStaffSelect.value = currentStaffId();
}

function renderNav() {
  nav.innerHTML = NAV_ITEMS.map(([id, label]) => (
    `<button type="button" data-section="${id}" class="${id === activeSection ? "active" : ""}" ${id === activeSection ? "aria-current=\"page\"" : ""}>${escapeHtml(label)}</button>`
  )).join("");
}

function setSection(section) {
  activeSection = section;
  selectedPupilId = section === "pupils" ? selectedPupilId : "";
  location.hash = section;
  render();
}

function sectionHeader(title, text, actions = "") {
  return `
    <div class="section-title">
      <div>
        <h2>${escapeHtml(title)}</h2>
        ${text ? `<p>${escapeHtml(text)}</p>` : ""}
      </div>
      ${actions ? `<div class="actions">${actions}</div>` : ""}
    </div>
  `;
}

function card(title, body, tags = [], actions = "") {
  const tagHtml = tags.filter(Boolean).map((tag) => {
    const text = typeof tag === "string" ? tag : tag.text;
    const className = typeof tag === "string" ? "" : tag.className || "";
    return `<span class="tag ${className}">${escapeHtml(text)}</span>`;
  }).join("");
  return `
    <article class="item-card">
      <div>
        <h3>${escapeHtml(title)}</h3>
        ${tagHtml ? `<div class="tags">${tagHtml}</div>` : ""}
      </div>
      <div>${body}</div>
      ${actions ? `<div class="card-actions">${actions}</div>` : ""}
    </article>
  `;
}

function emptyState(text = "No entries yet.") {
  return `
    <div class="empty-state">
      <strong>${escapeHtml(text)}</strong>
      <span>Add one with the section controls or Quick Add.</span>
    </div>
  `;
}

function priorityTag(priority) {
  if (priority === "Priority") return { text: priority, className: "bad" };
  if (priority === "Needs attention") return { text: priority, className: "warn" };
  return { text: priority || "For awareness", className: "" };
}

function statusTag(status) {
  if (status === "Done" || status === "Resolved / closed") return { text: status, className: "good" };
  if (status === "In progress") return { text: status, className: "warn" };
  return status || "Open";
}

function renderHome() {
  const note = dailyNote();
  const openNotes = state.handoverNotes
    .filter((entry) => entry.archived !== true && entry.status !== "Resolved / closed")
    .sort(sortHandover)
    .slice(0, 6);
  const recentResolved = state.handoverNotes
    .filter((entry) => entry.archived !== true && entry.status === "Resolved / closed")
    .sort(sortNewest)
    .slice(0, 4);
  const activeTasks = state.followUpTasks
    .filter((task) => task.archived !== true && task.status !== "Done")
    .sort(sortTasks)
    .slice(0, 6);
  return `
    ${sectionHeader(
      "Home / Duty Dashboard",
      "A calm start-of-duty view pulling together rota, agenda, handover, follow-ups, operations, and staff-only summaries.",
      `<button class="primary" data-open-form="handover">Add Handover</button><button data-open-form="followup">Add Follow-Up</button><button data-open-form="calendar">Add Calendar</button><button data-open-form="rota">Add Duty</button>`
    )}
    <section class="boundary-note">
      This tool is for informal boarding handover only. Formal safeguarding, medical or serious behavioural concerns should be recorded through the school's official systems.
    </section>
    <div class="grid two">
      <section class="panel">
        <h3>Today's Duty Briefing</h3>
        <ul class="briefing-list">
          ${dutyStaffBriefingItems()}
          ${calendarBriefingItems()}
          ${priorityBriefingItems()}
          ${overdueBriefingItems()}
          ${dueTodayBriefingItems()}
          ${birthdayBriefingItems()}
          ${maintenanceBriefingItems()}
          ${backupBriefingItem()}
        </ul>
      </section>
      <section class="panel">
        <h3>Staff Note For Today</h3>
        <label class="wide">Short free-text note
        <textarea id="dailyNote">${escapeHtml(note.note || "")}</textarea>
        </label>
        <p class="muted small">Saved locally for ${prettyDate(today())}. No active notifications or pop-up reminders.</p>
      </section>
    </div>
    <div class="grid two">
      <section class="panel">
        <h3>Handover Notes</h3>
        ${openNotes.length ? openNotes.map(renderHandoverCard).join("") : emptyState("No open handover notes.")}
        ${recentResolved.length ? `<h3 class="subhead">Recent resolved</h3>${recentResolved.map(renderHandoverCard).join("")}` : ""}
      </section>
      <section class="panel">
        <h3>Follow-Up Tasks</h3>
        ${activeTasks.length ? activeTasks.map(renderFollowUpCard).join("") : emptyState("No open follow-up tasks.")}
      </section>
    </div>
    <div class="grid">
      <details><summary>Behaviour/rewards summary</summary><div>${renderBehaviourSummary()}</div></details>
      <details><summary>Staff-only analytics</summary><div>${renderAnalytics()}</div></details>
      <details><summary>Pupils with repeated concerns</summary><div>${renderRepeatedConcerns()}</div></details>
      <details><summary>Recent positive shout-outs</summary><div>${renderPositiveShoutOuts()}</div></details>
      <details><summary>Maintenance overview</summary><div>${renderMaintenanceOverview()}</div></details>
      <details><summary>Contact log summary</summary><div>${state.contactLogs.filter((entry) => entry.archived !== true).sort(sortNewest).slice(0, 5).map(renderContactCard).join("") || emptyState("No contact summaries yet.")}</div></details>
      <details><summary>Backup reminders</summary><p>${escapeHtml(backupStatusText())}</p><button data-export-json>Export JSON Backup</button></details>
    </div>
  `;
}

function dutyStaffBriefingItems() {
  const todayItems = todayDutyItems();
  const tomorrowItems = tomorrowDutyItems();
  const weekendItems = weekendDutyItems();
  const rows = [];
  rows.push(`<li><strong>Current duty staff</strong><span>${escapeHtml(todayItems.length ? todayItems.map(dutyLabel).join("; ") : currentStaff().name || "No duty rota entry for today")}</span></li>`);
  if (tomorrowItems.length) rows.push(`<li><strong>Tomorrow duty</strong><span>${escapeHtml(tomorrowItems.map(dutyLabel).join("; "))}</span></li>`);
  if (weekendItems.length) rows.push(`<li><strong>This weekend</strong><span>${escapeHtml(weekendItems.map(dutyLabel).join("; "))}</span></li>`);
  return rows.join("");
}

function dutyLabel(entry) {
  return `${staffLabel(entry.staffId)} (${entry.dutyType || "duty"}${entry.notes ? `: ${entry.notes}` : ""})`;
}

function calendarBriefingItems() {
  const items = calendarOccurrences(today(), today()).slice(0, 5);
  return items.map((item) => `<li><strong>Today's agenda</strong><span>${escapeHtml(calendarSummary(item))}</span></li>`).join("");
}

function priorityBriefingItems() {
  const items = state.handoverNotes.filter((note) => note.archived !== true && note.status !== "Resolved / closed" && note.priority === "Priority").slice(0, 4);
  return items.map((item) => `<li><strong>Priority handover</strong><span>${escapeHtml(targetLabel(item))}: ${escapeHtml(item.note)}</span></li>`).join("");
}

function overdueBriefingItems() {
  return overdueFollowUps().slice(0, 4).map((task) => `<li><strong>Overdue follow-up</strong><span>${escapeHtml(task.task)} (${escapeHtml(prettyDate(task.dueDate))})</span></li>`).join("");
}

function dueTodayBriefingItems() {
  const items = state.followUpTasks.filter((task) => task.archived !== true && task.status !== "Done" && task.dueDate === today()).slice(0, 4);
  return items.map((task) => `<li><strong>Due today</strong><span>${escapeHtml(task.task)}</span></li>`).join("");
}

function birthdayBriefingItems() {
  const pupils = state.pupils.filter((pupil) => isActive(pupil) && birthdayWithinDays(pupil.birthday, 7));
  return pupils.slice(0, 4).map((pupil) => `<li><strong>${birthdayWithinDays(pupil.birthday, 0) ? "Birthday today" : "Birthday this week"}</strong><span>${escapeHtml(pupil.name)} (${escapeHtml(prettyDate(pupil.birthday))})</span></li>`).join("");
}

function maintenanceBriefingItems() {
  return unresolvedMaintenance().slice(0, 3).map((item) => `<li><strong>Maintenance</strong><span>${escapeHtml(item.issue)} (${escapeHtml(roomAreaName(item.locationRoomAreaId, item.locationText))})</span></li>`).join("");
}

function backupBriefingItem() {
  return backupIsDue() ? `<li><strong>Backup</strong><span>${escapeHtml(backupStatusText())}</span></li>` : "";
}

function renderMaintenanceOverview() {
  const open = unresolvedMaintenance().sort(sortNewest);
  const fixed = state.maintenanceItems.filter((item) => ["Fixed", "Closed / no further action"].includes(item.status) && item.archived !== true).sort(sortNewest);
  return `
    <div class="grid two">
      <section><h3>Unresolved</h3>${open.length ? open.slice(0, 6).map(renderMaintenanceCard).join("") : emptyState("No unresolved maintenance items.")}</section>
      <section><h3>Recently fixed / closed</h3>${fixed.length ? fixed.slice(0, 4).map(renderMaintenanceCard).join("") : emptyState("No recently closed maintenance items.")}</section>
    </div>
  `;
}

function birthdayWithinDays(value, days) {
  if (!value) return false;
  const now = new Date();
  const source = new Date(`${value}T00:00:00`);
  if (Number.isNaN(source.getTime())) return false;
  const birthday = new Date(now.getFullYear(), source.getMonth(), source.getDate());
  const diff = Math.round((birthday - new Date(`${today()}T00:00:00`)) / 86400000);
  return diff >= 0 && diff <= days;
}

function dailyNote() {
  let note = state.dailyBriefingNotes.find((entry) => entry.date === today());
  if (!note) {
    note = withStamps({ id: uid("briefing"), date: today(), note: "" });
    state.dailyBriefingNotes.push(note);
    saveState();
  }
  return note;
}

function renderPupils() {
  if (selectedPupilId) return renderPupilProfile(selectedPupilId);
  const pupils = [...state.pupils].sort((a, b) => a.name.localeCompare(b.name));
  return `
    ${sectionHeader(
      "Pupils",
      "Import pupils from pasted spreadsheet rows, then edit manually. Medical and dietary detail is only shown on profile pages.",
      `<button class="primary" data-open-form="pupil">Add Pupil</button><button data-jump-import>Pupil Import</button>`
    )}
    <section class="panel">
      <label>Search / filter pupils
        <input id="pupilSearch" type="search" placeholder="Name, room, tutor, role, year group">
      </label>
    </section>
    <div id="pupilList" class="grid two">${pupils.length ? pupils.map(renderPupilCard).join("") : emptyState("No pupils added yet.")}</div>
  `;
}

function renderPupilCard(pupil) {
  const tags = [
    pupil.yearGroup,
    pupil.boardingType,
    pupil.medicalNote ? { text: "MED", className: "warn" } : "",
    pupil.dietaryNote ? { text: "DIET", className: "warn" } : "",
    pupil.active === false ? { text: "Inactive", className: "bad" } : "Active"
  ];
  return card(
    pupil.name,
    `<p>${escapeHtml([pupil.roomCorridor, pupil.tutor, pupil.houseRole].filter(Boolean).join(" | ") || "No room/tutor details yet.")}</p><p class="muted">${escapeHtml(pupil.staffNote || "No brief staff note.")}</p>`,
    tags,
    `<button data-view-pupil="${pupil.id}">Open Profile</button><button data-open-form="pupil" data-edit-id="${pupil.id}">Edit</button><button class="danger" data-delete-record="pupils:${pupil.id}">Delete</button>`
  );
}

function renderPupilProfile(id) {
  const pupil = getPupil(id);
  if (!pupil.id) {
    selectedPupilId = "";
    return renderPupils();
  }
  const notes = state.handoverNotes.filter((note) => note.pupilId === id).sort(sortNewest);
  const tasks = state.followUpTasks.filter((task) => task.pupilId === id).sort(sortTasks);
  const behaviour = behaviourForPupilHistory(id).sort(sortNewest);
  const achievements = state.achievements.filter((entry) => entry.pupilId === id).sort(sortNewest);
  const contacts = state.contactLogs.filter((entry) => entry.pupilId === id).sort(sortNewest);
  const maintenance = state.maintenanceItems.filter((entry) => entry.linkedPupilId === id).sort(sortNewest);
  const calendar = state.calendarItems.filter((entry) => entry.linkedPupilId === id).sort(sortCalendar);
  const upcomingCalendar = calendarOccurrences(today(), addDays(today(), 30)).filter((entry) => entry.linkedPupilId === id);
  const openTasks = tasks.filter((task) => task.status !== "Done");
  const points = pointsForPupil(id);
  return `
    ${sectionHeader(
      pupil.name,
      "Staff-only profile view. Full medical and dietary awareness notes are shown here, not in lists or student-facing areas.",
      `<button data-back-pupils>Back to Pupils</button><button data-open-form="pupil" data-edit-id="${pupil.id}">Edit Pupil</button>`
    )}
    <section class="boundary-note">
      Medical and dietary notes here are brief awareness prompts only. Use official school systems for formal records.
    </section>
    <div class="profile-head">
      <section class="panel">
        <h3>Profile</h3>
        <div class="tags">
          <span class="tag">${escapeHtml(pupil.yearGroup || "Year not set")}</span>
          <span class="tag">${escapeHtml(pupil.boardingType || "Boarding type not set")}</span>
          <span class="tag">${escapeHtml(pupil.active === false ? "Inactive" : "Active")}</span>
        </div>
        <p><strong>Room/corridor:</strong> ${escapeHtml(pupil.roomCorridor || "Not set")}</p>
        <p><strong>Tutor:</strong> ${escapeHtml(pupil.tutor || "Not set")}</p>
        <p><strong>Birthday:</strong> ${escapeHtml(prettyDate(pupil.birthday))}</p>
        <p><strong>Dietary awareness:</strong> ${escapeHtml(pupil.dietaryNote || "None recorded")}</p>
        <p><strong>Medical awareness:</strong> ${escapeHtml(pupil.medicalNote || "None recorded")}</p>
        <p><strong>House role:</strong> ${escapeHtml(pupil.houseRole || "None recorded")}</p>
        <p><strong>Brief staff note:</strong> ${escapeHtml(pupil.staffNote || "None recorded")}</p>
      </section>
      <section class="panel">
        <h3>Boarding Rollup</h3>
        <div class="score-grid compact-scores">
          <div class="score"><strong>${points.week}</strong><span>weekly net</span></div>
          <div class="score"><strong>${points.term}</strong><span>termly net</span></div>
          <div class="score"><strong>${points.positive}</strong><span>positive points</span></div>
          <div class="score"><strong>${points.concern}</strong><span>concern points</span></div>
        </div>
        <ul class="plain-list">
          <li class="mini-row"><strong>Handover notes</strong><span>${notes.length}</span></li>
          <li class="mini-row"><strong>Open follow-ups</strong><span>${openTasks.length}</span></li>
          <li class="mini-row"><strong>Behaviour/rewards</strong><span>${behaviour.length}</span></li>
          <li class="mini-row"><strong>Achievements</strong><span>${achievements.length}</span></li>
          <li class="mini-row"><strong>Contact summaries</strong><span>${contacts.length}</span></li>
          <li class="mini-row"><strong>Linked calendar items</strong><span>${calendar.length}</span></li>
          <li class="mini-row"><strong>Linked maintenance</strong><span>${maintenance.length}</span></li>
        </ul>
      </section>
    </div>
    <div class="grid two">
      <section class="panel"><h3>Recent and archived handover notes</h3>${notes.length ? notes.map(renderHandoverCard).join("") : emptyState("No pupil handover notes yet.")}</section>
      <section class="panel"><h3>Duty / follow-up context</h3>${openTasks.length ? openTasks.map(renderFollowUpCard).join("") : emptyState("No open follow-ups for this pupil.")}${upcomingCalendar.length ? `<h3 class="subhead">Upcoming linked agenda</h3>${upcomingCalendar.slice(0, 6).map(renderCalendarCard).join("")}` : ""}</section>
      <section class="panel"><h3>Behaviour/reward entries</h3>${behaviour.length ? behaviour.map(renderBehaviourCard).join("") : emptyState("No behaviour/reward entries yet.")}</section>
      <section class="panel"><h3>Achievements</h3>${achievements.length ? achievements.map(renderAchievementCard).join("") : emptyState("No achievements yet.")}</section>
      <section class="panel"><h3>Linked calendar items</h3>${calendar.length ? calendar.map(renderCalendarCard).join("") : emptyState("No linked calendar items yet.")}</section>
      <section class="panel"><h3>Contact summaries</h3>${contacts.length ? contacts.map(renderContactCard).join("") : emptyState("No contact summaries yet.")}</section>
      <section class="panel"><h3>Linked maintenance items</h3>${maintenance.length ? maintenance.map(renderMaintenanceCard).join("") : emptyState("No linked maintenance items yet.")}</section>
      <section class="panel wide"><h3>Full boarding history</h3>${renderHistoryForPupil(id)}</section>
    </div>
  `;
}

function renderHistoryForPupil(id) {
  const rows = [
    ...state.handoverNotes.filter((note) => note.pupilId === id).map((entry) => ["Handover", entry.note, entry.createdAt]),
    ...state.followUpTasks.filter((task) => task.pupilId === id).map((entry) => ["Follow-up", entry.task, entry.createdAt]),
    ...state.behaviourRewards.filter((entry) => entry.pupilId === id).map((entry) => ["Behaviour/reward", entry.note, entry.createdAt]),
    ...state.achievements.filter((entry) => entry.pupilId === id).map((entry) => ["Achievement", entry.title, entry.createdAt]),
    ...state.calendarItems.filter((entry) => entry.linkedPupilId === id).map((entry) => ["Calendar", entry.title, `${entry.date}T${entry.time || "00:00"}`]),
    ...state.contactLogs.filter((entry) => entry.pupilId === id).map((entry) => ["Contact", entry.summary, entry.createdAt]),
    ...state.maintenanceItems.filter((entry) => entry.linkedPupilId === id).map((entry) => ["Maintenance", entry.issue, entry.createdAt || entry.dateReported])
  ].sort((a, b) => String(b[2]).localeCompare(String(a[2])));
  return rows.length
    ? `<ul class="plain-list">${rows.map(([type, text, date]) => `<li class="mini-row"><strong>${escapeHtml(type)}</strong><span>${escapeHtml(text)}</span><span class="muted">${escapeHtml(prettyDateTime(date))}</span></li>`).join("")}</ul>`
    : emptyState("No history yet.");
}

function renderHandover() {
  const notes = visibleForSection(state.handoverNotes, "handover");
  const open = notes.filter((note) => note.status !== "Resolved / closed").sort(sortHandover);
  const resolved = notes.filter((note) => note.status === "Resolved / closed").sort(sortNewest);
  return `
    ${sectionHeader(
      "Handover",
      "Simple informal boarding handover. Open notes appear first; serious concerns still belong in official school systems.",
      `<button class="primary" data-open-form="handover">Add Note</button>${includeArchivedControl("handover")}`
    )}
    <section class="boundary-note">
      Use gentle handover language. Mark whether something is logged elsewhere when it belongs in an official system.
    </section>
    <div class="grid two">
      <section class="panel"><h3>Open / unresolved first</h3>${open.length ? open.map(renderHandoverCard).join("") : emptyState("No open handover notes.")}</section>
      <section class="panel"><h3>Recent resolved</h3>${resolved.length ? resolved.map(renderHandoverCard).join("") : emptyState("No resolved notes yet.")}</section>
    </div>
  `;
}

function renderHandoverCard(note) {
  const actions = `
    ${note.status !== "Resolved / closed" ? `<button data-resolve-note="${note.id}">Resolve</button>` : `<button data-reopen-note="${note.id}">Reopen</button>`}
    <button data-create-followup="${note.id}">Create Follow-Up</button>
    <button data-handover-maintenance="${note.id}">To Maintenance</button>
    <button data-open-form="handover" data-edit-id="${note.id}">Edit</button>
    <button class="danger" data-delete-record="handoverNotes:${note.id}">Delete</button>
  `;
  return card(
    targetLabel(note),
    `<p>${escapeHtml(note.note)}</p><p class="muted small">${escapeHtml(prettyDateTime(note.createdAt))} by ${escapeHtml(staffLabel(note.createdByStaffId))}${note.loggedElsewhere ? ` | logged elsewhere${note.loggedElsewhereWhere ? `: ${escapeHtml(note.loggedElsewhereWhere)}` : ""}` : ""}</p>`,
    [note.category, priorityTag(note.priority), statusTag(note.status), note.followUpNeeded ? { text: "Follow-up", className: "warn" } : "", note.visibility, archiveTag(note)],
    actions
  );
}

function renderFollowUps() {
  const tasks = visibleForSection(state.followUpTasks, "followups");
  const open = tasks.filter((task) => task.status === "Open").sort(sortTasks);
  const progress = tasks.filter((task) => task.status === "In progress").sort(sortTasks);
  const done = tasks.filter((task) => task.status === "Done").sort(sortNewest);
  return `
    ${sectionHeader(
      "Follow-Ups",
      "Standalone tasks or tasks created from handover notes. Done items are kept but do not dominate the dashboard.",
      `<button class="primary" data-open-form="followup">Add Follow-Up</button>${includeArchivedControl("followups")}`
    )}
    <div class="grid three">
      <section class="panel"><h3>Open</h3>${open.length ? open.map(renderFollowUpCard).join("") : emptyState("No open tasks.")}</section>
      <section class="panel"><h3>In progress</h3>${progress.length ? progress.map(renderFollowUpCard).join("") : emptyState("No tasks in progress.")}</section>
      <section class="panel"><h3>Done</h3>${done.length ? done.slice(0, 12).map(renderFollowUpCard).join("") : emptyState("No completed tasks yet.")}</section>
    </div>
  `;
}

function renderFollowUpCard(task) {
  const statusButtons = TASK_STATUSES
    .filter((status) => status !== task.status)
    .map((status) => `<button data-task-status="${task.id}:${status}">${escapeHtml(status)}</button>`)
    .join("");
  return card(
    task.task,
    `<p>${escapeHtml(scopeText(task))}</p><p class="muted small">Due ${escapeHtml(prettyDate(task.dueDate))} | assigned to ${escapeHtml(staffLabel(task.assignedToStaffId))} | created by ${escapeHtml(staffLabel(task.createdByStaffId))}</p>`,
    [statusTag(task.status), priorityTag(task.priority), task.dueDate === today() && task.status !== "Done" ? { text: "Due today", className: "warn" } : "", archiveTag(task)],
    `${statusButtons}<button data-open-form="followup" data-edit-id="${task.id}">Edit</button><button class="danger" data-delete-record="followUpTasks:${task.id}">Delete</button>`
  );
}

function renderBehaviour() {
  const entries = visibleForSection(state.behaviourRewards, "behaviour");
  const positives = entries.filter((entry) => entry.entryKind === "Positive").sort(sortNewest);
  const concerns = entries.filter((entry) => entry.entryKind === "Concern").sort(sortNewest);
  return `
    ${sectionHeader(
      "Behaviour & Rewards",
      "Staff-only combined positives and concerns. Points are calculated from dated entries; there are no reset buttons.",
      `<button class="primary" data-open-form="behaviour">Add Entry</button>${includeArchivedControl("behaviour")}`
    )}
    <section class="boundary-note">
      This is an informal boarding overview, not the school's formal behaviour record. Negative entries do not create follow-ups unless staff choose that.
    </section>
    <section class="panel">
      <h3>Points Summary</h3>
      ${renderBehaviourSummary()}
    </section>
    <div class="grid two">
      <section class="panel"><h3>Positive entries</h3>${positives.length ? positives.map(renderBehaviourCard).join("") : emptyState("No positive entries yet.")}</section>
      <section class="panel"><h3>Concerns</h3>${concerns.length ? concerns.map(renderBehaviourCard).join("") : emptyState("No concerns logged yet.")}</section>
    </div>
  `;
}

function renderBehaviourCard(entry) {
  const points = Number(entry.points || 0);
  return card(
    pupilLabel(entry.pupilId) || "Pupil not set",
    `<p>${escapeHtml(entry.note)}</p><p class="muted small">${escapeHtml(prettyDateTime(entry.createdAt))} by ${escapeHtml(staffLabel(entry.createdByStaffId))}</p>`,
    [
      entry.entryKind,
      entry.category,
      { text: `${points > 0 ? "+" : ""}${points} pts`, className: points >= 0 ? "good" : "bad" },
      entry.followUpNeeded ? { text: "Follow-up", className: "warn" } : "",
      entry.visibility || "Staff-only",
      archiveTag(entry)
    ],
    `<button data-open-form="behaviour" data-edit-id="${entry.id}">Edit</button><button class="danger" data-delete-record="behaviourRewards:${entry.id}">Delete</button>`
  );
}

function renderBehaviourSummary() {
  const rows = state.pupils.filter(isActive).map((pupil) => ({ pupil, points: pointsForPupil(pupil.id) })).sort((a, b) => b.points.term - a.points.term);
  return `
    <div class="table-wrap">
      <table class="data-table">
        <thead><tr><th>Pupil</th><th>Weekly net</th><th>Termly net</th><th>Positive</th><th>Concern</th><th>Entries</th></tr></thead>
        <tbody>
          ${rows.length ? rows.map(({ pupil, points }) => `<tr><td>${escapeHtml(pupil.name)}</td><td>${points.week}</td><td>${points.term}</td><td>${points.positive}</td><td>${points.concern}</td><td>${points.positiveCount} positive / ${points.concernCount} concern</td></tr>`).join("") : `<tr><td colspan="6">No pupils yet.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function renderRepeatedConcerns() {
  const counts = {};
  state.behaviourRewards.filter((entry) => entry.entryKind === "Concern" && entry.archived !== true).forEach((entry) => {
    counts[entry.pupilId] = (counts[entry.pupilId] || 0) + 1;
  });
  const rows = Object.entries(counts).filter(([, count]) => count >= 2).sort((a, b) => b[1] - a[1]);
  return rows.length ? `<ul class="plain-list">${rows.map(([pupilId, count]) => `<li class="mini-row"><strong>${escapeHtml(pupilLabel(pupilId) || "Pupil not set")}</strong><span>${count} concern entries</span></li>`).join("")}</ul>` : emptyState("No repeated concerns yet.");
}

function renderPositiveShoutOuts() {
  const items = state.behaviourRewards.filter((entry) => entry.entryKind === "Positive" && entry.archived !== true).sort(sortNewest).slice(0, 6);
  return items.length ? items.map(renderBehaviourCard).join("") : emptyState("No positive shout-outs yet.");
}

function renderAchievements() {
  const achievements = visibleForSection(state.achievements, "achievements").sort(sortNewest);
  return `
    ${sectionHeader(
      "Achievements",
      "Track successes and decide whether they add reward points, feed shout-outs, bulletins, or later public display.",
      `<button class="primary" data-open-form="achievement">Add Achievement</button>${includeArchivedControl("achievements")}`
    )}
    <div class="grid two">${achievements.length ? achievements.map(renderAchievementCard).join("") : emptyState("No achievements yet.")}</div>
  `;
}

function renderAchievementCard(entry) {
  return card(
    entry.title,
    `<p>${escapeHtml(entry.note || "")}</p><p class="muted small">${escapeHtml(pupilLabel(entry.pupilId) || "Pupil not set")} | ${escapeHtml(prettyDateTime(entry.createdAt))} by ${escapeHtml(staffLabel(entry.createdByStaffId))}</p>`,
    [
      entry.category,
      entry.addRewardPoints ? { text: `+${Number(entry.points || 0)} pts`, className: "good" } : "",
      entry.includeInShoutOuts ? "Shout-out" : "",
      entry.includeInBulletin ? "Bulletin" : "",
      entry.visibility || "Staff-only",
      archiveTag(entry)
    ],
    `<button data-open-form="achievement" data-edit-id="${entry.id}">Edit</button><button class="danger" data-delete-record="achievements:${entry.id}">Delete</button>`
  );
}

function renderMaintenance() {
  const items = visibleForSection(state.maintenanceItems, "maintenance");
  const open = items.filter((item) => !maintenanceClosed(item)).sort(sortNewest);
  const closed = items.filter(maintenanceClosed).sort(sortNewest);
  return `
    ${sectionHeader(
      "Maintenance / Operations",
      "Track house operations issues without assigned-to ownership. Items can be linked to pupils and added to handover.",
      `<button class="primary" data-open-form="maintenance">Add Issue</button>${includeArchivedControl("maintenance")}`
    )}
    <div class="grid two">
      <section class="panel"><h3>Open operations</h3>${open.length ? open.map(renderMaintenanceCard).join("") : emptyState("No open maintenance items.")}</section>
      <section class="panel"><h3>Fixed / closed</h3>${closed.length ? closed.slice(0, 10).map(renderMaintenanceCard).join("") : emptyState("No closed items yet.")}</section>
      <section class="panel wide"><h3>Room / Area List</h3>${renderRoomAreas()}</section>
    </div>
  `;
}

function renderMaintenanceCard(item) {
  const actions = [
    `<button data-open-form="maintenance" data-edit-id="${item.id}">Edit</button>`,
    item.linkedHandoverNoteId ? "" : `<button data-maintenance-handover="${item.id}">Add to Handover</button>`,
    `<button class="danger" data-delete-record="maintenanceItems:${item.id}">Delete</button>`
  ].filter(Boolean).join("");
  return card(
    item.issue,
    `<p>${escapeHtml(item.notes || "No notes.")}</p><p class="muted small">Reported ${escapeHtml(prettyDate(item.dateReported))} | follow-up ${escapeHtml(prettyDate(item.followUpDate))} | by ${escapeHtml(staffLabel(item.createdByStaffId))}</p>`,
    [
      roomAreaName(item.locationRoomAreaId, item.locationText),
      item.category,
      statusTag(item.status),
      item.linkedPupilId ? pupilLabel(item.linkedPupilId) : "",
      item.linkedHandoverNoteId ? { text: "In handover", className: "warn" } : "",
      archiveTag(item)
    ],
    actions
  );
}

function renderRoomAreas() {
  return `
    <div class="grid two">${state.roomsAreas.map((area) => card(
      area.name,
      `<p class="muted">${escapeHtml(area.notes || "No notes.")}</p>`,
      [area.type, area.active === false ? { text: "Inactive", className: "bad" } : "Active"],
      `<button data-open-form="roomArea" data-edit-id="${area.id}">Edit</button><button class="danger" data-delete-record="roomsAreas:${area.id}">Delete</button>`
    )).join("")}</div>
    <div class="actions subhead"><button data-open-form="roomArea">Add Room / Area</button></div>
  `;
}

function renderContacts() {
  const contacts = visibleForSection(state.contactLogs, "contacts").sort(sortNewest);
  return `
    ${sectionHeader(
      "Contact Log",
      "Brief parent/school contact summaries only. Use logged elsewhere when the official record sits outside this tool.",
      `<button class="primary" data-open-form="contact">Add Contact</button>${includeArchivedControl("contacts")}`
    )}
    <section class="boundary-note">Store brief summaries only, not full transcripts.</section>
    <div class="grid two">${contacts.length ? contacts.map(renderContactCard).join("") : emptyState("No contact summaries yet.")}</div>
  `;
}

function renderContactCard(entry) {
  return card(
    pupilLabel(entry.pupilId) || "Pupil not set",
    `<p>${escapeHtml(entry.summary)}</p><p class="muted small">${escapeHtml(prettyDateTime(entry.createdAt))} by ${escapeHtml(staffLabel(entry.createdByStaffId))}</p>`,
    [
      entry.contactType,
      entry.followUpNeeded ? { text: "Follow-up", className: "warn" } : "",
      entry.loggedElsewhere ? "Logged elsewhere" : "",
      entry.sensitivity || "Check before including",
      archiveTag(entry)
    ],
    `<button data-open-form="contact" data-edit-id="${entry.id}">Edit</button><button class="danger" data-delete-record="contactLogs:${entry.id}">Delete</button>`
  );
}

function renderCalendar() {
  const agenda = calendarOccurrences(today(), addDays(today(), 30));
  const allItems = visibleForSection(state.calendarItems, "calendar").sort(sortCalendar);
  return `
    ${sectionHeader(
      "Calendar / Agenda",
      "Simple agenda-style planning for house events, duty notes, room checks, reminders, and recurring items.",
      `<button class="primary" data-open-form="calendar">Add Calendar Item</button>${includeArchivedControl("calendar")}`
    )}
    <div class="grid two">
      <section class="panel">
        <h3>Next 30 days</h3>
        ${agenda.length ? agenda.map(renderCalendarCard).join("") : emptyState("No agenda items in the next 30 days.")}
      </section>
      <section class="panel">
        <h3>All calendar items</h3>
        ${allItems.length ? allItems.map(renderCalendarCard).join("") : emptyState("No calendar items yet.")}
      </section>
    </div>
  `;
}

function renderCalendarCard(item) {
  const date = item.occurrenceDate || item.date;
  const recurrence = item.recurrence && item.recurrence !== "one-off" ? `${item.recurrence}${item.recurrenceEndDate ? ` until ${prettyDate(item.recurrenceEndDate)}` : " ongoing"}` : "one-off";
  return card(
    item.title,
    `<p>${escapeHtml(item.notes || "No notes.")}</p><p class="muted small">${escapeHtml(prettyDate(date))}${item.time ? ` at ${escapeHtml(item.time)}` : ""} | created by ${escapeHtml(staffLabel(item.createdByStaffId))}</p>`,
    [
      item.type,
      recurrence,
      item.linkedPupilId ? pupilLabel(item.linkedPupilId) : "",
      item.linkedStaffId ? staffLabel(item.linkedStaffId) : "",
      item.linkedRoomAreaId ? roomAreaName(item.linkedRoomAreaId) : "",
      item.visibility || "Staff-only",
      item.sensitivity || "Check before including",
      archiveTag(item)
    ],
    `<button data-open-form="calendar" data-edit-id="${item.id}">Edit</button><button class="danger" data-delete-record="calendarItems:${item.id}">Delete</button>`
  );
}

function renderRota() {
  const entries = visibleForSection(state.dutyRota, "rota");
  const upcoming = entries.filter((entry) => entry.date >= today()).sort(sortRota);
  const previous = entries.filter((entry) => entry.date < today()).sort(sortRota).reverse();
  return `
    ${sectionHeader(
      "Staff Duty Rota",
      "Manual duty entries by date. No alternating pattern is assumed.",
      `<button class="primary" data-open-form="rota">Add Duty Entry</button>${includeArchivedControl("rota")}`
    )}
    <div class="grid two">
      <section class="panel">
        <h3>Today / Tomorrow / Weekend</h3>
        ${renderRotaMiniSection("Today", todayDutyItems())}
        ${renderRotaMiniSection("Tomorrow", tomorrowDutyItems())}
        ${renderRotaMiniSection("This weekend", weekendDutyItems())}
      </section>
      <section class="panel">
        <h3>Upcoming rota</h3>
        ${upcoming.length ? upcoming.map(renderRotaCard).join("") : emptyState("No upcoming rota entries.")}
      </section>
      <section class="panel wide">
        <h3>Previous entries</h3>
        ${previous.length ? previous.slice(0, 12).map(renderRotaCard).join("") : emptyState("No previous rota entries.")}
      </section>
    </div>
  `;
}

function renderRotaMiniSection(title, entries) {
  return `
    <h3 class="subhead">${escapeHtml(title)}</h3>
    ${entries.length ? entries.map(renderRotaCard).join("") : `<p class="muted small">No entries.</p>`}
  `;
}

function renderRotaCard(entry) {
  return card(
    staffLabel(entry.staffId),
    `<p>${escapeHtml(entry.notes || "No duty note.")}</p><p class="muted small">${escapeHtml(prettyDate(entry.date))} | entered by ${escapeHtml(staffLabel(entry.createdByStaffId))}</p>`,
    [entry.dutyType || "weekday duty", entry.date === today() ? { text: "Today", className: "warn" } : "", isWeekendDate(entry.date) ? "Weekend" : "", archiveTag(entry)],
    `<button data-open-form="rota" data-edit-id="${entry.id}">Edit</button><button class="danger" data-delete-record="dutyRota:${entry.id}">Delete</button>`
  );
}

function renderAnalytics() {
  const week = weekStart();
  const term = activeTermRange();
  const weeklyEntries = state.behaviourRewards.filter((entry) => entry.archived !== true && inDateRange(recordDate(entry), week, today()));
  const positives = weeklyEntries.filter((entry) => entry.entryKind === "Positive").length;
  const concerns = weeklyEntries.filter((entry) => entry.entryKind === "Concern").length;
  const leaderboard = state.pupils.filter(isActive).map((pupil) => ({
    label: pupil.name,
    value: pointsForPupil(pupil.id).term
  })).sort((a, b) => b.value - a.value).slice(0, 6);
  const categories = countBy(state.behaviourRewards.filter((entry) => entry.archived !== true && inDateRange(recordDate(entry), term.start, term.end)), "category");
  const followups = countBy(state.followUpTasks.filter((task) => task.archived !== true), "status");
  const maintenance = countBy(state.maintenanceItems.filter((item) => item.archived !== true), "status");
  return `
    <section class="boundary-note">Staff-only analytics. These charts are not used in the student/display view.</section>
    <div class="grid two">
      <section>
        <h3>Weekly positives vs concerns</h3>
        ${barChart([{ label: "Positive", value: positives }, { label: "Concern", value: concerns }])}
      </section>
      <section>
        <h3>Termly points leaderboard</h3>
        ${barChart(leaderboard)}
      </section>
      <section>
        <h3>Common behaviour/reward categories</h3>
        ${barChart(categories)}
      </section>
      <section>
        <h3>Follow-ups open vs completed</h3>
        ${barChart(followups)}
      </section>
      <section>
        <h3>Maintenance status summary</h3>
        ${barChart(maintenance)}
      </section>
    </div>
  `;
}

function countBy(items, key) {
  const counts = {};
  items.forEach((item) => {
    const label = item[key] || "Not set";
    counts[label] = (counts[label] || 0) + 1;
  });
  return Object.entries(counts).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 8);
}

function barChart(rows) {
  const cleanRows = rows.filter((row) => row.label && Number.isFinite(Number(row.value)));
  const max = Math.max(1, ...cleanRows.map((row) => Math.abs(Number(row.value))));
  return cleanRows.length ? `<div class="chart">${cleanRows.map((row) => {
    const value = Number(row.value);
    const width = Math.max(4, Math.round(Math.abs(value) / max * 100));
    const className = value < 0 ? "negative" : "";
    return `<div class="bar-row"><strong>${escapeHtml(row.label)}</strong><div class="bar ${className}"><span style="width:${width}%"></span></div><span>${escapeHtml(value)}</span></div>`;
  }).join("")}</div>` : emptyState("No data for this chart yet.");
}

function renderExports() {
  const term = activeTerm();
  const weeklyStart = weekStart();
  const weeklyEnd = today();
  const termStart = term?.startDate || weeklyStart;
  const termEnd = term?.endDate || today();
  const termStatus = term ? `${term.name || "Current term"}: ${prettyDate(termStart)} to ${prettyDate(termEnd)}` : "No active term set yet.";
  return `
    ${sectionHeader(
      "Exports / Summaries",
      "Staff-only print summaries, JSON backup, and protected term archiving. Use browser print/save-as-PDF for PDF output.",
      `<button class="primary" data-print-weekly-summary>Print Weekly Summary</button><button data-prepare-term-summary>Prepare / Print End-of-Term Summary</button>`
    )}
    <section class="boundary-note export-boundary">
      Summaries are internal boarding staff exports. Check sensitive content before printing, saving as PDF, or sharing outside this local app.
    </section>
    <div class="grid two export-controls">
      <section class="panel">
        <h3>Weekly Staff Summary Controls</h3>
        <div class="form-grid">
          ${textField("weeklySummaryStart", "Start date", weeklyStart, false, "date")}
          ${textField("weeklySummaryEnd", "End date", weeklyEnd, false, "date")}
          ${checkboxField("weeklySummaryArchived", "Include archived records", false)}
          ${checkboxField("weeklySummarySensitive", "Include check-before-including records", false)}
        </div>
        <p class="muted small">Use this for internal handover. Medical and dietary detail is not included.</p>
      </section>
      <section class="panel">
        <h3>End-of-Term Controls</h3>
        <p><strong>${escapeHtml(termStatus)}</strong></p>
        <div class="form-grid">
          ${checkboxField("termSummarySensitive", "Include check-before-including records", false)}
        </div>
        <p class="muted small">${escapeHtml(term ? termSummaryStatusText(term.id) : "Set an active term in Settings before preparing a term summary.")}</p>
      </section>
      <section class="panel">
        <h3>JSON Backup</h3>
        <div class="actions">
          <button data-export-json>Export JSON Backup</button>
          <button data-import-json>Import JSON Backup</button>
        </div>
        <input id="jsonImportFile" type="file" accept="application/json" hidden>
        <p>${escapeHtml(backupStatusText())}</p>
      </section>
      <section class="panel danger-zone">
        <h3>Archive Term</h3>
        <p>Archive completed term records after exporting a backup and preparing the end-of-term summary. Open follow-ups, open handover and unresolved maintenance carry forward.</p>
        <div class="actions"><button class="danger" data-archive-term>Archive Current Term</button></div>
        <p class="muted small">${escapeHtml(archiveReadinessText())}</p>
      </section>
    </div>
    <section id="weeklySummaryPreview" class="print-area subhead">
      ${renderWeeklySummary({ start: weeklyStart, end: weeklyEnd, includeArchived: false, includeSensitive: false })}
    </section>
    <section id="termSummaryPreview" class="print-area subhead">
      ${renderTermSummary({ term, includeSensitive: false })}
    </section>
  `;
}

function renderWeeklySummary({ start, end, includeArchived = false, includeSensitive = false }) {
  const itemFilter = (item) => (includeArchived || item.archived !== true) && summaryAllowed(item, includeSensitive);
  const dateFilter = (item) => inDateRange(summaryDate(item), start, end);
  const handover = state.handoverNotes.filter((item) => itemFilter(item) && item.status !== "Resolved / closed" && (dateFilter(item) || item.priority === "Priority")).sort(sortHandover);
  const followups = state.followUpTasks.filter((item) => itemFilter(item) && item.status !== "Done" && ((item.dueDate && item.dueDate <= end) || dateFilter(item))).sort(sortTasks);
  const behaviour = state.behaviourRewards.filter((item) => itemFilter(item) && dateFilter(item));
  const positives = behaviour.filter((item) => item.entryKind === "Positive");
  const concerns = behaviour.filter((item) => item.entryKind === "Concern");
  const maintenance = state.maintenanceItems.filter((item) => itemFilter(item) && !maintenanceClosed(item) && (dateFilter(item) || inDateRange(item.followUpDate, start, end))).sort(sortNewest);
  const calendar = calendarOccurrences(start, end, includeArchived).filter((item) => itemFilter(item)).sort(sortCalendar);
  const rota = state.dutyRota.filter((item) => itemFilter(item) && inDateRange(item.date, start, end)).sort(sortRota);
  const nextWeekEnd = addDays(end, 7);
  const nextActions = [
    ...state.followUpTasks.filter((item) => itemFilter(item) && item.status !== "Done" && item.dueDate > end && item.dueDate <= nextWeekEnd).map((item) => `Follow-up: ${item.task} (${prettyDate(item.dueDate)})`),
    ...state.maintenanceItems.filter((item) => itemFilter(item) && !maintenanceClosed(item) && item.followUpDate > end && item.followUpDate <= nextWeekEnd).map((item) => `Maintenance: ${item.issue} (${prettyDate(item.followUpDate)})`)
  ];
  return `
    ${printHeader("Weekly Staff Summary", `${prettyDate(start)} to ${prettyDate(end)}`)}
    <div class="grid two">
      <section class="panel">
        <h3>Key Handover Notes</h3>
        ${handover.length ? handover.slice(0, 10).map(summaryHandoverItem).join("") : emptyState("No key handover notes for this range.")}
      </section>
      <section class="panel">
        <h3>Unresolved Follow-Ups</h3>
        ${followups.length ? followups.slice(0, 12).map(summaryFollowUpItem).join("") : emptyState("No unresolved follow-ups for this range.")}
      </section>
      <section class="panel">
        <h3>Behaviour / Rewards Totals</h3>
        <div class="score-grid compact-scores">
          <div class="score"><strong>${positives.length}</strong><span>positive entries</span></div>
          <div class="score"><strong>${concerns.length}</strong><span>concern entries</span></div>
          <div class="score"><strong>${sumPoints(positives)}</strong><span>positive points</span></div>
          <div class="score"><strong>${sumPoints(concerns)}</strong><span>concern points</span></div>
        </div>
        <h3 class="subhead">Positive shout-outs</h3>
        ${positives.length ? positives.slice(0, 8).map(summaryBehaviourItem).join("") : emptyState("No positive entries.")}
        <h3 class="subhead">Repeated concerns</h3>
        ${renderSummaryRepeatedConcerns(concerns)}
      </section>
      <section class="panel">
        <h3>Maintenance / Operations</h3>
        ${maintenance.length ? maintenance.slice(0, 10).map(summaryMaintenanceItem).join("") : emptyState("No unresolved maintenance for this range.")}
      </section>
      <section class="panel">
        <h3>Calendar / Rota Context</h3>
        ${calendar.length ? calendar.slice(0, 10).map(summaryCalendarItem).join("") : emptyState("No calendar items for this range.")}
        ${rota.length ? `<h3 class="subhead">Duty rota</h3>${rota.slice(0, 10).map(summaryRotaItem).join("")}` : ""}
      </section>
      <section class="panel">
        <h3>Actions For Next Week</h3>
        ${nextActions.length ? `<ul class="plain-list">${nextActions.slice(0, 12).map((item) => `<li class="mini-row"><span>${escapeHtml(item)}</span></li>`).join("")}</ul>` : emptyState("No next-week actions found.")}
      </section>
    </div>
  `;
}

function renderTermSummary({ term = activeTerm(), includeSensitive = false }) {
  if (!term) return `${printHeader("End-of-Term Summary", "No active term set")}<section class="panel">${emptyState("Set an active term in Settings to create this summary.")}</section>`;
  const start = term.startDate || "1900-01-01";
  const end = term.endDate || today();
  const pupils = state.pupils.filter(isActive).sort((a, b) => a.name.localeCompare(b.name));
  return `
    ${printHeader("End-of-Term Pupil Summary", `${term.name || "Current term"} | ${prettyDate(start)} to ${prettyDate(end)}`)}
    <section class="boundary-note">Factual internal summary only. This is not report-comment text and is not a formal safeguarding, medical, behaviour or contact archive.</section>
    <div class="grid">${pupils.length ? pupils.map((pupil) => renderTermPupilSummary(pupil, start, end, includeSensitive)).join("") : emptyState("No active pupils.")}</div>
  `;
}

function renderTermPupilSummary(pupil, start, end, includeSensitive) {
  const allowed = (item) => summaryAllowed(item, includeSensitive);
  const dated = (item) => inDateRange(summaryDate(item), start, end);
  const behaviour = state.behaviourRewards.filter((item) => item.pupilId === pupil.id && dated(item) && allowed(item));
  const positives = behaviour.filter((item) => item.entryKind === "Positive");
  const concerns = behaviour.filter((item) => item.entryKind === "Concern");
  const achievements = state.achievements.filter((item) => item.pupilId === pupil.id && dated(item) && allowed(item));
  const followups = state.followUpTasks.filter((item) => item.pupilId === pupil.id && dated(item) && allowed(item));
  const notes = state.handoverNotes.filter((item) => item.pupilId === pupil.id && dated(item) && allowed(item));
  const contacts = state.contactLogs.filter((item) => item.pupilId === pupil.id && dated(item) && allowed(item));
  const calendar = state.calendarItems.filter((item) => item.linkedPupilId === pupil.id && inDateRange(item.date, start, end) && allowed(item));
  const maintenance = state.maintenanceItems.filter((item) => item.linkedPupilId === pupil.id && dated(item) && allowed(item));
  return `
    <article class="panel term-pupil-summary">
      <h3>${escapeHtml(pupil.name)}</h3>
      <div class="score-grid compact-scores">
        <div class="score"><strong>${sumPoints(positives)}</strong><span>positive points</span></div>
        <div class="score"><strong>${sumPoints(concerns)}</strong><span>concern points</span></div>
        <div class="score"><strong>${sumPoints(behaviour)}</strong><span>net points</span></div>
        <div class="score"><strong>${positives.length} / ${concerns.length}</strong><span>positive / concern entries</span></div>
      </div>
      <div class="grid two">
        ${summaryList("Positives / rewards", positives.map((item) => `${item.category || "Positive"}: ${item.note}`))}
        ${summaryList("Concerns", concerns.map((item) => `${item.category || "Concern"}: ${item.note}`))}
        ${summaryList("Achievements", achievements.map((item) => `${item.title}${item.note ? `: ${item.note}` : ""}`))}
        ${summaryList("Follow-ups", followups.map((item) => `${item.status}: ${item.task}`))}
        ${summaryList("Key handover themes", notes.map((item) => `${item.status}: ${item.note}`))}
        ${summaryList("Contact summaries", contacts.map((item) => `${item.contactType}: ${item.summary}`))}
        ${summaryList("Boarding involvement", [...calendar.map((item) => `Calendar: ${item.title}`), ...maintenance.map((item) => `Maintenance: ${item.issue}`)])}
        ${summaryList("Unresolved notes", [...notes.filter((item) => item.status !== "Resolved / closed").map((item) => item.note), ...followups.filter((item) => item.status !== "Done").map((item) => item.task)])}
      </div>
    </article>
  `;
}

function printHeader(title, subtitle) {
  return `
    <div class="print-head">
      <p class="eyebrow">Staff-only internal summary</p>
      <h2>${escapeHtml(title)}</h2>
      <p>${escapeHtml(subtitle)}</p>
      <p class="muted small">Prepared ${escapeHtml(prettyDateTime(nowIso()))}. Use official school systems for formal records.</p>
    </div>
  `;
}

function summaryList(title, items) {
  return `<section><h3>${escapeHtml(title)}</h3>${items.length ? `<ul class="plain-list">${items.slice(0, 8).map((item) => `<li class="mini-row"><span>${escapeHtml(item)}</span></li>`).join("")}</ul>` : emptyState(`No ${title.toLowerCase()} for this term.`)}</section>`;
}

function summaryAllowed(record = {}, includeSensitive = false) {
  if (record.sensitivity === "Do not include") return false;
  if (record.sensitivity === "Check before including") return includeSensitive;
  return true;
}

function summaryDate(record = {}) {
  return String(record.date || record.dateReported || record.dueDate || record.createdAt || "").slice(0, 10);
}

function sumPoints(items) {
  return items.reduce((total, item) => total + Number(item.points || 0), 0);
}

function maintenanceClosed(item) {
  return ["Fixed", "Closed / no further action"].includes(item.status);
}

function summaryHandoverItem(item) {
  return card(targetLabel(item), `<p>${escapeHtml(item.note)}</p>`, [priorityTag(item.priority), statusTag(item.status), archiveTag(item)], "");
}

function summaryFollowUpItem(item) {
  return card(item.task, `<p>${escapeHtml(scopeText(item))} | due ${escapeHtml(prettyDate(item.dueDate))}</p>`, [statusTag(item.status), priorityTag(item.priority), archiveTag(item)], "");
}

function summaryBehaviourItem(item) {
  return card(pupilLabel(item.pupilId) || "Pupil not set", `<p>${escapeHtml(item.note)}</p>`, [item.category, `${Number(item.points || 0)} pts`, archiveTag(item)], "");
}

function summaryMaintenanceItem(item) {
  return card(item.issue, `<p>${escapeHtml(roomAreaName(item.locationRoomAreaId, item.locationText))} | ${escapeHtml(item.notes || "No notes.")}</p>`, [statusTag(item.status), archiveTag(item)], "");
}

function summaryCalendarItem(item) {
  return card(item.title, `<p>${escapeHtml(prettyDate(item.occurrenceDate || item.date))}${item.time ? ` at ${escapeHtml(item.time)}` : ""}</p>`, [item.type, archiveTag(item)], "");
}

function summaryRotaItem(item) {
  return card(staffLabel(item.staffId), `<p>${escapeHtml(prettyDate(item.date))} | ${escapeHtml(item.notes || "No duty note.")}</p>`, [item.dutyType, archiveTag(item)], "");
}

function renderSummaryRepeatedConcerns(concerns) {
  const counts = {};
  concerns.forEach((entry) => {
    counts[entry.pupilId] = (counts[entry.pupilId] || 0) + 1;
  });
  const rows = Object.entries(counts).filter(([, count]) => count >= 2);
  return rows.length ? `<ul class="plain-list">${rows.map(([pupilId, count]) => `<li class="mini-row"><strong>${escapeHtml(pupilLabel(pupilId) || "Pupil not set")}</strong><span>${count} concerns</span></li>`).join("")}</ul>` : emptyState("No repeated concerns in this range.");
}

function archiveReadinessText() {
  const term = activeTerm();
  if (!term) return "No active term set.";
  if (backupIsDue()) return "Export a recent JSON backup before archiving.";
  if (state.backupMeta.lastTermSummaryPreparedForTermId !== term.id) return "Prepare the end-of-term summary before archiving.";
  return "Ready to archive completed term records. Open operational items will carry forward.";
}

function termSummaryStatusText(termId) {
  if (state.backupMeta.lastTermSummaryPreparedForTermId !== termId) return "End-of-term summary has not been prepared for this term yet.";
  return `End-of-term summary prepared ${prettyDateTime(state.backupMeta.lastTermSummaryPreparedAt)}.`;
}

function renderAiPrompts() {
  const config = aiDefaultConfig();
  const candidates = aiCandidateItems(config);
  const prompt = generateAiPromptText(config, candidates.filter((item) => item.checked));
  return `
    ${sectionHeader(
      "AI Drafting Prompts",
      "Build copyable prompts for external AI tools. Nothing is sent automatically and prompts are not stored.",
      `<button class="primary" data-copy-ai-prompt>Copy Prompt</button>`
    )}
    <section class="boundary-note">
      This page creates copyable prompt text only. It does not call an AI API or send local data anywhere.
    </section>
    <div class="grid two">
      <section class="panel">
        <h3>Prompt Settings</h3>
        <div class="form-grid">
          ${selectField("aiMode", "Prompt mode", config.mode, AI_PROMPT_MODES, true)}
          ${selectField("aiTemplate", "Email template", config.template, AI_EMAIL_TEMPLATES, true)}
          ${selectField("aiAudience", "Audience", config.audience, AI_AUDIENCES, true)}
          ${selectField("aiTone", "Tone", config.tone, AI_TONES, true)}
          ${selectField("aiDateRange", "Date range", config.dateRange, AI_DATE_RANGES, true)}
          ${selectField("aiPupilId", "Pupil, if relevant", config.pupilId, pupilOptions())}
          ${textField("aiStartDate", "Custom start date", config.startDate, false, "date")}
          ${textField("aiEndDate", "Custom end date", config.endDate, false, "date")}
          <label class="wide">Staff-written key points
            <textarea id="aiKeyPoints" name="aiKeyPoints" placeholder="Add any wording, context, or points you want included."></textarea>
          </label>
        </div>
      </section>
      <section class="panel">
        <h3>Prompt Preview</h3>
        <textarea id="aiPromptPreview" class="prompt-preview" readonly>${escapeHtml(prompt)}</textarea>
        <p id="aiCopyStatus" class="muted small" aria-live="polite"></p>
      </section>
      <section class="panel wide">
        <h3>Source Items</h3>
        <p class="muted small">Safe items are ticked by default. Check-before-including items are visible but unticked. Do-not-include items are excluded.</p>
        <div id="aiSourcePicker">${renderAiSourcePicker(candidates)}</div>
      </section>
    </div>
  `;
}

function renderAiSourcePicker(candidates = aiCandidateItems()) {
  if (!candidates.length) return emptyState("No eligible source items for this prompt.");
  const groups = {};
  candidates.forEach((item) => {
    groups[item.group] = groups[item.group] || [];
    groups[item.group].push(item);
  });
  return Object.entries(groups).map(([group, items]) => `
    <section class="ai-source-group">
      <h4>${escapeHtml(group)}</h4>
      <div class="grid two">
        ${items.map((item) => `
          <label class="ai-source-item">
            <input type="checkbox" data-ai-source="${escapeHtml(item.id)}" ${item.checked ? "checked" : ""}>
            <span>
              <strong>${escapeHtml(item.title)}</strong>
              <small>${escapeHtml(item.text)}</small>
              <em>${escapeHtml(item.sensitivity === "check" ? "Check before including" : "Safe to include")}${item.date ? ` | ${prettyDate(item.date)}` : ""}</em>
            </span>
          </label>
        `).join("")}
      </div>
    </section>
  `).join("");
}

function generateAiPromptText(config = aiCurrentConfig(), selectedItems = selectedAiItems()) {
  const range = aiDateRange(config);
  const isBulletin = config.mode === "Weekly bulletin";
  const title = isBulletin ? "weekly boarding bulletin / house newsletter" : config.template;
  const selectedText = selectedItems.length
    ? selectedItems.map((item) => `- [${item.group}] ${item.title}: ${item.text}`).join("\n")
    : "- No source items selected yet.";
  return [
    `You are helping draft a ${title} for ${config.audience}.`,
    `Tone: ${config.tone}.`,
    `Date range: ${prettyDate(range.start)} to ${prettyDate(range.end)}.`,
    config.pupilId && !isBulletin ? `Pupil focus: ${pupilLabel(config.pupilId)}.` : "",
    "",
    "Use only the selected information below. Do not invent facts.",
    "Keep the wording appropriate for the audience and avoid overstating informal boarding notes.",
    "",
    "Selected information:",
    selectedText,
    "",
    "Privacy reminder: check that only appropriate information is included before pasting this into an external AI tool.",
    "",
    isBulletin
      ? "Task: draft a warm, community-focused weekly boarding bulletin that is polished enough for parents and pupils."
      : "Task: draft the requested update. Keep it clear, human, and faithful to the selected facts."
  ].filter((line) => line !== "").join("\n");
}

function selectedAiItems() {
  const config = aiCurrentConfig();
  const candidates = aiCandidateItems(config);
  const selected = new Set(Array.from(document.querySelectorAll("[data-ai-source]:checked")).map((input) => input.dataset.aiSource));
  return candidates.filter((item) => selected.has(item.id));
}

function refreshAiPromptBuilder() {
  const picker = document.querySelector("#aiSourcePicker");
  if (picker) picker.innerHTML = renderAiSourcePicker(aiCandidateItems());
  updateAiPromptPreview();
}

function updateAiPromptPreview() {
  const preview = document.querySelector("#aiPromptPreview");
  if (!preview) return;
  preview.value = generateAiPromptText(aiCurrentConfig(), selectedAiItems());
}

async function copyAiPrompt() {
  updateAiPromptPreview();
  const preview = document.querySelector("#aiPromptPreview");
  const status = document.querySelector("#aiCopyStatus");
  if (!preview) return;
  if (!confirm(AI_COPY_WARNING)) return;
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(preview.value);
    } else {
      preview.removeAttribute("readonly");
      preview.select();
      document.execCommand("copy");
      preview.setAttribute("readonly", "readonly");
    }
    if (status) status.textContent = "Prompt copied. Please review it before using it externally.";
  } catch {
    preview.removeAttribute("readonly");
    preview.select();
    document.execCommand("copy");
    preview.setAttribute("readonly", "readonly");
    if (status) status.textContent = "Prompt selected/copied where supported. Please review it before using it externally.";
  }
}

function renderStudentView() {
  const items = publicDisplayEntries();
  const byType = (type) => items.filter((item) => item.type === type);
  const notices = items.filter((item) => ["general", "upcoming event", "weekend activity", "photo prompt"].includes(item.type));
  const positives = [...byType("shout-out"), ...byType("achievement")];
  const youSaid = byType("you said / we did");
  const birthdays = byType("birthday");
  return `
    ${sectionHeader(
      "Student View / Display",
      "Public house notices, community positives, and anonymous suggestions. This page only uses approved display content.",
      `<button data-section="home">Exit Display</button>`
    )}
    <section class="student-display">
      <div class="display-hero">
        <p class="eyebrow">House display</p>
        <h3>${escapeHtml(state.settings.houseName || "Boarding House")}</h3>
        <p>Community notices, shout-outs, birthdays, and updates approved for display.</p>
      </div>
      <div class="grid two">
        <section>
          <h3>Notices & Events</h3>
          ${notices.length ? notices.slice(0, 8).map(renderPublicDisplayCard).join("") : publicEmpty("No public notices yet.")}
        </section>
        <section>
          <h3>Shout-Outs & Achievements</h3>
          ${positives.length ? positives.slice(0, 8).map(renderPublicDisplayCard).join("") : publicEmpty("No public shout-outs yet.")}
        </section>
        <section>
          <h3>Birthdays</h3>
          ${birthdays.length ? birthdays.slice(0, 6).map(renderPublicDisplayCard).join("") : publicEmpty("No public birthday notices yet.")}
        </section>
        <section>
          <h3>You Said / We Did</h3>
          ${youSaid.length ? youSaid.slice(0, 6).map(renderPublicDisplayCard).join("") : publicEmpty("No public updates yet.")}
        </section>
      </div>
    </section>
    <section class="panel suggestion-box">
      <h3>Anonymous Suggestion Box</h3>
      <p class="muted">Suggestions can be anonymous. This is not an emergency route; please speak to house staff or normal school support routes for anything urgent or serious.</p>
      <div class="form-grid">
        <label>Suggestion category
          <select id="studentSuggestionCategory">
            ${SUGGESTION_CATEGORIES.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(publicSuggestionLabel(category))}</option>`).join("")}
          </select>
        </label>
        <label class="wide">Your suggestion
          <textarea id="studentSuggestionMessage" placeholder="Share an idea, nomination, or general feedback"></textarea>
        </label>
      </div>
      <div class="actions"><button class="primary" data-submit-suggestion>Submit Suggestion</button></div>
      <p id="suggestionThanks" class="muted small" aria-live="polite"></p>
    </section>
  `;
}

function renderPublicDisplayCard(item) {
  return card(
    item.title,
    `<p>${escapeHtml(item.body || "")}</p>`,
    [item.type],
    ""
  );
}

function publicEmpty(text) {
  return `<div class="empty-state"><strong>${escapeHtml(text)}</strong><span>Check back soon.</span></div>`;
}

function renderSuggestionReview() {
  const suggestions = state.studentSuggestions.filter((item) => item.archived !== true).sort(sortNewest);
  return `
    <div class="actions"><button data-open-form="displayItem">Add Display Item</button></div>
    <h3 class="subhead">Suggestion Review Inbox</h3>
    <p class="muted small">Staff review suggestions before anything becomes public. No private tracking codes are issued to pupils.</p>
    <div class="grid">${suggestions.length ? suggestions.map(renderSuggestionCard).join("") : emptyState("No student suggestions yet.")}</div>
    <h3 class="subhead">Display Items</h3>
    <div class="grid">${state.displayItems.filter((item) => item.archived !== true).sort(sortNewest).map(renderDisplayItemCard).join("") || emptyState("No display items yet.")}</div>
  `;
}

function renderSuggestionCard(item) {
  const actions = [
    ...SUGGESTION_STATUSES.filter((status) => status !== item.status).map((status) => `<button data-suggestion-status="${item.id}:${status}">${escapeHtml(status)}</button>`),
    `<button data-open-form="suggestion" data-edit-id="${item.id}">Review/Edit</button>`,
    `<button data-suggestion-convert="${item.id}:maintenance">To Maintenance</button>`,
    `<button data-suggestion-convert="${item.id}:shoutout">To Shout-Out</button>`,
    `<button data-suggestion-convert="${item.id}:calendar">To Calendar</button>`,
    item.category === "wellbeing/worries box" ? "" : `<button data-suggestion-publish="${item.id}">Publish You Said / We Did</button>`,
    `<button class="danger" data-delete-record="studentSuggestions:${item.id}">Delete</button>`
  ].filter(Boolean).join("");
  return card(
    item.category,
    `<p>${escapeHtml(item.message)}</p>${item.publicResponse ? `<p><strong>Public response:</strong> ${escapeHtml(item.publicResponse)}</p>` : ""}<p class="muted small">Submitted ${escapeHtml(prettyDateTime(item.createdAt))}${item.convertedToType ? ` | converted to ${escapeHtml(item.convertedToType)}` : ""}</p>`,
    [statusTag(item.status), item.category === "wellbeing/worries box" ? { text: "Review only", className: "warn" } : "", item.publicYouSaidWeDid ? { text: "Published", className: "good" } : ""],
    actions
  );
}

function renderDisplayItemCard(item) {
  return card(
    item.title,
    `<p>${escapeHtml(item.body)}</p><p class="muted small">Expiry ${escapeHtml(prettyDate(item.publicExpiryDate))} | created by ${escapeHtml(staffLabel(item.createdByStaffId))}</p>`,
    [item.type, item.approved ? { text: "Approved", className: "good" } : { text: "Draft", className: "warn" }, item.visibility || "Staff-only"],
    `<button data-open-form="displayItem" data-edit-id="${item.id}">Edit</button><button class="danger" data-delete-record="displayItems:${item.id}">Delete</button>`
  );
}

function renderSettings() {
  const term = activeTerm() || {};
  return `
    ${sectionHeader("Settings", "House settings, staff list, pupil import, local data controls, and backup tools.")}
    <div class="grid two">
      <section class="panel">
        <h3>Basic Settings</h3>
        <div class="form-grid">
          <label>House name<input id="settingHouseName" value="${escapeHtml(state.settings.houseName)}"></label>
          <label>Backup reminder frequency days<input id="settingBackupDays" type="number" min="1" value="${escapeHtml(state.settings.backupReminderFrequencyDays)}"></label>
        </div>
        <div class="actions"><button class="primary" data-save-settings>Save Settings</button></div>
      </section>
      <section class="panel">
        <h3>Current Term</h3>
        <div class="form-grid">
          <label>Term name<input id="settingTermName" value="${escapeHtml(term.name || "")}" placeholder="e.g. Summer Term 2026"></label>
          ${textField("settingTermStart", "Term start date", term.startDate || today(), false, "date")}
          ${textField("settingTermEnd", "Term end date", term.endDate || today(), false, "date")}
          ${textField("settingHalfTermStart", "Half-term start", term.halfTermStart || "", false, "date")}
          ${textField("settingHalfTermEnd", "Half-term end", term.halfTermEnd || "", false, "date")}
          <label class="wide">Exeat / holiday reminders<textarea id="settingHolidayReminders" placeholder="Optional short reminders">${escapeHtml(term.holidayReminders || term.exeatDates || "")}</textarea></label>
        </div>
        <p class="muted small">Term dates drive termly points, end-of-term summaries, and archive boundaries.</p>
      </section>
      <section class="panel">
        <h3>Staff List</h3>
        <div class="actions"><button class="primary" data-open-form="staff">Add Staff</button></div>
        <div class="grid">${state.staff.length ? state.staff.map(renderStaffCard).join("") : emptyState("No staff added yet.")}</div>
      </section>
      <section class="panel">
        <h3>Pupil CSV / Spreadsheet Paste Import</h3>
        <p class="muted small">Columns: name, yearGroup, roomCorridor, tutor, boardingType, birthday, dietaryNote, medicalNote, houseRole, staffNote</p>
        <textarea id="csvPaste" placeholder="Paste rows from a spreadsheet or CSV here"></textarea>
        <div class="actions"><button data-import-pupils>Import Pupil Rows</button></div>
      </section>
      <section class="panel">
        <h3>Backup / Import</h3>
        <div class="actions">
          <button data-export-json>Export JSON Backup</button>
          <button data-import-json>Import JSON Backup</button>
        </div>
        <input id="jsonImportFile" type="file" accept="application/json" hidden>
        <p>${escapeHtml(backupStatusText())}</p>
        <p class="muted small">Browser data can be lost if local storage is cleared. Export regularly.</p>
      </section>
      <section class="panel">
        <h3>Point Defaults</h3>
        <div class="form-grid">
          ${Object.entries(state.settings.pointDefaults).map(([key, value]) => `<label>${escapeHtml(key)}<input data-point-default="${key}" type="number" value="${escapeHtml(value)}"></label>`).join("")}
        </div>
        <div class="actions"><button data-save-points>Save Point Defaults</button></div>
      </section>
      <section class="panel">
        <h3>Demo Data Controls</h3>
        <p class="muted">Demo data replaces the current local state with sample records. Export first if needed.</p>
        <div class="actions">
          <button data-load-demo>Load Demo Data</button>
          <button data-clear-demo>Clear Demo Data</button>
        </div>
        <p>Demo loaded: <strong>${state.settings.demoDataLoaded ? "Yes" : "No"}</strong></p>
      </section>
      <section class="panel wide">
        <h3>Student Display & Suggestions</h3>
        ${renderSuggestionReview()}
      </section>
      <section class="panel danger-zone">
        <h3>Archive / Reset</h3>
        <p>Archive completed term records only after exporting a backup and preparing the end-of-term summary. Reset clears everything in this browser.</p>
        <div class="actions"><button class="danger" data-archive-term>Archive Current Term</button><button class="danger" data-reset-all>Reset All Data</button></div>
      </section>
    </div>
  `;
}

function renderStaffCard(staff) {
  return card(
    staff.name,
    `<p>${escapeHtml(staff.role || "No role set")}</p><p class="muted">${escapeHtml(staff.usualDutyNotes || "No usual duty notes.")}</p><p class="muted small">${escapeHtml(staff.contactNote || "")}</p>`,
    [staff.active === false ? { text: "Inactive", className: "bad" } : "Active", staff.id === currentStaffId() ? { text: "Selected", className: "good" } : ""],
    `<button data-open-form="staff" data-edit-id="${staff.id}">Edit</button><button class="danger" data-delete-record="staff:${staff.id}">Delete</button>`
  );
}

const renderers = {
  home: renderHome,
  pupils: renderPupils,
  handover: renderHandover,
  followups: renderFollowUps,
  behaviour: renderBehaviour,
  achievements: renderAchievements,
  calendar: renderCalendar,
  rota: renderRota,
  maintenance: renderMaintenance,
  contacts: renderContacts,
  student: renderStudentView,
  ai: renderAiPrompts,
  exports: renderExports,
  settings: renderSettings
};

function sortNewest(a, b) {
  return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
}

function sortHandover(a, b) {
  const order = { "Priority": 0, "Needs attention": 1, "For awareness": 2 };
  return (order[a.priority] ?? 3) - (order[b.priority] ?? 3) || sortNewest(a, b);
}

function sortTasks(a, b) {
  return (a.dueDate || "9999-99-99").localeCompare(b.dueDate || "9999-99-99") || sortNewest(a, b);
}

function sortCalendar(a, b) {
  const aDate = `${a.occurrenceDate || a.date || "9999-99-99"}T${a.time || "99:99"}`;
  const bDate = `${b.occurrenceDate || b.date || "9999-99-99"}T${b.time || "99:99"}`;
  return aDate.localeCompare(bDate) || sortNewest(a, b);
}

function sortRota(a, b) {
  return (a.date || "9999-99-99").localeCompare(b.date || "9999-99-99") || (a.dutyType || "").localeCompare(b.dutyType || "");
}

function targetLabel(record) {
  if (record.targetType === "pupil") return pupilLabel(record.pupilId) || "Pupil not set";
  if (record.targetType === "group") return record.groupName || "Group";
  return "Whole house";
}

function calendarSummary(item) {
  const bits = [
    item.time || "",
    item.title,
    item.linkedPupilId ? pupilLabel(item.linkedPupilId) : "",
    item.linkedStaffId ? staffLabel(item.linkedStaffId) : "",
    item.linkedRoomAreaId ? roomAreaName(item.linkedRoomAreaId) : ""
  ].filter(Boolean);
  return bits.join(" | ");
}

function scopeText(record) {
  if (record.targetType === "pupil") return `Linked pupil: ${pupilLabel(record.pupilId) || "not set"}`;
  if (record.targetType === "group") return `Linked group: ${record.groupName || "not set"}`;
  return "Linked to whole house";
}

function backupIsDue() {
  const last = state.backupMeta.lastBackupExportedAt || state.settings.lastBackupExportedAt;
  if (!last) return true;
  const days = Math.floor((new Date(`${today()}T00:00:00`) - new Date(`${last.slice(0, 10)}T00:00:00`)) / 86400000);
  return days >= Number(state.settings.backupReminderFrequencyDays || 7);
}

function backupStatusText() {
  const last = state.backupMeta.lastBackupExportedAt || state.settings.lastBackupExportedAt;
  if (!last) return "No backup export recorded yet.";
  return `Last backup exported ${prettyDateTime(last)}.`;
}

function wireView() {
  document.querySelectorAll("[data-open-form]").forEach((button) => {
    button.addEventListener("click", () => openForm(button.dataset.openForm, button.dataset.editId || ""));
  });
  document.querySelectorAll("[data-delete-record]").forEach((button) => {
    button.addEventListener("click", () => deleteRecord(button.dataset.deleteRecord));
  });
  document.querySelectorAll("[data-section]").forEach((button) => {
    button.addEventListener("click", () => setSection(button.dataset.section));
  });
  document.querySelector("[data-back-pupils]")?.addEventListener("click", () => {
    selectedPupilId = "";
    render();
  });
  document.querySelectorAll("[data-view-pupil]").forEach((button) => {
    button.addEventListener("click", () => {
      selectedPupilId = button.dataset.viewPupil;
      render();
    });
  });
  document.querySelector("#pupilSearch")?.addEventListener("input", filterPupils);
  document.querySelector("#dailyNote")?.addEventListener("input", updateDailyNote);
  document.querySelectorAll("[name^='ai'], #aiKeyPoints").forEach((input) => {
    input.addEventListener("input", refreshAiPromptBuilder);
    input.addEventListener("change", refreshAiPromptBuilder);
  });
  document.querySelector("#aiSourcePicker")?.addEventListener("change", (event) => {
    if (event.target.matches("[data-ai-source]")) updateAiPromptPreview();
  });
  document.querySelector("[data-copy-ai-prompt]")?.addEventListener("click", copyAiPrompt);
  document.querySelectorAll("[name^='weeklySummary'], [name='termSummarySensitive']").forEach((input) => {
    input.addEventListener("input", refreshSummaryPreviews);
    input.addEventListener("change", refreshSummaryPreviews);
  });
  document.querySelector("[data-print-weekly-summary]")?.addEventListener("click", printWeeklySummary);
  document.querySelector("[data-prepare-term-summary]")?.addEventListener("click", prepareTermSummary);
  document.querySelector("[data-archive-term]")?.addEventListener("click", archiveActiveTerm);
  document.querySelectorAll("[data-toggle-archived]").forEach((button) => {
    button.addEventListener("click", () => {
      includeArchived[button.dataset.toggleArchived] = !includeArchived[button.dataset.toggleArchived];
      render();
    });
  });
  document.querySelectorAll("[data-export-json]").forEach((button) => button.addEventListener("click", exportJson));
  document.querySelectorAll("[data-import-json]").forEach((button) => button.addEventListener("click", () => document.querySelector("#jsonImportFile")?.click()));
  document.querySelector("#jsonImportFile")?.addEventListener("change", importJson);
  document.querySelector("[data-save-settings]")?.addEventListener("click", saveSettings);
  document.querySelector("[data-save-points]")?.addEventListener("click", savePointDefaults);
  document.querySelector("[data-submit-suggestion]")?.addEventListener("click", submitStudentSuggestion);
  document.querySelector("[data-import-pupils]")?.addEventListener("click", importPupilRows);
  document.querySelector("[data-jump-import]")?.addEventListener("click", () => setSection("settings"));
  document.querySelector("[data-load-demo]")?.addEventListener("click", loadDemoData);
  document.querySelector("[data-clear-demo]")?.addEventListener("click", clearDemoData);
  document.querySelector("[data-reset-all]")?.addEventListener("click", resetAllData);
  document.querySelectorAll("[data-resolve-note]").forEach((button) => {
    button.addEventListener("click", () => updateNoteStatus(button.dataset.resolveNote, "Resolved / closed"));
  });
  document.querySelectorAll("[data-reopen-note]").forEach((button) => {
    button.addEventListener("click", () => updateNoteStatus(button.dataset.reopenNote, "Open"));
  });
  document.querySelectorAll("[data-create-followup]").forEach((button) => {
    button.addEventListener("click", () => createFollowUpFromNote(button.dataset.createFollowup));
  });
  document.querySelectorAll("[data-maintenance-handover]").forEach((button) => {
    button.addEventListener("click", () => createHandoverFromMaintenance(button.dataset.maintenanceHandover));
  });
  document.querySelectorAll("[data-handover-maintenance]").forEach((button) => {
    button.addEventListener("click", () => createMaintenanceFromHandover(button.dataset.handoverMaintenance));
  });
  document.querySelectorAll("[data-task-status]").forEach((button) => {
    button.addEventListener("click", () => {
      const [id, status] = button.dataset.taskStatus.split(":");
      updateTaskStatus(id, status);
    });
  });
  document.querySelectorAll("[data-suggestion-status]").forEach((button) => {
    button.addEventListener("click", () => {
      const [id, status] = button.dataset.suggestionStatus.split(":");
      updateSuggestionStatus(id, status);
    });
  });
  document.querySelectorAll("[data-suggestion-convert]").forEach((button) => {
    button.addEventListener("click", () => {
      const [id, type] = button.dataset.suggestionConvert.split(":");
      convertSuggestion(id, type);
    });
  });
  document.querySelectorAll("[data-suggestion-publish]").forEach((button) => {
    button.addEventListener("click", () => publishSuggestion(button.dataset.suggestionPublish));
  });
}

function summaryControlState() {
  return {
    weeklyStart: document.querySelector("[name='weeklySummaryStart']")?.value || weekStart(),
    weeklyEnd: document.querySelector("[name='weeklySummaryEnd']")?.value || today(),
    weeklyArchived: Boolean(document.querySelector("[name='weeklySummaryArchived']")?.checked),
    weeklySensitive: Boolean(document.querySelector("[name='weeklySummarySensitive']")?.checked),
    termSensitive: Boolean(document.querySelector("[name='termSummarySensitive']")?.checked)
  };
}

function refreshSummaryPreviews() {
  const controls = summaryControlState();
  const weekly = document.querySelector("#weeklySummaryPreview");
  const term = document.querySelector("#termSummaryPreview");
  if (weekly) {
    weekly.innerHTML = renderWeeklySummary({
      start: controls.weeklyStart,
      end: controls.weeklyEnd,
      includeArchived: controls.weeklyArchived,
      includeSensitive: controls.weeklySensitive
    });
  }
  if (term) term.innerHTML = renderTermSummary({ term: activeTerm(), includeSensitive: controls.termSensitive });
}

function printWeeklySummary() {
  refreshSummaryPreviews();
  document.body.classList.add("printing-weekly");
  document.body.classList.remove("printing-term");
  window.print();
}

function prepareTermSummary() {
  const term = activeTerm();
  if (!term) {
    alert("Set an active term in Settings before preparing an end-of-term summary.");
    return;
  }
  refreshSummaryPreviews();
  state.backupMeta.lastTermSummaryPreparedAt = nowIso();
  state.backupMeta.lastTermSummaryPreparedForTermId = term.id;
  saveState();
  document.body.classList.add("printing-term");
  document.body.classList.remove("printing-weekly");
  window.print();
  render();
}

function clearPrintMode() {
  document.body.classList.remove("printing-weekly", "printing-term");
}

function archiveActiveTerm() {
  const term = activeTerm();
  if (!term) {
    alert("Set an active term in Settings before archiving.");
    return;
  }
  if (backupIsDue()) {
    alert("Export a recent JSON backup before archiving this term.");
    return;
  }
  if (state.backupMeta.lastTermSummaryPreparedForTermId !== term.id) {
    alert("Prepare the end-of-term summary for this term before archiving.");
    return;
  }
  if (!confirm(`Archive completed records for ${term.name || "the current term"}? Open follow-ups, open handover and unresolved maintenance will carry forward.`)) return;
  if (!confirm("Final check: records remain stored locally, but archived records will be hidden from dashboards by default. Continue?")) return;
  const stamp = nowIso();
  archiveTermRecords(term, stamp);
  state.terms = state.terms.map((item) => item.id === term.id ? { ...item, archived: true, archivedAt: stamp, updatedAt: stamp } : item);
  state.settings.activeTermId = "";
  state.backupMeta.lastArchivedTermAt = stamp;
  saveState();
  alert("Term archived. Set the next active term in Settings when ready.");
  setSection("settings");
}

function archiveTermRecords(term, stamp) {
  const start = term.startDate || "1900-01-01";
  const end = term.endDate || "9999-12-31";
  const archiveIf = (collection, eligible) => {
    state[collection] = state[collection].map((item) => {
      if (item.archived === true || !inDateRange(summaryDate(item), start, end) || !eligible(item)) return item;
      return { ...item, archived: true, archivedAt: stamp, updatedAt: stamp };
    });
  };
  archiveIf("behaviourRewards", () => true);
  archiveIf("achievements", () => true);
  archiveIf("calendarItems", () => true);
  archiveIf("dutyRota", () => true);
  archiveIf("contactLogs", () => true);
  archiveIf("displayItems", () => true);
  archiveIf("followUpTasks", (item) => item.status === "Done");
  archiveIf("handoverNotes", (item) => item.status === "Resolved / closed");
  archiveIf("maintenanceItems", maintenanceClosed);
  archiveIf("studentSuggestions", (item) => ["Reviewed", "Actioned", "Not possible"].includes(item.status));
  archiveIf("dailyBriefingNotes", () => true);
}

function filterPupils(event) {
  const query = event.target.value.trim().toLowerCase();
  const list = document.querySelector("#pupilList");
  const pupils = state.pupils
    .filter((pupil) => [pupil.name, pupil.yearGroup, pupil.roomCorridor, pupil.tutor, pupil.boardingType, pupil.houseRole].join(" ").toLowerCase().includes(query))
    .sort((a, b) => a.name.localeCompare(b.name));
  list.innerHTML = pupils.length ? pupils.map(renderPupilCard).join("") : emptyState("No matching pupils.");
  wireView();
}

function updateDailyNote(event) {
  const note = dailyNote();
  note.note = event.target.value;
  note.updatedAt = nowIso();
  note.createdByStaffId = note.createdByStaffId || currentStaffId();
  saveState();
}

function openForm(kind, id = "") {
  const config = formConfig(kind);
  if (!config) return;
  const existing = id ? config.items().find((item) => item.id === id) : null;
  const record = existing || config.defaults();
  dialogTitle.textContent = existing ? `Edit ${config.label}` : `Add ${config.label}`;
  dialogKicker.textContent = kind === "quick" ? "Quick Add" : "Local entry";
  dialogFields.innerHTML = config.fields(record).join("");
  dialogForm.dataset.kind = kind;
  dialogForm.dataset.id = id;
  wireDialogFields(kind);
  dialog.showModal();
  focusFirstDialogField();
}

function openQuickAdd() {
  dialogTitle.textContent = "Quick Add";
  dialogKicker.textContent = "Available from every staff page";
  dialogFields.innerHTML = `
    <label class="wide">Entry type
      <select id="quickAddType">
        <option value="handover">Handover note</option>
        <option value="followup">Follow-up task</option>
        <option value="behaviour">Behaviour/reward entry</option>
        <option value="achievement">Achievement</option>
        <option value="calendar">Calendar item</option>
        <option value="rota">Duty rota entry</option>
        <option value="maintenance">Maintenance issue</option>
        <option value="contact">Contact note</option>
        <option value="displayItem">Display item</option>
        <option value="pupil">Pupil</option>
        <option value="staff">Staff</option>
      </select>
    </label>
    <div id="quickAddInner" class="wide form-grid"></div>
  `;
  const select = dialogFields.querySelector("#quickAddType");
  const inner = dialogFields.querySelector("#quickAddInner");
  const paint = () => {
    const config = formConfig(select.value);
    dialogForm.dataset.kind = select.value;
    dialogForm.dataset.id = "";
    inner.innerHTML = config.fields(config.defaults()).join("");
    wireDialogFields(select.value);
  };
  select.addEventListener("change", paint);
  paint();
  dialog.showModal();
  select.focus();
}

function focusFirstDialogField() {
  const field = dialogFields.querySelector("input, select, textarea, button");
  if (field) field.focus();
}

function formConfig(kind) {
  const configs = {
    pupil: {
      label: "Pupil",
      items: () => state.pupils,
      defaults: () => ({
        id: uid("pupil"),
        name: "",
        yearGroup: "L6",
        roomCorridor: "",
        tutor: "",
        boardingType: "Full",
        birthday: "",
        dietaryNote: "",
        medicalNote: "",
        houseRole: "",
        staffNote: "",
        active: true
      }),
      fields: (record) => [
        textField("name", "Name", record.name, true),
        selectField("yearGroup", "Year group", record.yearGroup, ["L6", "U6"], true),
        textField("roomCorridor", "Room/corridor", record.roomCorridor),
        textField("tutor", "Tutor", record.tutor),
        selectField("boardingType", "Boarding type", record.boardingType, ["Full", "Flexi"]),
        textField("birthday", "Birthday", record.birthday, false, "date"),
        textField("dietaryNote", "Dietary note", record.dietaryNote),
        textField("medicalNote", "Medical note", record.medicalNote),
        textField("houseRole", "House role", record.houseRole),
        textAreaField("staffNote", "Brief staff note", record.staffNote),
        checkboxField("active", "Active", record.active !== false)
      ],
      save: savePupil
    },
    staff: {
      label: "Staff",
      items: () => state.staff,
      defaults: () => ({
        id: uid("staff"),
        name: "",
        role: "",
        usualDutyNotes: "",
        contactNote: "",
        active: true
      }),
      fields: (record) => [
        textField("name", "Staff name", record.name, true),
        textField("role", "Role", record.role),
        textAreaField("usualDutyNotes", "Usual duty notes", record.usualDutyNotes),
        textField("contactNote", "Contact note", record.contactNote),
        checkboxField("active", "Active", record.active !== false)
      ],
      save: saveStaff
    },
    handover: {
      label: "Handover Note",
      items: () => state.handoverNotes,
      defaults: () => ({
        id: uid("handover"),
        targetType: "wholeHouse",
        pupilId: "",
        groupName: "",
        category: HANDOVER_CATEGORIES[0],
        note: "",
        priority: "For awareness",
        followUpNeeded: false,
        linkedFollowUpTaskId: "",
        loggedElsewhere: false,
        loggedElsewhereWhere: "",
        status: "Open",
        visibility: "Staff-only",
        publicExpiryDate: "",
        sensitivity: "Check before including",
        archived: false
      }),
      fields: (record) => [
        selectField("targetType", "Target", record.targetType, TARGET_TYPES, true, { pupil: "Pupil", group: "Group", wholeHouse: "Whole house" }),
        selectField("pupilId", "Pupil", record.pupilId, pupilOptions()),
        textField("groupName", "Group name", record.groupName),
        selectField("category", "Category", record.category, HANDOVER_CATEGORIES, true),
        textAreaField("note", "Note", record.note, true),
        selectField("priority", "Priority", record.priority, PRIORITIES, true),
        checkboxField("followUpNeeded", "Follow-up needed", Boolean(record.followUpNeeded)),
        checkboxField("loggedElsewhere", "Logged elsewhere", Boolean(record.loggedElsewhere)),
        textField("loggedElsewhereWhere", "Where logged, if relevant", record.loggedElsewhereWhere),
        selectField("status", "Status", record.status, NOTE_STATUSES, true),
        selectField("visibility", "Visibility", record.visibility || "Staff-only", VISIBILITY, true),
        textField("publicExpiryDate", "Public expiry date", record.publicExpiryDate, false, "date"),
        selectField("sensitivity", "Sensitivity", record.sensitivity || "Check before including", SENSITIVITY, true)
      ],
      save: saveHandover
    },
    followup: {
      label: "Follow-Up Task",
      items: () => state.followUpTasks,
      defaults: () => ({
        id: uid("followup"),
        task: "",
        targetType: "wholeHouse",
        pupilId: "",
        groupName: "",
        assignedToStaffId: currentStaffId(),
        dueDate: today(),
        priority: "For awareness",
        status: "Open",
        sourceType: "manual",
        sourceId: "",
        archived: false
      }),
      fields: (record) => [
        textAreaField("task", "Task", record.task, true),
        selectField("targetType", "Linked to", record.targetType, TARGET_TYPES, true, { pupil: "Pupil", group: "Group", wholeHouse: "Whole house" }),
        selectField("pupilId", "Pupil", record.pupilId, pupilOptions()),
        textField("groupName", "Group name", record.groupName),
        selectField("assignedToStaffId", "Assigned to", record.assignedToStaffId || currentStaffId(), staffOptions()),
        textField("dueDate", "Due date", record.dueDate, false, "date"),
        selectField("priority", "Priority", record.priority, PRIORITIES, true),
        selectField("status", "Status", record.status, TASK_STATUSES, true)
      ],
      save: saveFollowUp
    },
    behaviour: {
      label: "Behaviour / Reward Entry",
      items: () => state.behaviourRewards,
      defaults: () => ({
        id: uid("behaviour"),
        pupilId: "",
        entryKind: "Positive",
        category: state.settings.categories.positive[0],
        note: "",
        points: defaultPointsFor("Positive", state.settings.categories.positive[0]),
        followUpNeeded: false,
        linkedFollowUpTaskId: "",
        visibility: "Staff-only",
        publicExpiryDate: "",
        sensitivity: "Check before including",
        archived: false
      }),
      fields: (record) => [
        selectField("pupilId", "Pupil", record.pupilId, pupilOptions().filter((option) => option.value), true),
        selectField("entryKind", "Positive or concern", record.entryKind, ENTRY_KINDS, true),
        selectField("category", "Category", record.category, [...state.settings.categories.positive, ...state.settings.categories.concern], true),
        textAreaField("note", "Short note", record.note, true),
        textField("points", "Points", record.points, false, "number"),
        checkboxField("followUpNeeded", "Create linked follow-up", Boolean(record.followUpNeeded)),
        selectField("visibility", "Visibility", record.visibility || "Staff-only", VISIBILITY, true),
        textField("publicExpiryDate", "Public expiry date", record.publicExpiryDate, false, "date"),
        selectField("sensitivity", "Sensitivity", record.sensitivity || "Check before including", SENSITIVITY, true)
      ],
      save: saveBehaviour
    },
    achievement: {
      label: "Achievement",
      items: () => state.achievements,
      defaults: () => ({
        id: uid("achievement"),
        pupilId: "",
        category: ACHIEVEMENT_CATEGORIES[0],
        title: "",
        note: "",
        addRewardPoints: false,
        points: state.settings.pointDefaults.strongContribution,
        linkedBehaviourRewardEntryId: "",
        includeInBulletin: false,
        includeInShoutOuts: false,
        visibility: "Staff-only",
        publicExpiryDate: "",
        sensitivity: "Safe to include",
        archived: false
      }),
      fields: (record) => [
        selectField("pupilId", "Pupil", record.pupilId, pupilOptions().filter((option) => option.value), true),
        selectField("category", "Category", record.category, ACHIEVEMENT_CATEGORIES, true),
        textField("title", "Achievement", record.title, true),
        textAreaField("note", "Details", record.note),
        checkboxField("addRewardPoints", "Add reward points", Boolean(record.addRewardPoints)),
        textField("points", "Points to add", record.points, false, "number"),
        checkboxField("includeInShoutOuts", "Appear in shout-outs", Boolean(record.includeInShoutOuts)),
        checkboxField("includeInBulletin", "Appear in weekly bulletin prompt", Boolean(record.includeInBulletin)),
        selectField("visibility", "Visibility", record.visibility || "Staff-only", VISIBILITY, true),
        textField("publicExpiryDate", "Public expiry date", record.publicExpiryDate, false, "date"),
        selectField("sensitivity", "Sensitivity", record.sensitivity || "Safe to include", SENSITIVITY, true)
      ],
      save: saveAchievement
    },
    calendar: {
      label: "Calendar Item",
      items: () => state.calendarItems,
      defaults: () => ({
        id: uid("calendar"),
        title: "",
        type: CALENDAR_TYPES[0],
        date: today(),
        time: "",
        linkedPupilId: "",
        linkedStaffId: "",
        linkedRoomAreaId: "",
        notes: "",
        recurrence: "one-off",
        recurrenceEndDate: "",
        visibility: "Staff-only",
        publicExpiryDate: "",
        sensitivity: "Check before including",
        archived: false
      }),
      fields: (record) => [
        textField("title", "Title", record.title, true),
        selectField("type", "Item type", record.type, CALENDAR_TYPES, true),
        textField("date", "Date", record.date, true, "date"),
        textField("time", "Time", record.time, false, "time"),
        selectField("linkedPupilId", "Linked pupil", record.linkedPupilId, pupilOptions()),
        selectField("linkedStaffId", "Linked staff", record.linkedStaffId, [{ value: "", label: "Not linked" }, ...staffOptions()]),
        selectField("linkedRoomAreaId", "Linked room/area", record.linkedRoomAreaId, roomAreaOptions()),
        textAreaField("notes", "Notes", record.notes),
        selectField("recurrence", "Recurrence", record.recurrence || "one-off", RECURRENCE_OPTIONS, true),
        textField("recurrenceEndDate", "Recurrence end date", record.recurrenceEndDate, false, "date"),
        selectField("visibility", "Visibility", record.visibility || "Staff-only", VISIBILITY, true),
        textField("publicExpiryDate", "Public expiry date", record.publicExpiryDate, false, "date"),
        selectField("sensitivity", "Sensitivity", record.sensitivity || "Check before including", SENSITIVITY, true)
      ],
      save: saveCalendarItem
    },
    rota: {
      label: "Duty Rota Entry",
      items: () => state.dutyRota,
      defaults: () => ({
        id: uid("rota"),
        date: today(),
        staffId: currentStaffId(),
        dutyType: "weekday duty",
        notes: "",
        archived: false
      }),
      fields: (record) => [
        textField("date", "Date", record.date, true, "date"),
        selectField("staffId", "Staff member", record.staffId || currentStaffId(), staffOptions(), true),
        selectField("dutyType", "Duty type", record.dutyType || "weekday duty", DUTY_TYPES, true),
        textAreaField("notes", "Short duty note", record.notes)
      ],
      save: saveDutyRotaEntry
    },
    maintenance: {
      label: "Maintenance / Operations Issue",
      items: () => state.maintenanceItems,
      defaults: () => ({
        id: uid("maintenance"),
        issue: "",
        locationRoomAreaId: state.roomsAreas.find(isActive)?.id || "",
        locationText: "",
        category: MAINTENANCE_CATEGORIES[0],
        status: "Open",
        dateReported: today(),
        followUpDate: "",
        linkedPupilId: "",
        notes: "",
        addToHandover: false,
        linkedHandoverNoteId: "",
        visibility: "Staff-only",
        publicExpiryDate: "",
        sensitivity: "Safe to include",
        archived: false
      }),
      fields: (record) => [
        textField("issue", "Issue/task", record.issue, true),
        selectField("locationRoomAreaId", "Room/area", record.locationRoomAreaId, roomAreaOptions()),
        textField("locationText", "Location text, if not listed", record.locationText),
        selectField("category", "Category", record.category, MAINTENANCE_CATEGORIES, true),
        selectField("status", "Status", record.status, MAINTENANCE_STATUSES, true),
        textField("dateReported", "Date reported", record.dateReported, false, "date"),
        textField("followUpDate", "Follow-up date", record.followUpDate, false, "date"),
        selectField("linkedPupilId", "Linked pupil, if relevant", record.linkedPupilId, pupilOptions()),
        textAreaField("notes", "Notes", record.notes),
        checkboxField("addToHandover", "Add to handover", Boolean(record.addToHandover)),
        selectField("visibility", "Visibility", record.visibility || "Staff-only", VISIBILITY, true),
        selectField("sensitivity", "Sensitivity", record.sensitivity || "Safe to include", SENSITIVITY, true)
      ],
      save: saveMaintenance
    },
    contact: {
      label: "Contact Log Entry",
      items: () => state.contactLogs,
      defaults: () => ({
        id: uid("contact"),
        pupilId: "",
        contactType: CONTACT_TYPES[0],
        summary: "",
        followUpNeeded: false,
        linkedFollowUpTaskId: "",
        loggedElsewhere: false,
        sensitivity: "Check before including",
        archived: false
      }),
      fields: (record) => [
        selectField("pupilId", "Linked pupil", record.pupilId, pupilOptions().filter((option) => option.value), true),
        selectField("contactType", "Contact type", record.contactType, CONTACT_TYPES, true),
        textAreaField("summary", "Brief summary only", record.summary, true),
        checkboxField("followUpNeeded", "Create linked follow-up", Boolean(record.followUpNeeded)),
        checkboxField("loggedElsewhere", "Logged elsewhere", Boolean(record.loggedElsewhere)),
        selectField("sensitivity", "Sensitivity", record.sensitivity || "Check before including", SENSITIVITY, true)
      ],
      save: saveContact
    },
    suggestion: {
      label: "Student Suggestion",
      items: () => state.studentSuggestions,
      defaults: () => ({
        id: uid("suggestion"),
        category: "general feedback",
        message: "",
        status: "New",
        convertedToType: "",
        convertedToId: "",
        publicYouSaidWeDid: false,
        publicResponse: "",
        archived: false
      }),
      fields: (record) => [
        selectField("category", "Category", record.category, SUGGESTION_CATEGORIES, true),
        textAreaField("message", "Suggestion", record.message, true),
        selectField("status", "Status", record.status || "New", SUGGESTION_STATUSES, true),
        textField("convertedToType", "Converted to type", record.convertedToType),
        textField("convertedToId", "Converted to ID", record.convertedToId),
        checkboxField("publicYouSaidWeDid", "Publish as You Said / We Did", Boolean(record.publicYouSaidWeDid)),
        textAreaField("publicResponse", "Public response", record.publicResponse),
        checkboxField("archived", "Archived", Boolean(record.archived))
      ],
      save: saveSuggestion
    },
    displayItem: {
      label: "Display Item",
      items: () => state.displayItems,
      defaults: () => ({
        id: uid("display"),
        title: "",
        body: "",
        type: "general",
        sourceType: "manual",
        sourceId: "",
        visibility: "Staff-only",
        publicExpiryDate: "",
        approved: false,
        archived: false
      }),
      fields: (record) => [
        textField("title", "Title", record.title, true),
        textAreaField("body", "Display text", record.body, true),
        selectField("type", "Display type", record.type || "general", DISPLAY_ITEM_TYPES, true),
        textField("sourceType", "Source type", record.sourceType),
        textField("sourceId", "Source ID", record.sourceId),
        selectField("visibility", "Visibility", record.visibility || "Staff-only", VISIBILITY, true),
        textField("publicExpiryDate", "Public expiry date", record.publicExpiryDate, false, "date"),
        checkboxField("approved", "Approved for display", Boolean(record.approved)),
        checkboxField("archived", "Archived", Boolean(record.archived))
      ],
      save: saveDisplayItem
    },
    roomArea: {
      label: "Room / Area",
      items: () => state.roomsAreas,
      defaults: () => ({
        id: uid("area"),
        name: "",
        type: "room",
        notes: "",
        active: true
      }),
      fields: (record) => [
        textField("name", "Name", record.name, true),
        selectField("type", "Type", record.type, ROOM_AREA_TYPES, true),
        textAreaField("notes", "Notes", record.notes),
        checkboxField("active", "Active", record.active !== false)
      ],
      save: saveRoomArea
    }
  };
  return configs[kind];
}

function textField(name, label, value, required = false, type = "text") {
  return `<label>${escapeHtml(label)}<input name="${name}" type="${type}" value="${escapeHtml(value)}" ${required ? "required" : ""}></label>`;
}

function textAreaField(name, label, value, required = false) {
  return `<label class="wide">${escapeHtml(label)}<textarea name="${name}" ${required ? "required" : ""}>${escapeHtml(value)}</textarea></label>`;
}

function selectField(name, label, value, options, required = false, labels = {}) {
  return `
    <label>${escapeHtml(label)}
      <select name="${name}" ${required ? "required" : ""}>
        ${options.map((option) => {
          const optionValue = typeof option === "string" ? option : option.value;
          const optionLabel = typeof option === "string" ? (labels[option] || option) : option.label;
          return `<option value="${escapeHtml(optionValue)}" ${String(optionValue) === String(value) ? "selected" : ""}>${escapeHtml(optionLabel)}</option>`;
        }).join("")}
      </select>
    </label>
  `;
}

function checkboxField(name, label, checked) {
  return `<label class="check-row"><input name="${name}" type="checkbox" ${checked ? "checked" : ""}> ${escapeHtml(label)}</label>`;
}

function pupilOptions() {
  return [{ value: "", label: "Not linked" }, ...state.pupils.filter(isActive).map((pupil) => ({ value: pupil.id, label: pupil.name }))];
}

function staffOptions() {
  return state.staff.filter(isActive).map((staff) => ({ value: staff.id, label: staff.name }));
}

function roomAreaOptions() {
  return [{ value: "", label: "Not listed" }, ...state.roomsAreas.filter(isActive).map((area) => ({ value: area.id, label: area.name }))];
}

function wireDialogFields(kind) {
  if (kind !== "behaviour") return;
  const kindSelect = dialogForm.querySelector("[name='entryKind']");
  const categorySelect = dialogForm.querySelector("[name='category']");
  const pointsInput = dialogForm.querySelector("[name='points']");
  if (!kindSelect || !categorySelect || !pointsInput) return;
  const paintCategories = (resetCategory = false) => {
    const categories = kindSelect.value === "Concern" ? state.settings.categories.concern : state.settings.categories.positive;
    const current = resetCategory || !categories.includes(categorySelect.value) ? categories[0] : categorySelect.value;
    categorySelect.innerHTML = categories.map((category) => `<option value="${escapeHtml(category)}" ${category === current ? "selected" : ""}>${escapeHtml(category)}</option>`).join("");
    pointsInput.value = defaultPointsFor(kindSelect.value, current);
  };
  kindSelect.addEventListener("change", () => paintCategories(true));
  categorySelect.addEventListener("change", () => {
    pointsInput.value = defaultPointsFor(kindSelect.value, categorySelect.value);
  });
  paintCategories(false);
}

dialogForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const kind = dialogForm.dataset.kind;
  const config = formConfig(kind);
  if (!config) return;
  const id = dialogForm.dataset.id;
  const existing = id ? config.items().find((item) => item.id === id) : null;
  const formData = new FormData(dialogForm);
  const record = { ...(existing || config.defaults()) };
  dialogForm.querySelectorAll("[name]").forEach((input) => {
    record[input.name] = input.type === "checkbox" ? input.checked : formData.get(input.name) || "";
  });
  config.save(record, Boolean(existing));
  dialog.close();
  render();
});

document.querySelectorAll("[data-dialog-close]").forEach((button) => {
  button.addEventListener("click", () => dialog.close());
});

function savePupil(record, editing) {
  const saved = withStamps(record, false);
  if (editing) state.pupils = state.pupils.map((pupil) => pupil.id === saved.id ? saved : pupil);
  else state.pupils.push(saved);
  saveState();
}

function saveStaff(record, editing) {
  const saved = withStamps(record, false);
  if (editing) state.staff = state.staff.map((staff) => staff.id === saved.id ? saved : staff);
  else state.staff.push(saved);
  if (!state.staff.some((staff) => staff.id === state.settings.currentStaffId && staff.active !== false)) {
    state.settings.currentStaffId = state.staff.find(isActive)?.id || saved.id;
  }
  saveState();
}

function saveHandover(record, editing) {
  const saved = withStamps(normaliseTarget(record));
  if (editing) {
    state.handoverNotes = state.handoverNotes.map((note) => note.id === saved.id ? saved : note);
  } else {
    state.handoverNotes.push(saved);
    if (saved.followUpNeeded) createFollowUpFromNote(saved.id, false);
  }
  saveState();
}

function saveFollowUp(record, editing) {
  const saved = withStamps(normaliseTarget(record));
  if (editing) state.followUpTasks = state.followUpTasks.map((task) => task.id === saved.id ? saved : task);
  else state.followUpTasks.push(saved);
  saveState();
}

function saveBehaviour(record, editing) {
  const categoryFallback = record.entryKind === "Concern" ? state.settings.categories.concern[0] : state.settings.categories.positive[0];
  const saved = withStamps({
    ...record,
    category: record.category || categoryFallback,
    points: record.points === "" ? defaultPointsFor(record.entryKind, record.category || categoryFallback) : Number(record.points || 0),
    visibility: record.visibility || "Staff-only",
    sensitivity: record.sensitivity || "Check before including",
    archived: Boolean(record.archived)
  });
  if (editing) {
    state.behaviourRewards = state.behaviourRewards.map((entry) => entry.id === saved.id ? saved : entry);
  } else {
    state.behaviourRewards.push(saved);
    if (saved.followUpNeeded) createFollowUpFromBehaviour(saved.id, false);
  }
  saveState();
}

function saveAchievement(record, editing) {
  const saved = withStamps({
    ...record,
    points: Number(record.points || 0),
    includeInBulletin: Boolean(record.includeInBulletin),
    includeInShoutOuts: Boolean(record.includeInShoutOuts),
    addRewardPoints: Boolean(record.addRewardPoints),
    visibility: record.visibility || "Staff-only",
    sensitivity: record.sensitivity || "Safe to include",
    archived: Boolean(record.archived)
  });
  if (editing) {
    state.achievements = state.achievements.map((entry) => entry.id === saved.id ? saved : entry);
  } else {
    state.achievements.push(saved);
    if (saved.addRewardPoints) createRewardFromAchievement(saved.id, false);
  }
  saveState();
}

function saveCalendarItem(record, editing) {
  const saved = withStamps({
    ...record,
    type: record.type || "house event",
    date: record.date || today(),
    recurrence: record.recurrence || "one-off",
    visibility: record.visibility || "Staff-only",
    sensitivity: record.sensitivity || "Check before including",
    archived: Boolean(record.archived)
  });
  if (editing) state.calendarItems = state.calendarItems.map((entry) => entry.id === saved.id ? saved : entry);
  else state.calendarItems.push(saved);
  saveState();
}

function saveDutyRotaEntry(record, editing) {
  const saved = withStamps({
    ...record,
    date: record.date || today(),
    staffId: record.staffId || currentStaffId(),
    dutyType: record.dutyType || "weekday duty",
    archived: Boolean(record.archived)
  });
  if (editing) state.dutyRota = state.dutyRota.map((entry) => entry.id === saved.id ? saved : entry);
  else state.dutyRota.push(saved);
  saveState();
}

function saveMaintenance(record, editing) {
  const saved = withStamps({
    ...record,
    status: record.status || "Open",
    locationText: record.locationText || roomAreaName(record.locationRoomAreaId, ""),
    visibility: record.visibility || "Staff-only",
    sensitivity: record.sensitivity || "Safe to include",
    archived: Boolean(record.archived)
  });
  if (editing) {
    state.maintenanceItems = state.maintenanceItems.map((entry) => entry.id === saved.id ? saved : entry);
  } else {
    state.maintenanceItems.push(saved);
    if (saved.addToHandover) createHandoverFromMaintenance(saved.id, false);
  }
  saveState();
}

function saveContact(record, editing) {
  const saved = withStamps({
    ...record,
    sensitivity: record.sensitivity || "Check before including",
    archived: Boolean(record.archived)
  });
  if (editing) {
    state.contactLogs = state.contactLogs.map((entry) => entry.id === saved.id ? saved : entry);
  } else {
    state.contactLogs.push(saved);
    if (saved.followUpNeeded) createFollowUpFromContact(saved.id, false);
  }
  saveState();
}

function saveSuggestion(record, editing) {
  const saved = withStamps({
    ...record,
    category: record.category || "general feedback",
    status: record.status || "New",
    publicYouSaidWeDid: Boolean(record.publicYouSaidWeDid),
    archived: Boolean(record.archived)
  }, false);
  if (editing) state.studentSuggestions = state.studentSuggestions.map((entry) => entry.id === saved.id ? saved : entry);
  else state.studentSuggestions.push(saved);
  saveState();
}

function saveDisplayItem(record, editing) {
  const saved = withStamps({
    ...record,
    type: record.type || "general",
    visibility: record.visibility || "Staff-only",
    approved: Boolean(record.approved),
    archived: Boolean(record.archived)
  });
  if (editing) state.displayItems = state.displayItems.map((entry) => entry.id === saved.id ? saved : entry);
  else state.displayItems.push(saved);
  saveState();
}

function saveRoomArea(record, editing) {
  const saved = withStamps(record, false);
  if (editing) state.roomsAreas = state.roomsAreas.map((area) => area.id === saved.id ? saved : area);
  else state.roomsAreas.push(saved);
  saveState();
}

function normaliseTarget(record) {
  const next = { ...record };
  if (next.targetType !== "pupil") next.pupilId = "";
  if (next.targetType !== "group") next.groupName = "";
  return next;
}

function deleteRecord(payload) {
  const [collection, id] = payload.split(":");
  const record = state[collection]?.find((item) => item.id === id);
  if (!record || !confirm("Delete this mistaken entry?")) return;
  state[collection] = state[collection].filter((item) => item.id !== id);
  if (collection === "pupils" && selectedPupilId === id) selectedPupilId = "";
  if (collection === "staff" && state.settings.currentStaffId === id) state.settings.currentStaffId = state.staff.find((staff) => staff.id !== id && staff.active !== false)?.id || "";
  saveState();
  render();
}

function updateNoteStatus(id, status) {
  state.handoverNotes = state.handoverNotes.map((note) => note.id === id ? { ...note, status, updatedAt: nowIso() } : note);
  saveState();
  render();
}

function updateTaskStatus(id, status) {
  state.followUpTasks = state.followUpTasks.map((task) => task.id === id ? { ...task, status, updatedAt: nowIso() } : task);
  saveState();
  render();
}

function submitStudentSuggestion() {
  const category = document.querySelector("#studentSuggestionCategory")?.value || "general feedback";
  const textarea = document.querySelector("#studentSuggestionMessage");
  const message = textarea?.value.trim() || "";
  const thanks = document.querySelector("#suggestionThanks");
  if (!message) {
    if (thanks) thanks.textContent = "Please add a short suggestion before submitting.";
    return;
  }
  state.studentSuggestions.push(withStamps({
    id: uid("suggestion"),
    category,
    message,
    status: "New",
    convertedToType: "",
    convertedToId: "",
    publicYouSaidWeDid: false,
    publicResponse: "",
    archived: false
  }, false));
  saveState();
  if (textarea) textarea.value = "";
  if (thanks) thanks.textContent = "Thank you. Your suggestion has been sent for staff review.";
}

function updateSuggestionStatus(id, status) {
  state.studentSuggestions = state.studentSuggestions.map((item) => item.id === id ? { ...item, status, updatedAt: nowIso() } : item);
  saveState();
  render();
}

function convertSuggestion(id, type) {
  const suggestion = state.studentSuggestions.find((item) => item.id === id);
  if (!suggestion) return;
  if (type === "maintenance") convertSuggestionToMaintenance(suggestion);
  if (type === "shoutout") convertSuggestionToShoutOut(suggestion);
  if (type === "calendar") convertSuggestionToCalendar(suggestion);
  saveState();
  render();
}

function markSuggestionConverted(id, convertedToType, convertedToId) {
  state.studentSuggestions = state.studentSuggestions.map((item) => item.id === id ? {
    ...item,
    status: "Actioned",
    convertedToType,
    convertedToId,
    updatedAt: nowIso()
  } : item);
}

function convertSuggestionToMaintenance(suggestion) {
  const item = withStamps({
    id: uid("maintenance"),
    issue: suggestion.message.slice(0, 90),
    locationRoomAreaId: "",
    locationText: "Student suggestion",
    category: "other",
    status: "Open",
    dateReported: today(),
    followUpDate: "",
    linkedPupilId: "",
    notes: `Created from anonymous suggestion: ${suggestion.category}`,
    addToHandover: false,
    linkedHandoverNoteId: "",
    visibility: "Staff-only",
    publicExpiryDate: "",
    sensitivity: suggestion.category === "wellbeing/worries box" ? "Do not include" : "Check before including",
    archived: false
  });
  state.maintenanceItems.push(item);
  markSuggestionConverted(suggestion.id, "maintenance", item.id);
}

function convertSuggestionToShoutOut(suggestion) {
  const item = withStamps({
    id: uid("display"),
    title: "Student shout-out nomination",
    body: suggestion.message,
    type: "shout-out",
    sourceType: "studentSuggestion",
    sourceId: suggestion.id,
    visibility: "Staff-only",
    publicExpiryDate: "",
    approved: false,
    archived: false
  });
  state.displayItems.push(item);
  markSuggestionConverted(suggestion.id, "displayItem", item.id);
}

function convertSuggestionToCalendar(suggestion) {
  const item = withStamps({
    id: uid("calendar"),
    title: `Student suggestion: ${suggestion.message.slice(0, 60)}`,
    type: suggestion.category === "weekend activity suggestion" ? "weekend activity" : "house event",
    date: today(),
    time: "",
    linkedPupilId: "",
    linkedStaffId: "",
    linkedRoomAreaId: "",
    notes: `Idea from anonymous suggestion (${suggestion.category}). Review before making public.`,
    recurrence: "one-off",
    recurrenceEndDate: "",
    visibility: "Staff-only",
    publicExpiryDate: "",
    sensitivity: "Check before including",
    archived: false
  });
  state.calendarItems.push(item);
  markSuggestionConverted(suggestion.id, "calendarItem", item.id);
}

function publishSuggestion(id, repaint = true) {
  const suggestion = state.studentSuggestions.find((item) => item.id === id);
  if (!suggestion) return;
  if (suggestion.category === "wellbeing/worries box") {
    alert("Wellbeing/worries suggestions should stay in staff review and should not be published to the display board.");
    return;
  }
  const response = suggestion.publicResponse?.trim() || prompt("Add the public 'We did' response for this suggestion:");
  if (!response) return;
  let display = state.displayItems.find((item) => item.sourceType === "studentSuggestion" && item.sourceId === id && item.type === "you said / we did");
  const body = `You said: ${suggestion.message}\nWe did: ${response}`;
  if (display) {
    display.body = body;
    display.title = "You Said / We Did";
    display.visibility = "Public / student-facing";
    display.approved = true;
    display.updatedAt = nowIso();
  } else {
    display = withStamps({
      id: uid("display"),
      title: "You Said / We Did",
      body,
      type: "you said / we did",
      sourceType: "studentSuggestion",
      sourceId: id,
      visibility: "Public / student-facing",
      publicExpiryDate: "",
      approved: true,
      archived: false
    });
    state.displayItems.push(display);
  }
  state.studentSuggestions = state.studentSuggestions.map((item) => item.id === id ? {
    ...item,
    status: "Actioned",
    publicYouSaidWeDid: true,
    publicResponse: response,
    convertedToType: "displayItem",
    convertedToId: display.id,
    updatedAt: nowIso()
  } : item);
  saveState();
  if (repaint) render();
}

function createFollowUpFromNote(id, repaint = true) {
  const note = state.handoverNotes.find((entry) => entry.id === id);
  if (!note) return;
  const task = withStamps({
    id: uid("followup"),
    task: note.note,
    targetType: note.targetType,
    pupilId: note.pupilId,
    groupName: note.groupName,
    assignedToStaffId: currentStaffId(),
    dueDate: today(),
    priority: note.priority,
    status: "Open",
    sourceType: "handover",
    sourceId: note.id,
    archived: false
  });
  state.followUpTasks.push(task);
  state.handoverNotes = state.handoverNotes.map((entry) => entry.id === id ? { ...entry, followUpNeeded: true, linkedFollowUpTaskId: task.id, updatedAt: nowIso() } : entry);
  saveState();
  if (repaint) render();
}

function createFollowUpFromBehaviour(id, repaint = true) {
  const entry = state.behaviourRewards.find((item) => item.id === id);
  if (!entry) return;
  const task = withStamps({
    id: uid("followup"),
    task: `Follow up ${entry.entryKind.toLowerCase()}: ${entry.note}`,
    targetType: "pupil",
    pupilId: entry.pupilId,
    groupName: "",
    assignedToStaffId: currentStaffId(),
    dueDate: today(),
    priority: entry.entryKind === "Concern" ? "Needs attention" : "For awareness",
    status: "Open",
    sourceType: "behaviourReward",
    sourceId: entry.id,
    archived: false
  });
  state.followUpTasks.push(task);
  state.behaviourRewards = state.behaviourRewards.map((item) => item.id === id ? { ...item, followUpNeeded: true, linkedFollowUpTaskId: task.id, updatedAt: nowIso() } : item);
  saveState();
  if (repaint) render();
}

function createFollowUpFromContact(id, repaint = true) {
  const entry = state.contactLogs.find((item) => item.id === id);
  if (!entry) return;
  const task = withStamps({
    id: uid("followup"),
    task: `Follow up contact: ${entry.summary}`,
    targetType: "pupil",
    pupilId: entry.pupilId,
    groupName: "",
    assignedToStaffId: currentStaffId(),
    dueDate: today(),
    priority: "Needs attention",
    status: "Open",
    sourceType: "contactLog",
    sourceId: entry.id,
    archived: false
  });
  state.followUpTasks.push(task);
  state.contactLogs = state.contactLogs.map((item) => item.id === id ? { ...item, followUpNeeded: true, linkedFollowUpTaskId: task.id, updatedAt: nowIso() } : item);
  saveState();
  if (repaint) render();
}

function createRewardFromAchievement(id, repaint = true) {
  const entry = state.achievements.find((item) => item.id === id);
  if (!entry) return;
  const behaviour = withStamps({
    id: uid("behaviour"),
    pupilId: entry.pupilId,
    entryKind: "Positive",
    category: "shout-out",
    note: entry.title,
    points: Number(entry.points || state.settings.pointDefaults.smallPositive || 1),
    followUpNeeded: false,
    linkedFollowUpTaskId: "",
    visibility: entry.visibility || "Staff-only",
    publicExpiryDate: entry.publicExpiryDate || "",
    sensitivity: entry.sensitivity || "Safe to include",
    archived: false
  });
  state.behaviourRewards.push(behaviour);
  state.achievements = state.achievements.map((item) => item.id === id ? { ...item, linkedBehaviourRewardEntryId: behaviour.id, updatedAt: nowIso() } : item);
  saveState();
  if (repaint) render();
}

function createHandoverFromMaintenance(id, repaint = true) {
  const item = state.maintenanceItems.find((entry) => entry.id === id);
  if (!item) return;
  const note = withStamps({
    id: uid("handover"),
    targetType: item.linkedPupilId ? "pupil" : "wholeHouse",
    pupilId: item.linkedPupilId || "",
    groupName: "",
    category: "house operations / maintenance",
    note: `${item.issue} (${roomAreaName(item.locationRoomAreaId, item.locationText)}): ${item.notes || item.status}`,
    priority: item.status === "Follow-up needed" ? "Needs attention" : "For awareness",
    followUpNeeded: item.status === "Follow-up needed",
    linkedFollowUpTaskId: "",
    loggedElsewhere: false,
    loggedElsewhereWhere: "",
    status: "Open",
    visibility: "Staff-only",
    publicExpiryDate: "",
    sensitivity: "Safe to include",
    archived: false
  });
  state.handoverNotes.push(note);
  state.maintenanceItems = state.maintenanceItems.map((entry) => entry.id === id ? { ...entry, addToHandover: true, linkedHandoverNoteId: note.id, updatedAt: nowIso() } : entry);
  if (note.followUpNeeded) createFollowUpFromNote(note.id, false);
  saveState();
  if (repaint) render();
}

function createMaintenanceFromHandover(id) {
  const note = state.handoverNotes.find((entry) => entry.id === id);
  if (!note) return;
  const item = withStamps({
    id: uid("maintenance"),
    issue: note.note.slice(0, 90),
    locationRoomAreaId: state.roomsAreas.find(isActive)?.id || "",
    locationText: targetLabel(note),
    category: "other",
    status: note.priority === "Priority" ? "Follow-up needed" : "Open",
    dateReported: today(),
    followUpDate: "",
    linkedPupilId: note.pupilId || "",
    notes: `Created from handover note: ${note.category}`,
    addToHandover: true,
    linkedHandoverNoteId: note.id,
    visibility: "Staff-only",
    publicExpiryDate: "",
    sensitivity: "Safe to include",
    archived: false
  });
  state.maintenanceItems.push(item);
  state.handoverNotes = state.handoverNotes.map((entry) => entry.id === id ? { ...entry, category: entry.category || "house operations / maintenance", updatedAt: nowIso() } : entry);
  saveState();
  setSection("maintenance");
}

function saveSettings() {
  state.settings.houseName = document.querySelector("#settingHouseName").value.trim() || "Boarding House";
  state.settings.backupReminderFrequencyDays = Number(document.querySelector("#settingBackupDays").value || 7);
  saveActiveTermSettings();
  saveState();
  render();
}

function saveActiveTermSettings() {
  const name = document.querySelector("#settingTermName")?.value.trim() || "";
  const startDate = document.querySelector("[name='settingTermStart']")?.value || "";
  const endDate = document.querySelector("[name='settingTermEnd']")?.value || "";
  if (!name && !startDate && !endDate) return;
  const existing = activeTerm();
  const term = {
    ...(existing || {}),
    id: existing?.id || uid("term"),
    name: name || existing?.name || "Current term",
    startDate: startDate || existing?.startDate || today(),
    endDate: endDate || existing?.endDate || today(),
    halfTermStart: document.querySelector("[name='settingHalfTermStart']")?.value || existing?.halfTermStart || "",
    halfTermEnd: document.querySelector("[name='settingHalfTermEnd']")?.value || existing?.halfTermEnd || "",
    exeatDates: document.querySelector("#settingHolidayReminders")?.value.trim() || existing?.exeatDates || "",
    holidayReminders: document.querySelector("#settingHolidayReminders")?.value.trim() || existing?.holidayReminders || "",
    archived: false,
    archivedAt: "",
    updatedAt: nowIso()
  };
  if (!term.createdAt) term.createdAt = nowIso();
  state.terms = state.terms.filter((item) => item.id !== term.id);
  state.terms.push(term);
  state.settings.activeTermId = term.id;
}

function savePointDefaults() {
  document.querySelectorAll("[data-point-default]").forEach((input) => {
    state.settings.pointDefaults[input.dataset.pointDefault] = Number(input.value || 0);
  });
  saveState();
  render();
}

function importPupilRows() {
  const text = document.querySelector("#csvPaste").value.trim();
  if (!text) return;
  parseRows(text).forEach((row) => {
    const [name, yearGroup, roomCorridor, tutor, boardingType, birthday, dietaryNote, medicalNote, houseRole, staffNote] = row;
    if (!name || name.toLowerCase() === "name") return;
    state.pupils.push(withStamps({
      id: uid("pupil"),
      name,
      yearGroup: ["L6", "U6"].includes(yearGroup) ? yearGroup : "L6",
      roomCorridor,
      tutor,
      boardingType: ["Full", "Flexi"].includes(boardingType) ? boardingType : "Full",
      birthday,
      dietaryNote,
      medicalNote,
      houseRole,
      staffNote,
      active: true
    }, false));
  });
  saveState();
  selectedPupilId = "";
  setSection("pupils");
}

function parseRows(text) {
  return text.split(/\r?\n/).map((line) => {
    const cells = [];
    let current = "";
    let quoted = false;
    for (let index = 0; index < line.length; index += 1) {
      const char = line[index];
      const next = line[index + 1];
      if (char === "\"" && quoted && next === "\"") {
        current += "\"";
        index += 1;
      } else if (char === "\"") {
        quoted = !quoted;
      } else if ((char === "," || char === "\t") && !quoted) {
        cells.push(current.trim());
        current = "";
      } else {
        current += char;
      }
    }
    cells.push(current.trim());
    return cells;
  });
}

function exportJson() {
  const stamp = nowIso();
  state.settings.lastBackupExportedAt = stamp;
  state.backupMeta.lastBackupExportedAt = stamp;
  saveState();
  downloadText(`${slug(state.settings.houseName || "boarding-house")}-backup-${today()}.json`, JSON.stringify(state, null, 2), "application/json");
  render();
}

function importJson(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      state = mergeState(defaultState(), migrateState(JSON.parse(reader.result)));
      state.backupMeta.lastBackupImportedAt = nowIso();
      saveState();
      selectedPupilId = "";
      render();
    } catch {
      alert("That JSON backup could not be imported.");
    }
  };
  reader.readAsText(file);
}

function downloadText(filename, text, type) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "boarding-house";
}

function loadDemoData() {
  if (!confirm("Load demo data? This replaces the current local data. Export first if you need a backup.")) return;
  state = demoState();
  saveState();
  selectedPupilId = "";
  activeSection = "home";
  location.hash = "home";
  render();
}

function clearDemoData() {
  if (!state.settings.demoDataLoaded) {
    alert("Demo data is not currently marked as loaded.");
    return;
  }
  if (!confirm("Clear demo data and return to a blank local setup?")) return;
  state = defaultState();
  saveState();
  selectedPupilId = "";
  render();
}

function resetAllData() {
  const phrase = prompt("Type RESET to clear all local data for this tool.");
  if (phrase !== "RESET") return;
  localStorage.removeItem(STORE_KEY);
  state = defaultState();
  selectedPupilId = "";
  render();
}

function demoState() {
  const base = defaultState();
  base.roomsAreas = defaultRoomAreas();
  const staffA = withStamps({ id: uid("staff"), name: "Amelia Hart", role: "Head of Boarding House", usualDutyNotes: "Weekday evening duties", contactNote: "", active: true }, false);
  const staffB = withStamps({ id: uid("staff"), name: "James Okoro", role: "Resident boarding tutor", usualDutyNotes: "Weekend cover", contactNote: "", active: true }, false);
  const pupils = [
    ["Maya Ellis", "L6", "A12 / Oak corridor", "Dr White", "Full", "2008-05-07", "Vegetarian", "", "House charity rep", "Positive mentor for younger pupils."],
    ["Samir Patel", "U6", "B04 / Elm corridor", "Ms Price", "Flexi", "2007-05-10", "", "Asthma inhaler noted", "Academic mentor", ""],
    ["Lily Morgan", "L6", "A09 / Oak corridor", "Mr Chan", "Full", "2008-09-18", "Nut awareness", "", "", "Settling well into boarding routines."]
  ].map(([name, yearGroup, roomCorridor, tutor, boardingType, birthday, dietaryNote, medicalNote, houseRole, staffNote]) => withStamps({
    id: uid("pupil"),
    name,
    yearGroup,
    roomCorridor,
    tutor,
    boardingType,
    birthday,
    dietaryNote,
    medicalNote,
    houseRole,
    staffNote,
    active: true
  }, false));
  base.settings.houseName = "Northfield House";
  base.settings.currentStaffId = staffA.id;
  base.settings.demoDataLoaded = true;
  base.staff = [staffA, staffB];
  base.pupils = pupils;
  base.handoverNotes = [
    withStamps({
      id: uid("handover"),
      targetType: "pupil",
      pupilId: pupils[1].id,
      groupName: "",
      category: "concern to keep an eye on",
      note: "Seemed quiet after prep; check in informally tomorrow.",
      priority: "Needs attention",
      followUpNeeded: true,
      loggedElsewhere: false,
      status: "Open",
      visibility: "Staff-only",
      publicExpiryDate: "",
      sensitivity: "Check before including",
      archived: false,
      createdByStaffId: staffA.id
    }),
    withStamps({
      id: uid("handover"),
      targetType: "wholeHouse",
      pupilId: "",
      groupName: "",
      category: "general house notice",
      note: "Reminder: kitchen tidy expectations after evening snack.",
      priority: "For awareness",
      followUpNeeded: false,
      loggedElsewhere: false,
      status: "Open",
      visibility: "Staff-only",
      publicExpiryDate: "",
      sensitivity: "Safe to include",
      archived: false,
      createdByStaffId: staffB.id
    })
  ];
  base.followUpTasks = [
    withStamps({
      id: uid("followup"),
      task: "Check in with Samir after breakfast.",
      targetType: "pupil",
      pupilId: pupils[1].id,
      groupName: "",
      assignedToStaffId: staffA.id,
      dueDate: today(),
      priority: "Needs attention",
      status: "Open",
      sourceType: "handover",
      sourceId: base.handoverNotes[0].id,
      archived: false,
      createdByStaffId: staffA.id
    })
  ];
  base.handoverNotes[0].linkedFollowUpTaskId = base.followUpTasks[0].id;
  base.behaviourRewards = [
    withStamps({
      id: uid("behaviour"),
      pupilId: pupils[0].id,
      entryKind: "Positive",
      category: "kindness/community contribution",
      note: "Helped a new flexi boarder settle at supper.",
      points: 2,
      followUpNeeded: false,
      linkedFollowUpTaskId: "",
      visibility: "Staff-only",
      publicExpiryDate: "",
      sensitivity: "Safe to include",
      archived: false,
      createdByStaffId: staffA.id
    }),
    withStamps({
      id: uid("behaviour"),
      pupilId: pupils[2].id,
      entryKind: "Concern",
      category: "poor room standards",
      note: "Second informal reminder about desk and floor before room check.",
      points: -2,
      followUpNeeded: false,
      linkedFollowUpTaskId: "",
      visibility: "Staff-only",
      publicExpiryDate: "",
      sensitivity: "Check before including",
      archived: false,
      createdByStaffId: staffB.id
    })
  ];
  base.achievements = [
    withStamps({
      id: uid("achievement"),
      pupilId: pupils[0].id,
      category: "service/leadership",
      title: "Led charity house meeting",
      note: "Kept the group focused and gave younger pupils clear jobs.",
      addRewardPoints: true,
      points: 2,
      linkedBehaviourRewardEntryId: "",
      includeInBulletin: true,
      includeInShoutOuts: true,
      visibility: "Public / student-facing",
      publicExpiryDate: "",
      sensitivity: "Safe to include",
      archived: false,
      createdByStaffId: staffA.id
    })
  ];
  base.displayItems = [
    withStamps({
      id: uid("display"),
      title: "House charity evening",
      body: "Thank you to everyone who helped set up and welcome guests.",
      type: "general",
      sourceType: "manual",
      sourceId: "",
      visibility: "Public / student-facing",
      publicExpiryDate: addDays(today(), 14),
      approved: true,
      archived: false,
      createdByStaffId: staffA.id
    }),
    withStamps({
      id: uid("display"),
      title: "Photo prompt",
      body: "Capture one kind moment from house life this week for the display board.",
      type: "photo prompt",
      sourceType: "manual",
      sourceId: "",
      visibility: "Staff-only",
      publicExpiryDate: "",
      approved: false,
      archived: false,
      createdByStaffId: staffB.id
    })
  ];
  base.studentSuggestions = [
    withStamps({
      id: uid("suggestion"),
      category: "food/snack suggestion",
      message: "Could we have more fruit options after prep?",
      status: "Reviewed",
      convertedToType: "",
      convertedToId: "",
      publicYouSaidWeDid: false,
      publicResponse: "We will trial a fruit bowl on two evenings next week.",
      archived: false
    }, false)
  ];
  base.calendarItems = [
    withStamps({
      id: uid("calendar"),
      title: "Evening room check",
      type: "room check",
      date: today(),
      time: "20:15",
      linkedPupilId: "",
      linkedStaffId: staffA.id,
      linkedRoomAreaId: base.roomsAreas.find((area) => area.name === "Individual rooms")?.id || "",
      notes: "Use normal informal room standards reminder.",
      recurrence: "weekly",
      recurrenceEndDate: "",
      visibility: "Staff-only",
      publicExpiryDate: "",
      sensitivity: "Safe to include",
      archived: false,
      createdByStaffId: staffA.id
    }),
    withStamps({
      id: uid("calendar"),
      title: "Birthday tea for Maya",
      type: "birthday",
      date: today(),
      time: "18:00",
      linkedPupilId: pupils[0].id,
      linkedStaffId: "",
      linkedRoomAreaId: "",
      notes: "Small house shout-out at supper.",
      recurrence: "one-off",
      recurrenceEndDate: "",
      visibility: "Public / student-facing",
      publicExpiryDate: addDays(today(), 1),
      sensitivity: "Safe to include",
      archived: false,
      createdByStaffId: staffB.id
    }),
    withStamps({
      id: uid("calendar"),
      title: "Weekend activity sign-up deadline",
      type: "deadline / important date",
      date: addDays(today(), 2),
      time: "16:00",
      linkedPupilId: "",
      linkedStaffId: staffB.id,
      linkedRoomAreaId: "",
      notes: "Check numbers before confirming transport.",
      recurrence: "one-off",
      recurrenceEndDate: "",
      visibility: "Staff-only",
      publicExpiryDate: "",
      sensitivity: "Safe to include",
      archived: false,
      createdByStaffId: staffA.id
    })
  ];
  base.dutyRota = [
    withStamps({
      id: uid("rota"),
      date: today(),
      staffId: staffA.id,
      dutyType: "weekday duty",
      notes: "Lead evening duty and follow up Samir check-in.",
      archived: false,
      createdByStaffId: staffA.id
    }),
    withStamps({
      id: uid("rota"),
      date: addDays(today(), 1),
      staffId: staffB.id,
      dutyType: "overnight",
      notes: "Overnight cover.",
      archived: false,
      createdByStaffId: staffA.id
    }),
    withStamps({
      id: uid("rota"),
      date: weekendRange()[0],
      staffId: staffB.id,
      dutyType: "weekend duty",
      notes: "Weekend activity cover.",
      archived: false,
      createdByStaffId: staffB.id
    })
  ];
  base.maintenanceItems = [
    withStamps({
      id: uid("maintenance"),
      issue: "Laundry room door sticking",
      locationRoomAreaId: base.roomsAreas.find((area) => area.name === "Laundry")?.id || "",
      locationText: "Laundry",
      category: "room/area repair",
      status: "Reported",
      dateReported: today(),
      followUpDate: "",
      linkedPupilId: "",
      notes: "Reported to estates by email.",
      addToHandover: false,
      linkedHandoverNoteId: "",
      visibility: "Staff-only",
      publicExpiryDate: "",
      sensitivity: "Safe to include",
      archived: false,
      createdByStaffId: staffB.id
    })
  ];
  base.contactLogs = [
    withStamps({
      id: uid("contact"),
      pupilId: pupils[0].id,
      contactType: "tutor contacted",
      summary: "Shared positive boarding contribution from the week.",
      followUpNeeded: false,
      linkedFollowUpTaskId: "",
      loggedElsewhere: false,
      sensitivity: "Safe to include",
      archived: false,
      createdByStaffId: staffA.id
    })
  ];
  return base;
}

activeStaffSelect.addEventListener("change", (event) => {
  state.settings.currentStaffId = event.target.value;
  saveState();
  render();
});

themeToggle.addEventListener("click", () => {
  state.settings.darkMode = !state.settings.darkMode;
  saveState();
  render();
});

quickAddButton.addEventListener("click", openQuickAdd);
window.addEventListener("afterprint", clearPrintMode);

window.addEventListener("hashchange", () => {
  const section = location.hash.replace("#", "");
  if (section && section !== activeSection) {
    activeSection = section;
    selectedPupilId = section === "pupils" ? selectedPupilId : "";
    render();
  }
});

render();
