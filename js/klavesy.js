// Klávesy, které si hráč může změnit. Celá hra pracuje s výchozími kódy; tady se zmáčknutá klávesa přeloží na výchozí kód té činnosti, kterou má na sobě.
/** [skupina, výchozí kód, text] v pořadí, jak jsou v nastavení. */
export const KLAVESY = [['chuze', 'KeyW', 'kl_nahoru'], ['chuze', 'KeyS', 'kl_dolu'], ['chuze', 'KeyA', 'kl_vlevo'], ['chuze', 'KeyD', 'kl_vpravo'], ['chuze', 'ShiftLeft', 'kl_beh'], ['chuze', 'Space', 'kl_skok'],
  ['cin', 'KeyE', 'kl_akce'], ['cin', 'KeyF', 'kl_uder'], ['cin', 'Backquote', 'kl_uhyb'], ['cin', 'KeyO', 'kl_hroz'], ['cin', 'KeyY', 'kl_ustup'], ['cin', 'KeyT', 'kl_sken'], ['cin', 'KeyX', 'kl_jist'], ['cin', 'KeyG', 'kl_mavat'], ['cin', 'KeyZ', 'kl_sed'],
  ['okna', 'KeyI', 'bJa'], ['okna', 'KeyM', 'bMapa'], ['okna', 'KeyC', 'bVyroba'], ['okna', 'KeyB', 'bStavet'], ['okna', 'KeyK', 'bRozvoj'], ['okna', 'KeyL', 'bLide'], ['okna', 'KeyJ', 'bSaga'], ['okna', 'KeyH', 'napoveda'],
  ['pohled', 'KeyQ', 'kl_otL'], ['pohled', 'KeyR', 'kl_otP'], ['pohled', 'PageUp', 'kl_vys'], ['pohled', 'PageDown', 'kl_niz'], ['pohled', 'KeyV', 'kl_shora'], ['pohled', 'KeyN', 'kl_najdi'], ['pohled', 'KeyU', 'kl_foto'], ['pohled', 'Equal', 'kl_bliz'], ['pohled', 'Minus', 'kl_dal'],
  ['cas', 'KeyP', 'kl_pauza'], ['cas', 'Comma', 'kl_r1'], ['cas', 'Period', 'kl_r3'], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => ['pas', 'Digit' + i, 'kl_p' + i])];
const VYCHOZI = new Set(KLAVESY.map((k) => k[1]));
let zmeny = {}, popisy = null; try { navigator.keyboard?.getLayoutMap?.().then((m) => { popisy = m; }).catch(() => {}); } catch { /* starší prohlížeč */ }
/** Nastaví uložené změny { výchozí kód: jiný kód }; neplatné zahodí. */
export function nastavKlavesy(z) { zmeny = {}; if (z && typeof z === 'object') for (const [k, v] of Object.entries(z)) if (VYCHOZI.has(k) && typeof v === 'string' && v !== k && !Object.values(zmeny).includes(v)) zmeny[k] = v; return zmeny; }
export const klavesa = (k) => zmeny[k] || k;
/** Co se má stát po zmáčknutí klávesy s kódem c: výchozí kód činnosti, nebo '' když ji má jiná činnost pryč. */
export function preloz(c) { if (c === 'ShiftRight' && klavesa('ShiftLeft') === 'ShiftLeft') return 'ShiftLeft'; for (const k in zmeny) if (zmeny[k] === c) return k; return zmeny[c] ? '' : c; }
/** Dá činnosti k klávesu c. Když ji má jiná činnost, prohodí se. Esc, Tab, Enter a šipky zůstávají hře. */
export function zmenKlavesu(k, c) { if (!VYCHOZI.has(k) || /^(Escape|Tab|Enter|NumpadEnter|Arrow|Meta|OS|Control|Alt|F\d)/.test(c)) return false; const M = Object.fromEntries([...VYCHOZI].map((q) => [q, klavesa(q)])), jina = [...VYCHOZI].find((q) => q !== k && M[q] === c); if (jina) M[jina] = M[k]; M[k] = c; zmeny = Object.fromEntries(Object.entries(M).filter(([a, b]) => a !== b)); return zmeny; }
const JMENA = { Space: ['Space', 'Mezerník'], ShiftLeft: ['Shift', 'Shift'], ShiftRight: ['Shift', 'Shift'], PageUp: ['PgUp', 'PgUp'], PageDown: ['PgDn', 'PgDn'], Equal: ['+', '+'], Minus: ['−', '−'], Backspace: ['Backspace', 'Backspace'], CapsLock: ['Caps', 'Caps'], Backquote: ['`', ';'], Comma: [',', ','], Period: ['.', '.'], Slash: ['/', '/'] };
/** Jméno klávesy, jak je napsané na klávesnici (na české je na místě Y písmeno Z). */
export function jmenoK(k, jz = 0) { const c = klavesa(k); if (JMENA[c]) return JMENA[c][jz]; const p = popisy?.get?.(c); if (p && /^Key/.test(c)) return p.toUpperCase(); return c.replace(/^(Key|Digit)/, '').replace(/^Numpad/, 'Num '); }
