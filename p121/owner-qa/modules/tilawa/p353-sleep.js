/* Sleep preference for the active B345 follow session, not the superseded V180 player. */
(function (w, d) {
 'use strict';
 if (w.__BASAIR_P353_SLEEP__) return;
 const E = id => d.getElementById(id);
 const ids = new Set(['v180SleepTimer', 'v180SleepTimerSettings']);
 const known = new Set(['off', '10', '20', '30', '60', 'page']);
 const ctl = () => w.__BASAIR_B345_SEQUENCE__;
 const audio = () => E('tilawaAudio');
 let session = null, timer = 0, lease = null, notice = 0, last = null;
 function option() {
  let v;
  try { v = localStorage.getItem('v180Sleep'); } catch (_) {}
  v = v || E('v180SleepTimer')?.value || E('v180SleepTimerSettings')?.value;
  return known.has(v) ? v : 'off';
 }
 function sessionIs(x) {
  const c = ctl();
  return session === x && c?.state === x.s && x.s.running === true &&
    x.s.starts === x.start && option() === x.option;
 }
 function releaseSilent() {
  if (!lease) return;
  const l = lease;
  lease = null;
  if (Object.getOwnPropertyDescriptor(l.s, 'progress')?.set === l.set) {
   Object.defineProperty(l.s, 'progress', { ...l.desc, value: l.value });
  }
 }
 function clear() {
  if (timer) w.clearTimeout(timer);
  timer = 0; releaseSilent(); session = null;
 }
 function show(msg) {
  if (typeof w.toast === 'function') {
   try { w.toast(msg); return; } catch (_) {}
  }
  const t = E('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  if (notice) w.clearTimeout(notice);
  notice = w.setTimeout(() => {
   if (t.textContent === msg) t.classList.remove('show');
  }, 1800);
 }
 function anchorSilentPrint(s, page) {
  if (s.mode !== 'silent' || s.scaleMode !== 'normal' || s.userScrolling) return;
  const r = E('mushafReader');
  if (!r?.hasAttribute('data-p228-skin')) return;
  const card = E('b345NormalStack')?.querySelector('.r33PrintShell[data-b345-ready="1"][data-r33-print-page="'+page+'"]');
  if (!card) return;
  const v = r.getBoundingClientRect(), b = card.getBoundingClientRect();
  const dock = E('mushafDock')?.getBoundingClientRect();
  const edge = dock?.top > v.top + 100 ? Math.min(v.bottom, dock.top) : v.bottom;
  const shown = Math.max(0, Math.min(b.bottom, edge) - Math.max(b.top, v.top));
  if (shown >= Math.min(b.height, edge - v.top) * .58 || b.bottom > edge || b.height < 1) return;
  // The print stop picker normally freezes the most visible card. When the page
  // timer expires at the tail, align its bottom instead of freezing a prefetched neighbor.
  let desc;
  for(let p=Object.getPrototypeOf(r);p&&!desc;p=Object.getPrototypeOf(p))desc=Object.getOwnPropertyDescriptor(p,'scrollTop');
  if (desc?.get && desc.set) desc.set.call(r, Math.max(0, desc.get.call(r) + b.bottom - edge));
 }
 function finish(x, reason, boundary) {
  if (!sessionIs(x)) return false;
  const page = Number(x.s.page);
  clear();
  if (reason === 'page') anchorSilentPrint(x.s, page);
  ctl().stop();
  last = { reason, page, mode: x.option, ...(boundary ? { boundary } : {}) };
  show(reason === 'page' ? 'توقفت التلاوة عند نهاية الصفحة' : 'انتهى مؤقت التلاوة');
  return true;
 }
 function observeProgress(x) {
  const s = x.s;
  if (!['silent', 'audio'].includes(s.mode)) { releaseSilent(); return; }
  if (lease?.s === s) return;
  const desc = Object.getOwnPropertyDescriptor(s, 'progress');
  if (!desc?.configurable || !desc.writable) return;
  const l = { s, desc, value: desc.value, pending: false };
  l.set = v => {
   l.value = v;
   if (!sessionIs(x) || s.paused || s.surfaceBusy) return;
   if (s.mode === 'audio' && !s.exactAyahAudio && !s.specialReciter && !s.audioEnding) {
    const a = audio();
    // The native heartbeat handles missing ended events itself. Its own
    // progress write occurs before that fallback, so preserve the same page
    // only after the real media element independently says it has ended.
    if (a?.ended && !a.seeking && s.audioPage === s.page &&
        Number.isFinite(a.duration) && a.duration > 0 && a.currentTime >= a.duration - .025) {
     finish(x, 'page', { current: Number(a.currentTime), end: Number(a.duration) });
    }
    return;
   }
   if (s.mode !== 'silent' || !(v >= 1) ||
       !(s.pageStartAt > 0 && s.selectedDurationMs > 0 &&
        performance.now() - s.pageStartAt >= s.selectedDurationMs - 1)) return;
   // The native silent heartbeat reads progress immediately after this write.
   // Stop on this page before it starts an asynchronous advance.
   l.value = .999999;
   if (l.pending) return;
   l.pending = true;
   const page = s.page, start = s.pageStartAt;
   queueMicrotask(() => {
    l.pending = false;
    if (s.page === page && s.pageStartAt === start && !s.paused && !s.surfaceBusy && s.mode === 'silent') finish(x, 'page');
   });
  };
  Object.defineProperty(s, 'progress', { configurable: true, enumerable: desc.enumerable, get: () => l.value, set: l.set });
  lease = l;
 }
 function sync() {
  const s = ctl()?.state;
  if (!s?.running) { if (session) clear(); return null; }
  const value = option();
  if (value === 'off') { if (session) clear(); return null; }
  if (!session || session.s !== s || session.start !== s.starts || session.option !== value) {
   clear();
   const x = session = { s, start: s.starts, option: value };
   if (value !== 'page') {
    timer = w.setTimeout(() => finish(x, 'minutes'), Number(value) * 60000);
   }
  }
  if (value === 'page') observeProgress(session);
  return session;
 }
 function finalExact(s) {
  if (!s.exactAyahAudio) return true; // Ordinary complete recording, including teacher page playlist.
  if (s.exactAyahPage !== s.page || ctl()?._test?.b107RepeatSetting?.()?.mode === 'ayah') return false;
  const g = Number((w.LOCAL_QURAN || w.Q)?.[s.exactAyahSurah - 1]?.ayahs?.[s.exactAyah - 1]?.g);
  const span = w.BASAIR_PAGE_RANGES?.[s.page - 1];
  return !!span && Number.isInteger(g) && g === Number(span[1]);
 }
 function onBoundary(e) {
  const a = audio();
  if (!a || e.target !== a) return;
  const x = sync(), s = x?.s;
  if (!s || x.option !== 'page' || s.mode !== 'audio' || s.paused || s.audioEnding || a.seeking ||
      Number(s.audioPage) !== Number(s.page)) return;
  let time = Number(a.duration);
  if (s.specialReciter === 'arkani') {
   const p = s.specialPlan, i = s.specialSegmentIndex, end = Number(p?.segments?.[i]?.end);
   // Use the same verified final segment and clock cutoff as the native audio owner.
   if (Number(p?.page) !== Number(s.page) || i !== p.segments.length - 1 ||
       !Number.isFinite(end) || a.currentTime < end - .055 || s.specialTransition) return;
   time = end;
  } else if (!a.ended || !finalExact(s)) return;
  e.stopImmediatePropagation(); // Handle before native loads/repeats the next recording.
  finish(x, 'page', { current: Number(a.currentTime), end: time });
 }
 w.addEventListener('ended', onBoundary, true);
 w.addEventListener('timeupdate', onBoundary, true);
 d.addEventListener('playing', e => { if (e.target === audio()) sync(); }, true);
 d.addEventListener('change', e => { if (ids.has(e.target?.id)) queueMicrotask(sync); }, true);
 d.addEventListener('visibilitychange', sync);
 w.addEventListener('pagehide', clear, true);
 w.addEventListener('pageshow', sync);
 w.setInterval(sync, 120); // Also picks up silent starts, paused sessions, and native exits.
 w.__BASAIR_P353_SLEEP__ = Object.freeze({ status: () => ({
  armed: session?.option || 'off', page: session?.s.page ?? null, last
 }) });
})(window, document);
