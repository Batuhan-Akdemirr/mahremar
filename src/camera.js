// Kamera ön denetimi: MindAR başlatılmadan önce kameranın açılabildiğini doğrular
// ve açılamıyorsa nedenini sınıflandırır. MindAR hata nedenini bildirmediği için bu adım gereklidir.

/**
 * @param {"user"|"environment"} facing
 * @returns {Promise<{ok:true}|{ok:false, reason:"insecure"|"unsupported"|"denied"|"nocamera"|"busy"|"unknown"}>}
 */
export async function checkCamera(facing) {
  if (!window.isSecureContext) return { ok: false, reason: "insecure" };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return { ok: false, reason: "unsupported" };
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: facing } });
    stream.getTracks().forEach((tr) => tr.stop());
    return { ok: true };
  } catch (e) {
    return { ok: false, reason: classify(e) };
  }
}

export function classify(e) {
  const name = e && e.name;
  if (name === "NotAllowedError" || name === "SecurityError" || name === "PermissionDeniedError") return "denied";
  if (name === "NotFoundError" || name === "OverconstrainedError" || name === "DevicesNotFoundError") return "nocamera";
  if (name === "NotReadableError" || name === "AbortError" || name === "TrackStartError") return "busy";
  return "unknown";
}

/**
 * Bir sözü zaman aşımıyla sarar. MindAR, model ya da hedef dosyası yüklenemediğinde
 * hata bildirmeden beklemede kalabildiği için başlatma adımı bununla korunur.
 */
export function withTimeout(promise, ms, label = "zaman aşımı") {
  let timer;
  const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error(label)), ms); });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** WebGL kullanılabiliyor mu? (three.js ve izleme modeli için gerekli) */
export function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}
