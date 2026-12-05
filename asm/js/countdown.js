/* Chức năng nâng cao: đồng hồ đếm ngược Flash Sale đến hết ngày hôm nay. */
(function () {
  'use strict';

  var STORAGE_KEY = 'techzone_flash_end';

  function getEndTime() {
    var now = new Date();
    var key = now.toDateString();
    var stored = null;
    try {
      stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    } catch (error) {
      stored = null;
    }

    if (stored && stored.key === key && stored.end > Date.now()) {
      return stored.end;
    }

    var end = new Date(now);
    end.setHours(23, 59, 59, 999);
    if (end.getTime() <= Date.now()) {
      end.setDate(end.getDate() + 1);
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ key: key, end: end.getTime() }));
    } catch (error) {
      // Không thể ghi LocalStorage thì vẫn đếm ngược bình thường trong phiên hiện tại.
    }
    return end.getTime();
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function initCountdown() {
    var hoursEl = document.getElementById('cdHours');
    if (!hoursEl) return;
    var minutesEl = document.getElementById('cdMinutes');
    var secondsEl = document.getElementById('cdSeconds');
    var endTime = getEndTime();

    function tick() {
      var remaining = endTime - Date.now();
      if (remaining <= 0) {
        try { localStorage.removeItem(STORAGE_KEY); } catch (error) { /* bỏ qua */ }
        endTime = getEndTime();
        remaining = endTime - Date.now();
      }

      var totalSeconds = Math.floor(remaining / 1000);
      hoursEl.textContent = pad(Math.floor(totalSeconds / 3600));
      minutesEl.textContent = pad(Math.floor((totalSeconds % 3600) / 60));
      secondsEl.textContent = pad(totalSeconds % 60);
    }

    tick();
    window.setInterval(tick, 1000);
  }

  window.Countdown = { init: initCountdown, getEndTime: getEndTime };
})();
