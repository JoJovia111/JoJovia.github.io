(function () {
  "use strict";

  var grid = document.getElementById("projectGrid");
  var bar = document.getElementById("projectFilter");
  var nameEl = document.getElementById("filterName");
  var countEl = document.getElementById("filterCount");
  var clearBtn = document.getElementById("filterClear");
  var tags = Array.prototype.slice.call(document.querySelectorAll(".skill-tag"));

  if (!grid || !bar || !nameEl || !countEl || !tags.length) return;

  var cards = Array.prototype.slice.call(grid.querySelectorAll(".project-card"));
  var current = null;

  function setActiveTag(tag) {
    tags.forEach(function (item) {
      var on = item === tag;
      item.classList.toggle("is-active", on);
      item.setAttribute("aria-pressed", String(on));
    });
  }

  function scrollToProjects() {
    if (window.SiteNav && window.SiteNav.scrollToId) {
      window.SiteNav.scrollToId("projects", false);
      return;
    }
    var target = document.getElementById("projects");
    if (target) target.scrollIntoView({ behavior: "smooth" });
  }

  function apply(skillName, ids) {
    var lookup = {};
    ids.forEach(function (id) { lookup[id] = true; });

    var matched = 0;
    cards.forEach(function (card) {
      var hit = !!lookup[card.getAttribute("data-project-id")];
      card.classList.toggle("is-hidden", !hit);
      card.classList.toggle("is-match", hit);
      if (hit) {
        matched += 1;
        /* 卡片若从未进入视口，reveal 动画尚未触发，强制显示避免筛选后空白 */
        card.classList.add("is-visible");
      }
    });

    nameEl.textContent = skillName;
    countEl.textContent = String(matched);
    bar.hidden = false;

    grid.classList.remove("is-filtered");
    void grid.offsetWidth;
    grid.classList.add("is-filtered");
  }

  function clear() {
    cards.forEach(function (card) {
      card.classList.remove("is-hidden", "is-match");
      card.classList.add("is-visible");
    });
    grid.classList.remove("is-filtered");
    bar.hidden = true;
    setActiveTag(null);
    current = null;
  }

  tags.forEach(function (tag) {
    tag.addEventListener("click", function () {
      if (current === tag) {
        clear();
        return;
      }
      var ids = (tag.getAttribute("data-projects") || "")
        .split(",")
        .map(function (id) { return id.trim(); })
        .filter(Boolean);
      current = tag;
      setActiveTag(tag);
      apply(tag.getAttribute("data-skill") || "", ids);
      scrollToProjects();
    });
  });

  if (clearBtn) clearBtn.addEventListener("click", clear);
})();
