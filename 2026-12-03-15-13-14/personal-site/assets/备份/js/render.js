(function () {
  "use strict";

  var D = window.SITE_DATA;
  if (!D) return;

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function mount(selector, html) {
    var host = document.querySelector(selector);
    if (host) host.innerHTML = html;
  }

  function arrow() {
    return '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function chevron() {
    return '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2 4l4 4 4-4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  function tags(items, className) {
    return items.map(function (item) {
      return '<span class="' + className + '">' + esc(item) + "</span>";
    }).join("");
  }

  mount("#aboutStats", D.stats.map(function (item) {
    return '<div class="stat-card lift reveal">' +
      '<div class="stat-card__value">' + esc(item.value) + "<span>" + esc(item.unit) + "</span></div>" +
      '<div class="stat-card__label">' + esc(item.label) + "</div>" +
      "</div>";
  }).join(""));

  function courseBlock(edu) {
    var list = edu.courses || [];
    var first = list.slice(0, 6);
    var rest = list.slice(6);
    var html = '<div class="timeline__divider"></div>' +
      '<p class="block-label">' + esc(edu.coursesLabel) + " · 共 " + list.length + " 门</p>" +
      '<div class="course-tags">' + tags(first, "course-tag") + "</div>";
    if (rest.length) {
      html += '<details class="course-more"><summary>展开其余 ' + rest.length + " 门 " + chevron() + "</summary>" +
        '<div class="course-tags">' + tags(rest, "course-tag") + "</div></details>";
    }
    return html;
  }

  mount("#educationTimeline", D.education.map(function (edu) {
    return '<article class="timeline__item">' +
      '<div class="timeline__rail" aria-hidden="true"><span class="timeline__dot"></span></div>' +
      '<div class="timeline__card lift reveal">' +
        '<div class="timeline__head"><div>' +
          '<h3 class="timeline__title">' + esc(edu.school) + "</h3>" +
          '<p class="timeline__sub">' + esc(edu.degree) + "</p>" +
        '</div><div class="timeline__aside">' +
          '<span class="timeline__period">' + esc(edu.period) + "</span>" +
          '<span class="rank-badge">' + esc(edu.rankLabel) + " " + esc(edu.rank) + "</span>" +
        "</div></div>" + courseBlock(edu) +
      "</div></article>";
  }).join(""));

  mount("#experienceTimeline", D.experience.map(function (job) {
    return '<article class="timeline__item">' +
      '<div class="timeline__rail" aria-hidden="true"><span class="timeline__dot"></span></div>' +
      '<div class="timeline__card lift reveal">' +
        '<div class="timeline__head"><div>' +
          '<h3 class="timeline__title">' + esc(job.company) + "</h3>" +
          '<p class="timeline__sub">' + esc(job.role) + "</p>" +
        '</div><div class="timeline__aside">' +
          '<span class="timeline__period">' + esc(job.period) + "</span>" +
        "</div></div>" +
        '<div class="timeline__divider"></div>' +
        '<p class="block-label">主要工作</p>' +
        '<ul class="point-list">' + job.points.map(function (point) {
          return "<li>" + esc(point) + "</li>";
        }).join("") + "</ul>" +
      "</div></article>";
  }).join(""));

  mount("#projectGrid", D.projects.map(function (project, index) {
    var cover = "assets/images/project-" + ("0" + (index + 1)).slice(-2) + ".svg";
    return '<a class="project-card lift reveal" data-project-id="' + esc(project.id) + '" href="project-detail.html?id=' + encodeURIComponent(project.id) + '">' +
      '<div class="cover-frame"><img class="cover" src="' + cover + '" width="640" height="400" loading="lazy" alt="' + esc(project.title) + ' 项目封面"></div>' +
      '<div class="project-card__body">' +
        '<div class="project-card__top">' +
          '<span class="pill">' + esc(project.category) + "</span>" +
          '<span class="project-card__period">' + esc(project.period) + "</span>" +
        "</div>" +
        '<h3 class="project-card__title">' + esc(project.title) + "</h3>" +
        '<p class="project-card__summary">' + esc(project.summary) + "</p>" +
        '<div class="tag-row">' + tags(project.tags, "tag") + "</div>" +
        '<span class="project-card__more">查看详情 ' + arrow() + "</span>" +
      "</div></a>";
  }).join(""));

  function star() {
    return '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M10 2.5l2.3 4.7 5.2.8-3.8 3.7.9 5.2-4.6-2.5-4.6 2.5.9-5.2L2.5 8l5.2-.8L10 2.5Z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>';
  }

  function upArrow() {
    return '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M6 10V2M2.5 5.5L6 2l3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }

  var honorTotal = D.honors.reduce(function (sum, group) {
    return sum + group.items.length;
  }, 0);

  var honorStats = [{ value: honorTotal, unit: "项", label: "荣誉总数" }].concat(
    D.honors.map(function (group) {
      return { value: group.items.length, unit: "项", label: group.group + "获得" };
    })
  );

  mount("#honorStats", honorStats.map(function (item) {
    return '<div class="honor-stat lift reveal">' +
      '<div class="honor-stat__value">' + esc(item.value) + "<span>" + esc(item.unit) + "</span></div>" +
      '<div class="honor-stat__label">' + esc(item.label) + "</div>" +
      "</div>";
  }).join(""));

  mount("#honorGroups", D.honors.map(function (group) {
    return '<article class="honor-group lift reveal">' +
      '<div class="honor-group__head">' +
        "<h3>" + esc(group.group) + "</h3>" +
        '<span class="honor-group__count">' + group.items.length + " 项</span>" +
      "</div>" +
      '<ul class="honor-list">' + group.items.map(function (name) {
        return "<li>" + star() + "<span>" + esc(name) + "</span></li>";
      }).join("") + "</ul></article>";
  }).join(""));

  mount("#skillsGrid", D.skills.map(function (group, index) {
    return '<article class="skill-card lift reveal">' +
      '<div class="skill-card__head">' +
        '<span class="skill-card__index">0' + (index + 1) + "</span>" +
        "<h3>" + esc(group.category) + "</h3>" +
        '<span class="skill-card__count">' + group.items.length + " 项能力</span>" +
      "</div>" +
      '<div class="skill-card__items">' + group.items.map(function (item) {
        var ids = item.projects || [];
        return '<button class="skill-tag" type="button"' +
          ' data-skill="' + esc(item.name) + '"' +
          ' data-projects="' + esc(ids.join(",")) + '"' +
          ' aria-pressed="false"' +
          ' aria-label="' + esc(item.name) + "，关联 " + ids.length + ' 项项目，点击筛选">' +
          '<span class="skill-tag__name">' + esc(item.name) + "</span>" +
          '<span class="skill-tag__count">' + ids.length + "</span>" + upArrow() +
        "</button>";
      }).join("") + "</div></article>";
  }).join(""));

  function icon(name) {
    var paths = {
      mail: '<rect x="2.5" y="4" width="15" height="12" rx="2"/><path d="M3 5.5l7 5 7-5"/>',
      phone: '<rect x="5" y="2" width="10" height="16" rx="2"/><path d="M8.5 5h3M9.5 15.5h1"/>',
      pin: '<path d="M10 18s6-5.5 6-10a6 6 0 1 0-12 0c0 4.5 6 10 6 10Z"/><circle cx="10" cy="8" r="2.2"/>',
      copy: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M13 4H5a2 2 0 0 0-2 2v8"/>'
    };
    return '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true" stroke="currentColor" ' +
      'stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + "</svg>";
  }

  var C = D.contact || {};
  var contactCards = [
    { icon: "mail", label: "邮箱", value: C.email, href: "mailto:" + C.email, copy: C.email, action: "复制邮箱" },
    { icon: "phone", label: "手机", value: C.phone, href: "tel:" + C.phone, copy: C.phone, action: "复制手机号" },
    { icon: "pin", label: "所在地", value: C.location, href: "", copy: "", action: "" }
  ];

  mount("#contactGrid", contactCards.map(function (item) {
    var valueHtml = item.href
      ? '<a class="contact-card__value" href="' + esc(item.href) + '">' + esc(item.value) + "</a>"
      : '<p class="contact-card__value">' + esc(item.value) + "</p>";
    var actionHtml = item.copy
      ? '<button class="contact-card__copy" type="button" data-copy="' + esc(item.copy) +
        '" aria-label="' + esc(item.action) + '">' + icon("copy") + "复制</button>"
      : '<span class="contact-card__hint">当前所在地</span>';
    return '<article class="contact-card lift reveal">' +
      '<div class="contact-card__icon">' + icon(item.icon) + "</div>" +
      '<p class="contact-card__label">' + esc(item.label) + "</p>" +
      valueHtml + actionHtml + "</article>";
  }).join(""));
})();
