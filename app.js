(function (root) {
  const STORAGE_KEY = 'small-steps-checkins-v1';
  function normalize(entry) {
    if (!entry || typeof entry !== 'object' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date) || !Number.isInteger(Number(entry.mood)) || Number(entry.mood) < 1 || Number(entry.mood) > 5 || !Number.isInteger(Number(entry.energy)) || Number(entry.energy) < 1 || Number(entry.energy) > 5) return null;
    return { date: entry.date, mood: Number(entry.mood), energy: Number(entry.energy), note: String(entry.note || '').slice(0, 280) };
  }
  function read(storage) {
    try { const value = JSON.parse(storage.getItem(STORAGE_KEY) || '[]'); return Array.isArray(value) ? value.map(normalize).filter(Boolean) : []; } catch { return []; }
  }
  function save(storage, entries, entry) {
    const clean = normalize(entry); if (!clean) throw new Error('A valid date, mood, and energy are required.');
    const next = entries.filter(item => item.date !== clean.date).concat(clean).sort((a,b) => b.date.localeCompare(a.date));
    storage.setItem(STORAGE_KEY, JSON.stringify(next)); return next;
  }
  function remove(storage, entries, date) { const next = entries.filter(item => item.date !== date); storage.setItem(STORAGE_KEY, JSON.stringify(next)); return next; }
  function labels(score) { return ['','Low','Wobbly','Okay','Good','Bright'][score]; }
  const api = { STORAGE_KEY, normalize, read, save, remove, labels };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document === 'undefined') return;
  const form = document.querySelector('#checkin-form'), dateInput = document.querySelector('#date'), status = document.querySelector('#status'), list = document.querySelector('#entries');
  dateInput.value = new Date().toLocaleDateString('en-CA');
  let entries = read(localStorage);
  function render() {
    list.replaceChildren();
    if (!entries.length) { const empty = document.createElement('p'); empty.className = 'empty'; empty.textContent = 'Your check-ins will show up here. Start whenever you’re ready.'; list.append(empty); return; }
    entries.slice(0, 14).forEach(entry => {
      const row = document.createElement('article'); row.className = 'entry';
      const date = document.createElement('span'); date.className = 'entry-date'; date.textContent = new Date(entry.date + 'T12:00:00').toLocaleDateString(undefined, { weekday:'short', month:'short', day:'numeric' });
      const meta = document.createElement('span'); meta.className = 'entry-meta'; meta.textContent = `${labels(entry.mood)} mood · energy ${entry.energy}/5`;
      row.append(date, meta);
      if (entry.note) { const note = document.createElement('p'); note.className = 'entry-note'; note.textContent = entry.note; row.append(note); }
      const del = document.createElement('button'); del.className = 'entry-delete'; del.type = 'button'; del.textContent = 'Remove'; del.setAttribute('aria-label', `Remove check-in for ${entry.date}`); del.addEventListener('click', () => { entries = remove(localStorage, entries, entry.date); render(); }); row.append(del); list.append(row);
    });
  }
  form.addEventListener('submit', event => { event.preventDefault(); const data = new FormData(form); try { entries = save(localStorage, entries, { date:data.get('date'), mood:data.get('mood'), energy:data.get('energy'), note:data.get('note') }); status.textContent = 'Saved on this device. Thanks for checking in.'; render(); } catch (error) { status.textContent = error.message; } });
  document.querySelector('#export').addEventListener('click', () => { const blob = new Blob([JSON.stringify(entries, null, 2)], {type:'application/json'}); const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'small-steps-checkins.json'; link.click(); URL.revokeObjectURL(link.href); });
  document.querySelector('#clear').addEventListener('click', () => { if (entries.length && window.confirm('Clear every check-in saved in this browser?')) { entries = []; localStorage.removeItem(STORAGE_KEY); render(); status.textContent = 'All check-ins cleared.'; } });
  render();
})(typeof globalThis !== 'undefined' ? globalThis : this);
