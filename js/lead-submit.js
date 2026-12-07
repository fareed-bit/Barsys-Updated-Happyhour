/* Sends a lead to the Google Apps Script endpoint and resolves only when it is confirmed.
   - keepalive: the request survives navigation (mail app, in-app browsers closing the tab)
   - 15s timeout so the button never hangs
   - rejects on network/CORS failure, non-2xx, or a JSON body with status "error" */
(function () {
  'use strict';
  function send(endpoint, payload) {
    var opts = {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      keepalive: true
    };
    if (window.AbortSignal && AbortSignal.timeout) opts.signal = AbortSignal.timeout(15000);
    return fetch(endpoint, opts).then(function (r) {
      if (!r.ok) throw new Error('Lead endpoint HTTP ' + r.status);
      return r.text();
    }).then(function (text) {
      var data = null;
      try { data = JSON.parse(text); } catch (e) { return text; }
      if (data && data.status === 'error') throw new Error(data.message || 'Lead rejected');
      return data;
    });
  }
  window.BarsysLead = Object.freeze({ send: send });
})();
