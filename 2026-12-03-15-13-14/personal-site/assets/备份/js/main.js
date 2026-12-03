(function () {
  "use strict";

  var header = document.getElementById("siteHeader");
  var toggle = document.getElementById("navToggle");
  var panel = document.getElementById("navPanel");
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".nav__link"));
  var panelLinks = Array.prototype.slice.call(document.querySelectorAll(".nav-panel__link"));
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var programmaticUntil = 0;

  function onScroll() {
    header.classList.toggle("is-scrolled", window.pageYOffset > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setDrawer(open) {
    if (!toggle || !panel) return;
    toggle.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    document.body.style.overflow = open ? "hidden" : "";
  }

  if (toggle) {
    toggle.addEventListener("click", function () { setDrawer(panel.hidden); });
  }

  panelLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) !== "#") {
        setDrawer(false);
        return;
      }
      var id = href.slice(1);
      if (!document.getElementById(id)) return;
      event.preventDefault();
      setDrawer(false);
      window.requestAnimationFrame(function () { scrollToId(id, true); });
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && panel && !panel.hidden) {
      setDrawer(false);
      if (toggle) toggle.focus();
    }
  });

  document.addEventListener("click", function (event) {
    if (panel && !panel.hidden && !panel.contains(event.target) && !toggle.contains(event.target)) {
      setDrawer(false);
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth >= 768 && panel && !panel.hidden) setDrawer(false);
  });

  function setActive(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
    });
    panelLinks.forEach(function (link) {
      link.classList.toggle("is-active", link.getAttribute("href") === "#" + id);
    });
  }

  function scrollToId(id, writeHash) {
    var target = document.getElementById(id);
    if (!target) return false;
    var offset = (header ? header.offsetHeight : 0) + 16;
    var top = Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - offset);

    programmaticUntil = Date.now() + 900;
    try {
      window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
    } catch (error) {
      window.scrollTo(0, top);
    }
    if (writeHash) {
      try { window.history.replaceState(null, "", "#" + id); } catch (error) { /* file:// 下忽略 */ }
    }
    setActive(id);
    if (id === "main") {
      try { target.focus({ preventScroll: true }); } catch (error) { target.focus(); }
    }
    return true;
  }

  var sections = navLinks
    .map(function (link) {
      var href = link.getAttribute("href") || "";
      return href.charAt(0) === "#" ? document.querySelector(href) : null;
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      if (Date.now() < programmaticUntil) return;
      var visible = entries
        .filter(function (entry) { return entry.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; })[0];
      if (visible) setActive(visible.target.id);
      else if (window.pageYOffset < window.innerHeight * 0.5) setActive("");
    }, { rootMargin: "-18% 0px -58% 0px", threshold: [0, 0.15, 0.4, 0.75] });

    sections.forEach(function (section) { sectionObserver.observe(section); });

    var reveals = document.querySelectorAll(".reveal");
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry, index) {
        if (!entry.isIntersecting) return;
        if (!reduceMotion) entry.target.style.transitionDelay = index * 80 + "ms";
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (element) { revealObserver.observe(element); });
  } else {
    document.querySelectorAll(".reveal").forEach(function (element) {
      element.classList.add("is-visible");
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    if (link.classList.contains("nav-panel__link")) return;
    link.addEventListener("click", function (event) {
      var id = (link.getAttribute("href") || "").slice(1);
      if (!id || !document.getElementById(id)) return;
      event.preventDefault();
      scrollToId(id, true);
    });
  });

  if (window.location.hash) {
    var initialId = decodeURIComponent(window.location.hash.slice(1));
    if (document.getElementById(initialId)) {
      window.setTimeout(function () { scrollToId(initialId, false); }, 120);
    }
  }

  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* 联系卡一键复制：file:// 下 clipboard API 可能受限，用 execCommand 兜底 */
  var copyToast = document.getElementById("copyToast");
  var toastTimer;

  function showToast(message) {
    if (!copyToast) return;
    copyToast.textContent = message;
    copyToast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      copyToast.classList.remove("is-visible");
    }, 2000);
  }

  function legacyCopy(text) {
    var field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.position = "fixed";
    field.style.top = "-1000px";
    field.style.opacity = "0";
    document.body.appendChild(field);
    field.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (error) { ok = false; }
    document.body.removeChild(field);
    return ok;
  }

  document.querySelectorAll("[data-copy]").forEach(function (button) {
    button.addEventListener("click", function () {
      var text = button.getAttribute("data-copy") || "";
      if (!text) return;
      var done = function () { showToast("已复制：" + text); };
      var fallback = function () {
        showToast(legacyCopy(text) ? "已复制：" + text : "复制失败，请手动选择");
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(done, fallback);
      } else {
        fallback();
      }
    });
  });

  /* 供技能筛选联动复用，避免重复实现顶栏偏移计算 */
  window.SiteNav = { scrollToId: scrollToId };
})();
