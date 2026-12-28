// One admin key for the whole staff area. Enter it once and every admin page reuses it.
// - sessionStorage: stays while this browser tab is open (also across page changes and reloads)
// - optional "keep me signed in": remembered on this device for 30 days
const KEY = "montage_admin_key";
const DAYS = 30;

export function getAdminKey() {
  try {
    const s = sessionStorage.getItem(KEY);
    if (s) return s;
  } catch { /* ignore */ }
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return "";
    const { k, exp } = JSON.parse(raw);
    if (k && exp > Date.now()) {
      try { sessionStorage.setItem(KEY, k); } catch { /* ignore */ }
      return k;
    }
    localStorage.removeItem(KEY);
  } catch { /* ignore */ }
  return "";
}

// remember: true = keep on this device, false = forget the device copy, undefined = leave as is
export function saveAdminKey(key, remember) {
  const k = String(key || "").trim();
  if (!k) return;
  try { sessionStorage.setItem(KEY, k); } catch { /* ignore */ }
  try {
    if (remember === true) localStorage.setItem(KEY, JSON.stringify({ k, exp: Date.now() + DAYS * 864e5 }));
    else if (remember === false) localStorage.removeItem(KEY);
    else if (localStorage.getItem(KEY)) localStorage.setItem(KEY, JSON.stringify({ k, exp: Date.now() + DAYS * 864e5 }));
  } catch { /* ignore */ }
}

export function clearAdminKey() {
  try { sessionStorage.removeItem(KEY); } catch { /* ignore */ }
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
}

export function hasRememberedKey() {
  try { return !!localStorage.getItem(KEY); } catch { return false; }
}
