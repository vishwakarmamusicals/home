(function () {
  "use strict";
  var STORAGE_KEY = "vm_site_view_scale_v1";
  var ALLOWED_SCALES = [90, 95, 100, 105, 110, 115, 120];
  var DEFAULT_SCALE = 100;

  function sanitizeScale(val) {
    var num = parseInt(val, 10);
    return ALLOWED_SCALES.indexOf(num) !== -1 ? num : DEFAULT_SCALE;
  }

  function getSavedScale() {
    try {
      return sanitizeScale(window.localStorage.getItem(STORAGE_KEY));
    } catch (e) {
      return DEFAULT_SCALE;
    }
  }

  function applyScale(scale, persist) {
    var valid = sanitizeScale(scale);
    var root = document.documentElement;
    root.style.fontSize = valid + "%";
    root.setAttribute("data-vm-view-scale", String(valid));
    window.VM_CURRENT_VIEW_SCALE = valid;

    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(valid));
      } catch (ignore) {}
    }
    updateControlsUI(valid);
    return valid;
  }

  function updateControlsUI(scale) {
    var badges = document.querySelectorAll("[data-vm-scale-label]");
    for (var i = 0; i < badges.length; i++) {
      badges[i].textContent = scale + "%";
    }
  }

  applyScale(getSavedScale(), false);

  window.addEventListener("storage", function (ev) {
    if (ev && ev.key === STORAGE_KEY) {
      applyScale(ev.newValue, false);
    }
  });

  window.VMViewState = {
    getScale: function () { return getSavedScale(); },
    setScale: function (nextScale) { return applyScale(nextScale, true); },
    stepScale: function (delta) {
      var current = getSavedScale();
      var idx = ALLOWED_SCALES.indexOf(current);
      if (idx === -1) idx = ALLOWED_SCALES.indexOf(DEFAULT_SCALE);
      var nextIdx = Math.max(0, Math.min(ALLOWED_SCALES.length - 1, idx + delta));
      return applyScale(ALLOWED_SCALES[nextIdx], true);
    },
    resetScale: function () { return applyScale(DEFAULT_SCALE, true); }
  };

  document.addEventListener("DOMContentLoaded", function () {
    updateControlsUI(getSavedScale());
    document.addEventListener("click", function (ev) {
      var btn = ev.target.closest("[data-vm-scale-action]");
      if (!btn) return;
      var action = btn.getAttribute("data-vm-scale-action");
      if (action === "dec") window.VMViewState.stepScale(-1);
      else if (action === "inc") window.VMViewState.stepScale(1);
      else if (action === "reset") window.VMViewState.resetScale();
    });
  });
})();
