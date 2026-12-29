/* Copies text, also in browsers that keep the clipboard to themselves. Says whether it worked. */
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* try the old way */ }
  const a = document.createElement('textarea'), back = document.activeElement; a.value = text; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* not allowed */ } a.remove(); back?.focus({ preventScroll: true }); return ok;
}
