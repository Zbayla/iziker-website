// Runs before first paint: restores the saved currency and motion choices, and keeps the page curtain closed on arrival.
(function () {
  var d = document.documentElement, get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  d.classList.add('js');
  d.dataset.cur = get('iziker-cur') || (/^hu/i.test(navigator.language) ? 'huf' : 'eur');
  var m = get('iziker-motion');
  d.dataset.motion = m || (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'on');
  try { // left by motion.js on the previous page: "time|page name"
    var go = (sessionStorage.getItem('iziker-go') || '').split('|'); sessionStorage.removeItem('iziker-go');
    if (go[1] && Date.now() - go[0] < 9000 && d.dataset.motion === 'on') { d.dataset.enter = ''; d.style.setProperty('--go', JSON.stringify(go[1])); }
  } catch (e) {}
})();
