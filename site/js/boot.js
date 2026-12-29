// Runs before first paint: restores the saved currency and motion choices.
(function () {
  var d = document.documentElement, get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  d.classList.add('js');
  d.dataset.cur = get('iziker-cur') || (/^hu/i.test(navigator.language) ? 'huf' : 'eur');
  var m = get('iziker-motion');
  d.dataset.motion = m || (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on');
})();
