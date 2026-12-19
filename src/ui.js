// İki modun ortak arayüz yardımcıları.
import { t } from "./i18n.js";

export const $ = (id) => document.getElementById(id);

export function show(el, on = true) { if (el) el.hidden = !on; }

let toastTimer = 0;
export function toast(text, ms = 2600) {
  const el = $("toast");
  if (!el) return;
  el.textContent = text;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

/** Giriş, yükleme ve hata panellerinden yalnızca birini gösterir (ya da hiçbirini). */
export function cover(which, text) {
  for (const id of ["intro", "loading", "error"]) show($(id), id === which);
  if (which === "loading" && text) $("loadingText").textContent = text;
}

export function showError(reason) {
  cover("error");
  $("errorText").textContent = t(`err.${reason}`);
  document.body.dataset.error = reason;
}

/** Hata ayıklama ve otomatik testler için sorgu parametresi okur. */
export function param(name) {
  try { return new URLSearchParams(location.search).get(name); } catch { return null; }
}
