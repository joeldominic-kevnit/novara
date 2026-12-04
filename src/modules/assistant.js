/**
 * Novara guided assistant — a chat-style helper that runs fully in the
 * browser (no AI service, no API keys, no running cost).
 *
 * Content lives in src/data/assistant.js. Visitors pick quick replies or type
 * a question (matched to the closest topic by keywords). The property search
 * ends in a pre-filled WhatsApp message or the pre-filled enquiry form.
 * The conversation is kept in sessionStorage while the visitor moves between
 * pages, and cleared when the tab closes.
 */
import * as EN from '../data/assistant.js';
import * as AR from '../data/assistant.ar.js';
import { LANG, base } from '../lib/i18n.js';

// Each language has its own content, matching rules and UI phrases.
const D = LANG === 'ar' ? AR : EN;
const { NODES, LEAD_STEPS, UI, MATCH } = D;
const { WHATSAPP_NUMBER } = EN;

const STORE = `novara-assistant-v1-${LANG}`;
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let panel, log, optionsEl, form, input, toggle;
let state = load() || fresh();
let busy = false;

/* ------------------------------------------------------------- state -- */
function fresh() {
  // lead: answers as English values (for the form); leadLabels: as shown.
  return { log: [], options: [], lead: null, leadLabels: null, step: -1 };
}
function load() {
  try { return JSON.parse(sessionStorage.getItem(STORE)); } catch { return null; }
}
function save() {
  try { sessionStorage.setItem(STORE, JSON.stringify(state)); } catch { /* private mode */ }
}

/* ----------------------------------------------------------- helpers -- */
export function whatsappUrl(text) {
  return `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
}

/** WhatsApp message to the team, in the visitor's language. */
function leadMessage(labels) {
  const F = UI.fields;
  return [
    UI.waLeadIntro,
    labels.location && `${F.location}: ${labels.location}`,
    labels.purpose && `${F.purpose}: ${labels.purpose}`,
    labels.requirement && `${F.requirement}: ${labels.requirement}`,
    labels.budget && `${F.budget}: ${labels.budget}`,
  ].filter(Boolean).join('\n');
}

/** Contact form link, pre-filled with the English option values. */
function enquiryUrl(lead) {
  const p = new URLSearchParams();
  if (lead.location && lead.location !== 'Not sure yet') p.set('location', lead.location);
  for (const k of ['purpose', 'requirement', 'budget']) if (lead[k]) p.set(k, lead[k]);
  return `${base}/contact/?${p.toString()}#enquiry`;
}

/**
 * Normalise text for matching. Keeps letters in any script; for Arabic it
 * also removes diacritics and unifies alef / ta marbuta / alef maqsura forms.
 */
export const norm = (s) =>
  ` ${s
    .toLowerCase()
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[’']/g, '')
    .replace(/[^\p{L}\p{N}&\s-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()} `;

const ARABIC = /[؀-ۿ]/;

/**
 * Does normalised text t contain keyword k? Latin keywords match whole words;
 * Arabic keywords match inside words, since Arabic attaches prefixes
 * (e.g. "بدبي" = "in Dubai").
 */
function contains(t, k) {
  const key = norm(k).trim();
  if (!key) return false;
  if (ARABIC.test(key) || key.includes(' ')) return t.includes(key);
  return t.includes(` ${key} `);
}

/** Route a typed question to a topic id. */
export function match(text) {
  const t = norm(text);
  const has = (list) => list.some((k) => contains(t, k));
  const market = Object.keys(MATCH.markets).find((m) => has(MATCH.markets[m]));

  // Market + intent combinations first ("how do foreigners buy in Dubai?").
  if (market && has(MATCH.buy)) return { dubai: 'buy-dubai', bangalore: 'buy-bangalore', sa: 'buy-sa' }[market];
  if (market && has(MATCH.types)) return { dubai: 'types-dubai', bangalore: 'types-bangalore', sa: 'southafrica' }[market];

  let best = null;
  let bestScore = 0;
  for (const [id, node] of Object.entries(NODES)) {
    let score = 0;
    for (const k of node.keywords || []) {
      if (contains(t, k)) score += norm(k).trim().includes(' ') ? 3 : 1;
    }
    score *= node.weight || 1;
    if (score > bestScore) { best = id; bestScore = score; }
  }
  return best || 'fallback';
}

/** A lead choice is either "Value" or ["Label shown", "English value"]. */
const choiceLabel = (c) => (Array.isArray(c) ? c[0] : c);
const choiceValue = (c) => (Array.isArray(c) ? c[1] : c);

/* ---------------------------------------------------------- dialogue -- */
function botSay(entry) {
  state.log.push({ from: 'bot', ...entry });
}

function userSay(text) {
  state.log.push({ from: 'user', say: [text] });
}

function goNode(id) {
  const node = NODES[id] || NODES.fallback;
  state.lead = null;
  state.leadLabels = null;
  state.step = -1;
  botSay({ say: node.say, links: node.links });
  state.options = node.options || [];
}

/** Start the guided search, optionally with the market already chosen (English value). */
function startLead(market) {
  state.lead = {};
  state.leadLabels = {};
  state.step = 0;
  if (market) {
    const choice = LEAD_STEPS[0].choices.find((c) => choiceValue(c) === market);
    state.lead.location = market;
    state.leadLabels.location = choice ? choiceLabel(choice) : market;
    state.step = 1;
  }
  askStep();
}

function askStep() {
  const step = LEAD_STEPS[state.step];
  botSay({ say: [step.ask] });
  state.options = step.choices.map((c) => [choiceLabel(c), `answer:${choiceValue(c)}`]);
}

function answerStep(value) {
  const step = LEAD_STEPS[state.step];
  const choice = step.choices.find((c) => choiceValue(c) === value);
  state.lead[step.key] = value;
  state.leadLabels[step.key] = choice ? choiceLabel(choice) : value;
  state.step += 1;
  if (state.step < LEAD_STEPS.length) return askStep();

  const { lead, leadLabels: labels } = state;
  const F = UI.fields;
  const summary = ['location', 'purpose', 'requirement', 'budget']
    .filter((k) => labels[k])
    .map((k) => `${F[k]}: ${labels[k]}`)
    .join('\n');
  botSay({
    say: [UI.briefTitle, summary, UI.briefNext],
    links: [
      { label: UI.sendWhatsApp, href: whatsappUrl(leadMessage(labels)), newTab: true, whatsapp: true },
      { label: UI.completeForm, href: enquiryUrl(lead) },
    ],
  });
  state.lead = null;
  state.leadLabels = null;
  state.step = -1;
  state.options = UI.afterBrief;
}

/** Handle a quick reply (label shown as the visitor's message). */
function choose(label, id) {
  if (busy) return;
  userSay(label);
  if (id.startsWith('answer:')) answerStep(id.slice(7));
  else if (id === 'lead') startLead();
  else if (id.startsWith('lead:')) startLead(id.slice(5));
  else goNode(id);
  respond();
}

function ask(text) {
  if (busy || !text.trim()) return;
  userSay(text.trim());
  // While searching, a typed reply that matches a choice counts as the answer.
  if (state.step >= 0) {
    const step = LEAD_STEPS[state.step];
    const typed = norm(text).trim();
    const pick = step.choices.find((c) => norm(choiceLabel(c)).trim() === typed || norm(choiceValue(c)).trim() === typed);
    if (pick) { answerStep(choiceValue(pick)); return respond(); }
  }
  const id = match(text);
  goNode(id);
  respond();
}

/* ------------------------------------------------------------ render -- */
function bubble(entry) {
  const el = document.createElement('div');
  el.className = `assistant-msg assistant-msg--${entry.from}`;
  for (const para of entry.say || []) {
    const p = document.createElement('p');
    p.textContent = para;
    el.append(p);
  }
  if (entry.links?.length) {
    const row = document.createElement('div');
    row.className = 'assistant-msg__links';
    for (const l of entry.links) {
      const a = document.createElement('a');
      a.href = l.href;
      a.textContent = l.label;
      a.className = l.whatsapp ? 'assistant-link assistant-link--wa' : 'assistant-link';
      if (l.newTab) { a.target = '_blank'; a.rel = 'noopener'; }
      row.append(a);
    }
    el.append(row);
  }
  return el;
}

function renderOptions() {
  optionsEl.replaceChildren();
  for (const [label, id] of state.options) {
    let el;
    if (id === 'whatsapp') {
      // A real link (not a script-opened window) so it is never popup-blocked.
      el = document.createElement('a');
      el.href = whatsappUrl(UI.waGeneral);
      el.target = '_blank';
      el.rel = 'noopener';
      el.className = 'assistant-chip assistant-chip--wa';
      el.addEventListener('click', () => {
        userSay(label);
        botSay({ say: [UI.waOpening] });
        state.options = UI.afterWhatsApp;
        save();
        renderAll();
      });
    } else {
      el = document.createElement('button');
      el.type = 'button';
      el.className = 'assistant-chip';
      el.addEventListener('click', () => choose(label, id));
    }
    el.textContent = label;
    optionsEl.append(el);
  }
}

function renderAll() {
  log.replaceChildren(...state.log.map(bubble));
  renderOptions();
  scrollDown();
}

function scrollDown() {
  log.scrollTop = log.scrollHeight;
}

/** Show the latest bot reply after a short "typing" beat. */
function respond() {
  save();
  const last = state.log[state.log.length - 1];
  const earlier = state.log.slice(0, -1);
  log.replaceChildren(...earlier.map(bubble));
  optionsEl.replaceChildren();
  scrollDown();
  if (reduceMotion()) return renderAll();

  busy = true;
  const typing = document.createElement('div');
  typing.className = 'assistant-msg assistant-msg--bot assistant-typing';
  typing.setAttribute('aria-label', UI.typing);
  typing.innerHTML = '<span></span><span></span><span></span>';
  log.append(typing);
  scrollDown();
  setTimeout(() => {
    busy = false;
    typing.remove();
    log.append(bubble(last));
    renderOptions();
    scrollDown();
  }, 520);
}

/* ------------------------------------------------------- open / close -- */
function open() {
  panel.hidden = false;
  requestAnimationFrame(() => panel.classList.add('is-open'));
  toggle.setAttribute('aria-expanded', 'true');
  document.documentElement.classList.add('assistant-open');
  if (!state.log.length) {
    goNode('start');
    save();
  }
  renderAll();
  // Move focus into the panel without popping the phone keyboard.
  (optionsEl.querySelector('button, a') || panel.querySelector('[data-assistant-close]')).focus({ preventScroll: true });
}

function close() {
  panel.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  document.documentElement.classList.remove('assistant-open');
  const hide = () => { if (!panel.classList.contains('is-open')) panel.hidden = true; };
  reduceMotion() ? hide() : setTimeout(hide, 260);
  toggle.focus({ preventScroll: true });
}

function restart() {
  state = fresh();
  goNode('start');
  save();
  renderAll();
}

let ready = false;
export function initAssistant() {
  if (ready) return;
  ready = true;
  panel = document.querySelector('[data-assistant]');
  toggle = document.querySelector('[data-assistant-toggle]');
  if (!panel || !toggle) return;
  log = panel.querySelector('[data-assistant-log]');
  optionsEl = panel.querySelector('[data-assistant-options]');
  form = panel.querySelector('[data-assistant-form]');
  input = form.querySelector('input');

  toggle.addEventListener('click', () => (panel.hidden ? open() : close()));
  panel.querySelector('[data-assistant-close]').addEventListener('click', close);
  panel.querySelector('[data-assistant-restart]').addEventListener('click', restart);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    ask(input.value);
    input.value = '';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) close();
  });
}

/** Called by main.js on the first click of the launcher. */
export function openAssistant() {
  initAssistant();
  open();
}
