import { supabase, supabaseConfigured } from '../supabase.js';

const STORAGE_KEYS = {
  saved: 'studlyf_saved_items_v2',
  applications: 'studlyf_applications_v1',
  pipeline: 'studlyf_investor_pipeline_v1',
  wizard: 'studlyf_startup_wizard_v1',
  canvas: 'studlyf_business_canvas_v1',
  swot: 'studlyf_swot_v1',
  notifications: 'studlyf_notifications_v1',
  audit: 'studlyf_audit_logs_v1',
  followed: 'studlyf_followed_entities_v1',
  compareStartups: 'studlyf_compare_startups_v1',
  compareInvestors: 'studlyf_compare_investors_v1',
  readingProgress: 'studlyf_reading_progress_v1',
  messages: 'studlyf_messages_v1',
};

function readLocal(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeLocal(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent('studlyf:store-updated', { detail: { key } }));
  } catch {
    // ignore quota errors
  }
}

export function getSavedItems(itemType) {
  const all = readLocal(STORAGE_KEYS.saved, {
    startup: ['zerodha', 'razorpay', 'agnikul-cosmos'],
    investor: [],
    funding: [],
    opportunity: [],
    resource: [],
  });
  return itemType ? (all[itemType] || []) : all;
}

export async function toggleSavedItem(itemType, itemId, userId = null) {
  const all = getSavedItems();
  const list = all[itemType] || [];
  const exists = list.includes(itemId);
  const nextList = exists ? list.filter((x) => x !== itemId) : [itemId, ...list];
  const nextAll = { ...all, [itemType]: nextList };
  writeLocal(STORAGE_KEYS.saved, nextAll);

  if (supabaseConfigured && supabase && userId) {
    if (exists) {
      await supabase.from('saved_items').delete().eq('user_id', userId).eq('item_type', itemType).eq('item_id', itemId);
    } else {
      await supabase.from('saved_items').upsert({ user_id: userId, item_type: itemType, item_id: itemId });
    }
  }
  return !exists;
}

export function isItemSaved(itemType, itemId) {
  return getSavedItems(itemType).includes(itemId);
}

export function getFollowedEntities() {
  return readLocal(STORAGE_KEYS.followed, []);
}

export function toggleFollowEntity(entityKey) {
  const list = getFollowedEntities();
  const exists = list.includes(entityKey);
  const next = exists ? list.filter((x) => x !== entityKey) : [entityKey, ...list];
  writeLocal(STORAGE_KEYS.followed, next);
  return !exists;
}

export function getCompareList(type = 'startup') {
  const key = type === 'investor' ? STORAGE_KEYS.compareInvestors : STORAGE_KEYS.compareStartups;
  return readLocal(key, []);
}

export function toggleCompareItem(type, id) {
  const key = type === 'investor' ? STORAGE_KEYS.compareInvestors : STORAGE_KEYS.compareStartups;
  const list = readLocal(key, []);
  if (list.includes(id)) {
    const next = list.filter((x) => x !== id);
    writeLocal(key, next);
    return next;
  }
  const next = list.length >= 3 ? [...list.slice(1), id] : [...list, id];
  writeLocal(key, next);
  return next;
}

export function clearCompareList(type = 'startup') {
  const key = type === 'investor' ? STORAGE_KEYS.compareInvestors : STORAGE_KEYS.compareStartups;
  writeLocal(key, []);
}

export function getApplications() {
  return readLocal(STORAGE_KEYS.applications, []);
}

export async function submitApplication({
  type,
  targetId,
  targetName,
  pitchNote = '',
  metadata = {},
  userId = null,
}) {
  const entry = {
    id: `app-${Date.now()}`,
    application_type: type,
    target_id: targetId,
    target_name: targetName,
    status: 'submitted',
    pitch_note: pitchNote,
    metadata,
    created_at: new Date().toISOString(),
  };
  const prev = getApplications();
  const next = [entry, ...prev];
  writeLocal(STORAGE_KEYS.applications, next);

  pushNotification({
    title: `Application recorded: ${targetName}`,
    body: `Your ${type.replace('_', ' ')} submission is tracked in your workspace.`,
    link: '/dashboard',
  });

  recordAuditLog({
    action: `submitted_${type}`,
    targetType: type,
    targetId,
    details: { targetName },
    userId,
  });

  if (supabaseConfigured && supabase && userId) {
    await supabase.from('ecosystem_applications').insert({
      applicant_id: userId,
      application_type: type,
      target_id: targetId,
      target_name: targetName,
      status: 'submitted',
      pitch_note: pitchNote,
      metadata,
    });
  }
  return entry;
}

export function updateApplicationStatus(appId, status) {
  const prev = getApplications();
  const next = prev.map((a) => (a.id === appId ? { ...a, status } : a));
  writeLocal(STORAGE_KEYS.applications, next);
  return next;
}

export function getInvestorPipeline() {
  return readLocal(STORAGE_KEYS.pipeline, [
    {
      startup_id: 'agnikul-cosmos',
      startup_name: 'Agnikul Cosmos',
      stage: 'reviewing',
      thesis_fit: 'DeepTech & SpaceTech — 3D-printed orbital launch vehicle',
      private_notes: 'Reviewing public launch milestones and IITM incubation background.',
      updated_at: new Date().toISOString(),
    },
  ]);
}

export async function upsertPipelineDeal({ startupId, startupName, stage = 'scouting', thesisFit = '', privateNotes = '', userId = null }) {
  const prev = getInvestorPipeline();
  const existing = prev.find((d) => d.startup_id === startupId);
  const item = {
    startup_id: startupId,
    startup_name: startupName,
    stage,
    thesis_fit: thesisFit || existing?.thesis_fit || '',
    private_notes: privateNotes !== undefined ? privateNotes : (existing?.private_notes || ''),
    updated_at: new Date().toISOString(),
  };
  const next = existing
    ? prev.map((d) => (d.startup_id === startupId ? item : d))
    : [item, ...prev];
  writeLocal(STORAGE_KEYS.pipeline, next);

  if (supabaseConfigured && supabase && userId) {
    await supabase.from('investor_pipeline').upsert({
      investor_id: userId,
      startup_id: startupId,
      startup_name: startupName,
      stage,
      thesis_fit: item.thesis_fit,
      private_notes: item.private_notes,
    });
  }
  return next;
}

export function getStartupWizard() {
  return readLocal(STORAGE_KEYS.wizard, {
    startupName: '',
    problem: '',
    solution: '',
    customers: '',
    industry: 'SaaS',
    country: 'India',
    stage: 'Idea / Validation',
    generatingRevenue: 'Pre-revenue',
    fundingPath: 'Bootstrapped',
    hasCoFounders: 'Solo founder (looking for co-founder)',
    goals: '',
    updatedAt: null,
  });
}

export async function saveStartupWizard(data, userId = null) {
  const payload = { ...data, updatedAt: new Date().toISOString() };
  writeLocal(STORAGE_KEYS.wizard, payload);
  if (supabaseConfigured && supabase && userId) {
    await supabase.from('business_plans').upsert({
      owner_id: userId,
      startup_name: payload.startupName || '',
      plan_type: 'wizard',
      payload,
    });
  }
  return payload;
}

export function getBusinessCanvas() {
  return readLocal(STORAGE_KEYS.canvas, {
    keyPartners: '',
    keyActivities: '',
    valuePropositions: '',
    customerRelationships: '',
    customerSegments: '',
    keyResources: '',
    channels: '',
    costStructure: '',
    revenueStreams: '',
    updatedAt: null,
  });
}

export async function saveBusinessCanvas(data, userId = null) {
  const payload = { ...data, updatedAt: new Date().toISOString() };
  writeLocal(STORAGE_KEYS.canvas, payload);
  if (supabaseConfigured && supabase && userId) {
    await supabase.from('business_plans').upsert({
      owner_id: userId,
      startup_name: getStartupWizard().startupName || '',
      plan_type: 'canvas',
      payload,
    });
  }
  return payload;
}

export function getSwotAnalysis() {
  return readLocal(STORAGE_KEYS.swot, {
    strengths: '',
    weaknesses: '',
    opportunities: '',
    threats: '',
    updatedAt: null,
  });
}

export function saveSwotAnalysis(data) {
  const payload = { ...data, updatedAt: new Date().toISOString() };
  writeLocal(STORAGE_KEYS.swot, payload);
  return payload;
}

export function getNotifications() {
  return readLocal(STORAGE_KEYS.notifications, [
    {
      id: 'notif-welcome',
      title: 'Welcome to STUDY LIFE',
      body: 'Complete your startup or investor profile to unlock tailored ecosystem tools.',
      link: '/dashboard',
      is_read: false,
      created_at: new Date().toISOString(),
    },
  ]);
}

export function pushNotification({ title, body, link = '/dashboard' }) {
  const prev = getNotifications();
  const next = [
    {
      id: `notif-${Date.now()}`,
      title,
      body,
      link,
      is_read: false,
      created_at: new Date().toISOString(),
    },
    ...prev.slice(0, 24),
  ];
  writeLocal(STORAGE_KEYS.notifications, next);
  return next;
}

export function markAllNotificationsRead() {
  const prev = getNotifications();
  const next = prev.map((n) => ({ ...n, is_read: true }));
  writeLocal(STORAGE_KEYS.notifications, next);
  return next;
}

export function getAuditLogs() {
  return readLocal(STORAGE_KEYS.audit, [
    {
      id: 'audit-init',
      action: 'platform_initialized',
      targetType: 'system',
      targetId: 'study-life',
      details: { note: 'Workspace audit trail active' },
      created_at: new Date().toISOString(),
    },
  ]);
}

export async function recordAuditLog({ action, targetType, targetId = '', details = {}, userId = null }) {
  const entry = {
    id: `audit-${Date.now()}`,
    action,
    targetType,
    targetId,
    details,
    created_at: new Date().toISOString(),
  };
  const prev = getAuditLogs();
  writeLocal(STORAGE_KEYS.audit, [entry, ...prev.slice(0, 49)]);
  if (supabaseConfigured && supabase && userId) {
    await supabase.from('audit_logs').insert({
      actor_id: userId,
      action,
      target_type: targetType,
      target_id: targetId,
      details,
    });
  }
  return entry;
}

export function getReadingProgress() {
  return readLocal(STORAGE_KEYS.readingProgress, []);
}

export function toggleReadingCompleted(resourceId) {
  const prev = getReadingProgress();
  const exists = prev.includes(resourceId);
  const next = exists ? prev.filter((x) => x !== resourceId) : [...prev, resourceId];
  writeLocal(STORAGE_KEYS.readingProgress, next);
  return next;
}

export function getMessages() {
  return readLocal(STORAGE_KEYS.messages, [
    {
      id: 'msg-1',
      recipient: 'Study Life Ecosystem Team',
      subject: 'Welcome to direct ecosystem messaging',
      body: 'Use introduction requests on investor profiles or connection requests on co-founder profiles to start conversations.',
      created_at: new Date().toISOString(),
      direction: 'incoming',
    },
  ]);
}

export function sendEcosystemMessage({ recipient, subject, body }) {
  const prev = getMessages();
  const entry = {
    id: `msg-${Date.now()}`,
    recipient,
    subject,
    body,
    created_at: new Date().toISOString(),
    direction: 'outgoing',
  };
  const next = [entry, ...prev];
  writeLocal(STORAGE_KEYS.messages, next);
  return next;
}
