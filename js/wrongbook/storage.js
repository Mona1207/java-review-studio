// Wrongbook Storage Engine — Syncs cleanly with java-review-studio backup/restore

import { QUESTIONS } from './data-questions.js';

const STORAGE_KEY = 'sxu_java_duo_v3';

function makeEmptyBank() {
  const map = {};
  for (const q of QUESTIONS) {
    map[q.id] = { status: 'todo', attempts: 0, wrongCount: 0 };
  }
  return map;
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function createInitial() {
  return {
    records: {
      original: makeEmptyBank(),
      variant: makeEmptyBank(),
    },
    starred: [],
    completedLessons: [],
    xp: 0,
    todayXp: 0,
    dailyGoal: 120,
    streakDays: 1,
    lastStudyDate: todayKey(),
    hearts: 5,
    maxHearts: 5,
    unlimitedHearts: false,
    examHistory: [],
  };
}

function normalizeStore(parsed) {
  const fresh = createInitial();
  if (!parsed || typeof parsed !== 'object') return fresh;
  const merged = {
    ...fresh,
    ...parsed,
    records: {
      original: { ...fresh.records.original, ...(parsed.records?.original || {}) },
      variant: { ...fresh.records.variant, ...(parsed.records?.variant || {}) },
    },
    starred: Array.isArray(parsed.starred) ? parsed.starred : [],
    completedLessons: Array.isArray(parsed.completedLessons) ? parsed.completedLessons : [],
    examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
  };
  const today = todayKey();
  if (merged.lastStudyDate && merged.lastStudyDate !== today) {
    const diff = Math.floor((new Date(today) - new Date(merged.lastStudyDate)) / 86400000);
    if (diff === 1 && merged.todayXp > 0) merged.streakDays += 1;
    else if (diff > 1) merged.streakDays = 1;
    merged.todayXp = 0;
    merged.lastStudyDate = today;
    merged.hearts = merged.maxHearts;
  }
  return merged;
}

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitial();
    return normalizeStore(JSON.parse(raw));
  } catch {
    return createInitial();
  }
}

let store = load();
const listeners = new Set();
const activityListeners = new Set();

function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
  for (const fn of listeners) fn(store);
}

function emitActivity(xpDelta = 0) {
  for (const fn of activityListeners) fn(xpDelta);
}

export function subscribeWb(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function onWbActivity(fn) {
  activityListeners.add(fn);
  return () => activityListeners.delete(fn);
}

export function getWbStore() {
  return store;
}

export function getWbSnapshot() {
  return JSON.parse(JSON.stringify(store));
}

export function restoreWbSnapshot(raw) {
  if (!raw || typeof raw !== 'object') return;
  store = normalizeStore(raw);
  save();
}

export function getWbRecord(bank, qId) {
  return store.records[bank]?.[qId] || { status: 'todo', attempts: 0, wrongCount: 0 };
}

export function recordWbResult(bank, qId, isCorrect, xpDelta = 0) {
  const rec = store.records[bank]?.[qId];
  if (rec) {
    rec.attempts += 1;
    if (isCorrect) {
      rec.status = 'correct';
    } else {
      rec.status = 'wrong';
      rec.wrongCount += 1;
    }
  }
  if (xpDelta > 0) {
    store.xp += xpDelta;
    store.todayXp += xpDelta;
    store.lastStudyDate = todayKey();
  }
  if (!isCorrect && !store.unlimitedHearts && store.hearts > 0) {
    store.hearts -= 1;
  }
  save();
  emitActivity(xpDelta);
}

export function completeWbLesson(lessonId, bonusXp = 20) {
  if (lessonId && !store.completedLessons.includes(lessonId)) {
    store.completedLessons.push(lessonId);
  }
  store.xp += bonusXp;
  store.todayXp += bonusXp;
  store.lastStudyDate = todayKey();
  save();
  emitActivity(bonusXp);
}

export function refillWbHearts() {
  store.hearts = store.maxHearts;
  save();
}

export function toggleWbUnlimitedHearts() {
  store.unlimitedHearts = !store.unlimitedHearts;
  if (store.unlimitedHearts) store.hearts = store.maxHearts;
  save();
  return store.unlimitedHearts;
}

export function toggleWbStar(qId) {
  const idx = store.starred.indexOf(qId);
  if (idx >= 0) store.starred.splice(idx, 1);
  else store.starred.push(qId);
  save();
  return idx < 0;
}

export function isWbStarred(qId) {
  return store.starred.includes(qId);
}

export function saveWbExamRecord(entry) {
  store.examHistory.unshift(entry);
  if (store.examHistory.length > 20) store.examHistory.length = 20;
  const bank = entry.bank === 'variant' ? 'variant' : 'original';
  for (const id of entry.wrongIds || []) {
    const rec = store.records[bank][id];
    if (rec) {
      rec.attempts += 1;
      rec.wrongCount += 1;
      rec.status = 'wrong';
    }
  }
  for (const id of entry.correctIds || []) {
    const rec = store.records[bank][id];
    if (rec && rec.status === 'todo') {
      rec.attempts += 1;
      rec.status = 'correct';
    }
  }
  store.xp += entry.xpEarned || 0;
  store.todayXp += entry.xpEarned || 0;
  store.lastStudyDate = todayKey();
  save();
  emitActivity(entry.xpEarned || 0);
}

export function getWbBankStats(bank = 'original') {
  let correct = 0;
  let wrong = 0;
  let todo = 0;
  let totalAttempts = 0;
  let totalWrong = 0;
  for (const q of QUESTIONS) {
    const rec = getWbRecord(bank, q.id);
    if (rec.status === 'correct') correct += 1;
    else if (rec.status === 'wrong') wrong += 1;
    else todo += 1;
    totalAttempts += rec.attempts || 0;
    totalWrong += rec.wrongCount || 0;
  }
  const done = correct + wrong;
  const accuracy =
    totalAttempts > 0 ? Math.max(0, Math.round(((totalAttempts - totalWrong) / totalAttempts) * 100)) : null;
  return { total: QUESTIONS.length, correct, wrong, todo, done, accuracy };
}

export function getWbMistakeIds() {
  return QUESTIONS.filter(
    (q) => getWbRecord('original', q.id).status === 'wrong' || getWbRecord('variant', q.id).status === 'wrong'
  ).map((q) => q.id);
}

export function getWbMistakeOrStarCount() {
  return new Set([...store.starred, ...getWbMistakeIds()]).size;
}

export function resetWbAll() {
  store = createInitial();
  save();
}
