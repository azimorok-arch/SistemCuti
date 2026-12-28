/**
 * Helper RPC bersama untuk berkomunikasi dengan backend Google Apps Script
 * via HTTP POST Content-Type: text/plain (bebas CORS preflight).
 */
(function (global) {
  function isGasEnvironment() {
    return typeof google !== 'undefined' && google.script && google.script.run;
  }

  function getExternalApiUrl() {
    const cfg = global.APP_CONFIG || {};
    const url = String(cfg.API_URL || '').trim();
    if (!url || url.includes('XXXX') || url.includes('PASTE_')) return '';
    return url;
  }

  async function apiCall(fnName, payload) {
    if (isGasEnvironment()) {
      return new Promise((resolve, reject) => {
        const runner = google.script.run
          .withSuccessHandler(resolve)
          .withFailureHandler(err => reject(new Error(err && err.message ? err.message : String(err))));
        if (payload === undefined) runner[fnName]();
        else runner[fnName](payload);
      });
    }

    const externalApiUrl = getExternalApiUrl();
    if (!externalApiUrl) {
      throw new Error('API_URL belum diisi di frontend/config.js.');
    }

    const cfg = global.APP_CONFIG || {};
    const resp = await fetch(externalApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        rpcAction: fnName,
        payload: payload,
        token: cfg.API_TOKEN || '',
      }),
      redirect: 'follow',
    });

    const text = await resp.text();
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch (err) {
      throw new Error('Respons server bukan JSON. Pastikan Apps Script sudah di-Deploy dengan "Who has access: Anyone".');
    }

    if (!parsed || !parsed.ok) {
      throw new Error((parsed && parsed.error) || 'Gagal memanggil API backend.');
    }
    return parsed.data;
  }

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  global.CutiApi = {
    apiCall,
    getExternalApiUrl,
    isGasEnvironment,
    escapeHtml,
  };
})(window);
