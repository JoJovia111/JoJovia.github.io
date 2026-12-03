(function () {
  "use strict";

  var D = window.SITE_DATA;
  if (!D || !D.projects || !D.projects.length) return;

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function mount(selector, html) {
    var host = document.querySelector(selector);
    if (host) host.innerHTML = html;
  }

  var params = new URLSearchParams(window.location.search);
  var requestedId = params.get("id");
  var index = 0;
  for (var i = 0; i < D.projects.length; i += 1) {
    if (D.projects[i].id === requestedId) { index = i; break; }
  }

  var project = D.projects[index];
  var previous = D.projects[(index - 1 + D.projects.length) % D.projects.length];
  var next = D.projects[(index + 1) % D.projects.length];

  document.title = project.title + " · 周文慧";

  mount("#detailHead",
    '<p class="section__eyebrow">' + esc(project.category) + " / Project</p>" +
    '<h1 class="detail-hero__title">' + esc(project.title) + "</h1>");

  var meta = [project.role, project.period];
  if (project.status) meta.push(project.status);
  if (project.venue) meta.push(project.venue);
  mount("#detailMeta", meta.map(function (item) {
    return '<span class="detail-meta__item">' + esc(item) + "</span>";
  }).join(""));

  mount("#detailBody",
    '<p class="block-label">项目概述</p>' +
    '<p class="detail-body__text">' + esc(project.summary) + "</p>" +
    '<p class="detail-body__text" style="margin-top:20px">' + esc(project.detail) + "</p>");

  mount("#detailAside",
    "<h2>相关方向</h2>" +
    '<div class="tag-row">' + project.tags.map(function (tag) {
      return '<span class="tag">' + esc(tag) + "</span>";
    }).join("") + "</div>");

  mount("#detailNav",
    '<a href="project-detail.html?id=' + encodeURIComponent(previous.id) + '">← 上一项：' + esc(previous.title.slice(0, 14)) + "</a>" +
    '<a href="index.html#projects">返回项目列表</a>' +
    '<a href="project-detail.html?id=' + encodeURIComponent(next.id) + '">下一项：' + esc(next.title.slice(0, 14)) + " →</a>");
})();
