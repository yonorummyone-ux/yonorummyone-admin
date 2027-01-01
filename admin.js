(function () {
  "use strict";

  const DRAFT_KEY = "yonorummyone_admin_draft_v1";
  const GH_CFG_KEY = "yonorummyone_gh_config_v1";

  const DEFAULT_STATE = {
    siteConfig: {
      brandName: "YonoRummyOne",
      brandShort: "YR",
      tagline: "Verified Yono Apps & Updates",
      contactEmail: "support@yonorummyone.com",
      metaTitle: "YonoRummyOne — Verified Yono Apps List, Updates & News",
      metaDescription: "YonoRummyOne provides the latest verified Yono apps directory with updated versions, sign-up bonus details, referral download links, and daily updates.",
      metaKeywords: "yonorummyone, yono apps list, yono rummy, yono slots, yono bonus",
      banner: {
        imageUrl: "",
        imageAlt: "YonoRummyOne Featured Banner",
        linkUrl: "#apps",
        badge: "Updated Daily",
        title: "YonoRummyOne — All Verified Yono Apps (2027)",
        subtitle: "Har Yono app ka latest version, sign-up bonus, minimum withdrawal aur working download link ek hi jagah.",
        buttonText: "Explore All Apps",
        metaText: "Fast links • Checked daily"
      }
    },
    apps: [
      {
        id: "yono-rummy-one",
        name: "YonoRummyOne Featured",
        tag: "Top Rated",
        category: "top",
        icon: "",
        version: "v2.4.8",
        size: "54 MB",
        bonus: "₹41 – ₹51",
        minWithdraw: "₹100",
        updatedAt: "Today",
        downloadUrl: "https://example.com/your-referral-link-1",
        summary: "Popular Yono series app with clean interface, daily check-in rewards, and fast UPI payout support.",
        highlights: [
          "Latest stable Android build (v2.4.8)",
          "Instant mobile number binding bonus",
          "Minimum withdrawal starts from ₹100"
        ],
        metaTitle: "YonoRummyOne Featured — Latest Version, ₹51 Bonus & Guide",
        metaDescription: "Check YonoRummyOne Featured latest version v2.4.8, sign-up bonus ₹41–₹51, minimum withdrawal ₹100, safety tips, and verified download link.",
        metaKeywords: "yonorummyone, yono rummy, yono rummy bonus, yono rummy latest version",
        htmlBody: "<h2>About YonoRummyOne Featured</h2>\n<p>YonoRummyOne Featured ek lightweight aur fast interface wala app hai jisme daily login rewards aur UPI payout options milte hain.</p>\n<ul>\n  <li>Simple mobile number registration</li>\n  <li>Daily inbox promo codes aur check-in bonus</li>\n</ul>",
        dangerTitle: "Important Risk Warning",
        dangerAlert: "Is platform par financial risk ho sakta hai. Sirf 18+ users hi zimmedari se khele aur kisi bhi unofficial clone link se file download na karein.",
        tipsTitle: "Winning Tips & Smart Rules",
        winningTips: [
          "Shuruat mein sirf welcome bonus se features samjhein.",
          "Apna daily limit fix rakhein aur kabhi loss chase na karein.",
          "Withdrawal ke liye apna verified bank ya UPI details hi bind karein."
        ],
        faqs: [
          {
            q: "Sign-up bonus kaise claim karein?",
            a: "App install karne ke baad apna active mobile number bind karein, bonus automatically wallet ya mail inbox mein mil jata hai."
          },
          {
            q: "Minimum withdrawal kitna hai?",
            a: "Minimum withdrawal ₹100 se shuru hota hai."
          }
        ]
      }
    ],
    news: [
      {
        id: "news-1",
        tag: "App Update",
        date: "01 Jan 2027",
        image: "",
        imageAlt: "Yono Rummy Update Cover",
        title: "Yono Rummy v2.4.8 Update Released: What Changed?",
        excerpt: "Naye version mein login speed improve hui hai aur purane bugs fix kiye gaye hain.",
        content: "Yono Rummy ke naye v2.4.8 build mein server stability aur fast loading par kaam kiya gaya hai."
      }
    ],
    faqs: [
      {
        q: "Kya YonoRummyOne par saare download links updated aur free hain?",
        a: "Haan, yahan diye gaye saare app links free hain aur version updates ke saath regularly check kiye jaate hain."
      }
    ]
  };

  let state = loadLocalDraft();
  let ghConfig = loadGhConfig();
  let hasUnsaved = false;
  let currentFileSha = null;
  let workingAppFaqs = [];

  /* ==================== HELPERS ==================== */
  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function slugify(str) {
    return String(str || "")
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function linesToArray(text) {
    return String(text || "")
      .split(/\r?\n/)
      .map(function (l) { return l.trim(); })
      .filter(Boolean);
  }

  function arrayToLines(arr) {
    return Array.isArray(arr) ? arr.join("\n") : "";
  }

  function utf8ToBase64(str) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (let i = 0; i < bytes.length; i++) {
      binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
  }

  function base64ToUtf8(b64) {
    const binary = atob(String(b64 || "").replace(/\s/g, ""));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  let toastTimer = null;
  function showToast(msg, type) {
    const el = document.getElementById("toast");
    el.textContent = msg;
    el.className = "toast show" + (type ? " " + type : "");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 3200);
  }

  function normalizeState(raw) {
    const base = clone(DEFAULT_STATE);
    const out = {
      siteConfig: Object.assign({}, base.siteConfig, raw && raw.siteConfig ? raw.siteConfig : {}),
      apps: Array.isArray(raw && raw.apps) ? raw.apps : base.apps,
      news: Array.isArray(raw && raw.news) ? raw.news : base.news,
      faqs: Array.isArray(raw && raw.faqs) ? raw.faqs : base.faqs
    };
    out.siteConfig.banner = Object.assign(
      {},
      base.siteConfig.banner,
      raw && raw.siteConfig && raw.siteConfig.banner ? raw.siteConfig.banner : {}
    );
    out.apps = out.apps.map(function (a) {
      return Object.assign(
        {
          id: "",
          name: "",
          tag: "Top Rated",
          category: "top",
          icon: "",
          version: "",
          size: "",
          bonus: "",
          minWithdraw: "₹100",
          updatedAt: "Today",
          downloadUrl: "",
          summary: "",
          highlights: [],
          metaTitle: "",
          metaDescription: "",
          metaKeywords: "",
          htmlBody: "",
          dangerTitle: "Important Risk Warning",
          dangerAlert: "",
          tipsTitle: "Winning Tips & Smart Rules",
          winningTips: [],
          faqs: []
        },
        a || {}
      );
    });
    return out;
  }

  function loadLocalDraft() {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) return normalizeState(JSON.parse(saved));
    } catch (err) {
      console.warn("Draft load failed:", err);
    }
    return clone(DEFAULT_STATE);
  }

  function saveLocalDraft(markUnsaved) {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(state));
    } catch (err) {
      showToast("Phone storage full hai — draft save nahi ho paya", "error");
    }
    if (markUnsaved) {
      hasUnsaved = true;
      updateSyncUI();
    }
  }

  function loadGhConfig() {
    const defaults = {
      owner: "yonorummyone-ux",
      repo: "YonoRummyone-",
      branch: "main",
      path: "data.js",
      token: ""
    };
    try {
      const saved = localStorage.getItem(GH_CFG_KEY);
      if (saved) return Object.assign(defaults, JSON.parse(saved));
    } catch (err) {
      console.warn("GH config load failed:", err);
    }
    return defaults;
  }

  function saveGhConfig() {
    ghConfig = {
      owner: document.getElementById("ghOwner").value.trim() || "yonorummyone-ux",
      repo: document.getElementById("ghRepo").value.trim() || "YonoRummyone-",
      branch: document.getElementById("ghBranch").value.trim() || "main",
      path: document.getElementById("ghPath").value.trim() || "data.js",
      token: document.getElementById("ghToken").value.trim()
    };
    localStorage.setItem(GH_CFG_KEY, JSON.stringify(ghConfig));
    showToast("GitHub settings phone mein save ho gayi", "success");
    updateSyncUI();
  }

  function updateSyncUI() {
    const statusEl = document.getElementById("syncStatus");
    const unsavedBar = document.getElementById("unsavedBar");
    document.getElementById("tabAppsCount").textContent = state.apps.length;
    document.getElementById("tabNewsCount").textContent = state.news.length;

    if (hasUnsaved) {
      statusEl.textContent = "Unsaved draft • Click Publish to go live";
      unsavedBar.classList.remove("hidden");
    } else if (ghConfig.token) {
      statusEl.textContent = "Connected: " + ghConfig.owner + "/" + ghConfig.repo;
      unsavedBar.classList.add("hidden");
    } else {
      statusEl.textContent = "Offline mode • Connect GitHub to publish";
      unsavedBar.classList.add("hidden");
    }
  }

  /* ==================== DATA.JS GENERATOR & PARSER ==================== */
  function buildDataJsFile() {
    return (
      "/* Published from YonoRummyOne Admin Panel */\n" +
      "const SITE_CONFIG = " + JSON.stringify(state.siteConfig, null, 2) + ";\n\n" +
      "const APPS_DATA = " + JSON.stringify(state.apps, null, 2) + ";\n\n" +
      "const NEWS_DATA = " + JSON.stringify(state.news, null, 2) + ";\n\n" +
      "const FAQ_DATA = " + JSON.stringify(state.faqs, null, 2) + ";\n"
    );
  }

  function parseDataJsFile(codeText) {
    const runner = new Function(
      codeText +
      "\nreturn { siteConfig: typeof SITE_CONFIG !== 'undefined' ? SITE_CONFIG : {}, " +
      "apps: typeof APPS_DATA !== 'undefined' ? APPS_DATA : [], " +
      "news: typeof NEWS_DATA !== 'undefined' ? NEWS_DATA : [], " +
      "faqs: typeof FAQ_DATA !== 'undefined' ? FAQ_DATA : [] };"
    );
    return normalizeState(runner());
  }

  /* ==================== GITHUB API (LOAD & 1-CLICK PUBLISH) ==================== */
  async function fetchFromGitHub() {
    saveGhConfigSilent();
    if (!ghConfig.owner || !ghConfig.repo) {
      showToast("Pehle GitHub Publish tab mein Username aur Repo daalein", "error");
      switchTab("publish");
      return;
    }

    const url =
      "https://api.github.com/repos/" +
      encodeURIComponent(ghConfig.owner) + "/" +
      encodeURIComponent(ghConfig.repo) + "/contents/" +
      ghConfig.path + "?ref=" + encodeURIComponent(ghConfig.branch);

    const headers = { Accept: "application/vnd.github+json" };
    if (ghConfig.token) {
      headers.Authorization = "Bearer " + ghConfig.token;
    }

    try {
      showToast("GitHub se live data.js load ho raha hai...");
      const res = await fetch(url, { headers: headers, cache: "no-store" });
      if (!res.ok) {
        throw new Error("GitHub Error " + res.status + " (Repo ya Token check karein)");
      }
      const data = await res.json();
      currentFileSha = data.sha;
      const decoded = base64ToUtf8(data.content);
      state = parseDataJsFile(decoded);
      hasUnsaved = false;
      saveLocalDraft(false);
      renderAll();
      showToast("Live website data load ho gaya!", "success");
    } catch (err) {
      showToast(err.message || "Load fail ho gaya", "error");
    }
  }

  async function publishToGitHub() {
    saveGhConfigSilent();
    if (!ghConfig.token) {
      showToast("Publish ke liye pehle GitHub Token daalein", "error");
      switchTab("publish");
      return;
    }

    const apiBase =
      "https://api.github.com/repos/" +
      encodeURIComponent(ghConfig.owner) + "/" +
      encodeURIComponent(ghConfig.repo) + "/contents/" +
      ghConfig.path;

    const headers = {
      Accept: "application/vnd.github+json",
      Authorization: "Bearer " + ghConfig.token,
      "Content-Type": "application/json"
    };

    setPublishButtonsDisabled(true);

    try {
      showToast("Website par publish ho raha hai...");

      // Fresh SHA fetch taaki conflict error na aaye
      const getRes = await fetch(apiBase + "?ref=" + encodeURIComponent(ghConfig.branch), {
        headers: headers,
        cache: "no-store"
      });
      if (getRes.ok) {
        const existing = await getRes.json();
        currentFileSha = existing.sha;
      } else if (getRes.status === 404) {
        currentFileSha = null;
      } else {
        throw new Error("GitHub auth error (" + getRes.status + "). Token permission check karein.");
      }

      const contentText = buildDataJsFile();
      const payload = {
        message: "Update data.js via YonoRummyOne Admin Panel",
        content: utf8ToBase64(contentText),
        branch: ghConfig.branch
      };
      if (currentFileSha) payload.sha = currentFileSha;

      const putRes = await fetch(apiBase, {
        method: "PUT",
        headers: headers,
        body: JSON.stringify(payload)
      });

      if (!putRes.ok) {
        const errBody = await putRes.json().catch(function () { return {}; });
        throw new Error(errBody.message || "Publish fail (" + putRes.status + ")");
      }

      const putData = await putRes.json();
      currentFileSha = putData.content ? putData.content.sha : null;
      hasUnsaved = false;
      saveLocalDraft(false);
      updateSyncUI();
      showToast("Published! 30-60 sec mein live site update ho jayegi.", "success");
    } catch (err) {
      showToast(err.message || "Publish fail ho gaya", "error");
    } finally {
      setPublishButtonsDisabled(false);
    }
  }

  function setPublishButtonsDisabled(disabled) {
    ["topPublishBtn", "barPublishBtn", "publishGhBtn"].forEach(function (id) {
      const btn = document.getElementById(id);
      if (btn) btn.disabled = disabled;
    });
  }

  function saveGhConfigSilent() {
    const ownerEl = document.getElementById("ghOwner");
    if (!ownerEl) return;
    ghConfig.owner = ownerEl.value.trim() || ghConfig.owner;
    ghConfig.repo = document.getElementById("ghRepo").value.trim() || ghConfig.repo;
    ghConfig.branch = document.getElementById("ghBranch").value.trim() || ghConfig.branch;
    ghConfig.path = document.getElementById("ghPath").value.trim() || ghConfig.path;
    ghConfig.token = document.getElementById("ghToken").value.trim();
    localStorage.setItem(GH_CFG_KEY, JSON.stringify(ghConfig));
  }

  /* ==================== TAB NAVIGATION ==================== */
  function switchTab(tabName) {
    document.querySelectorAll(".tab-btn").forEach(function (b) {
      b.classList.toggle("active", b.getAttribute("data-tab") === tabName);
    });
    document.querySelectorAll(".panel").forEach(function (p) {
      p.classList.toggle("active", p.id === "panel-" + tabName);
    });
  }

  /* ==================== APPS RENDER & EDITOR ==================== */
  function renderAppsList() {
    const container = document.getElementById("adminAppsList");
    const q = (document.getElementById("adminAppSearch").value || "").trim().toLowerCase();

    const rows = state.apps
      .map(function (app, index) { return { app: app, index: index }; })
      .filter(function (entry) {
        if (!q) return true;
        return entry.app.name.toLowerCase().includes(q) || entry.app.id.toLowerCase().includes(q);
      });

    if (rows.length === 0) {
      container.innerHTML = '<div class="empty-note">Koi app nahi mila. Neeche form se naya app add karein.</div>';
      return;
    }

    container.innerHTML = rows.map(function (entry) {
      const a = entry.app;
      const i = entry.index;
      const hasSeo = a.metaTitle && a.metaDescription;
      const hasHtml = a.htmlBody && a.htmlBody.trim() !== "";
      const hasDanger = a.dangerAlert && a.dangerAlert.trim() !== "";
      const hasTips = Array.isArray(a.winningTips) && a.winningTips.length > 0;
      const faqLen = Array.isArray(a.faqs) ? a.faqs.length : 0;

      return (
        '<div class="list-row">' +
          '<div class="list-row-info">' +
            '<div class="list-row-title">' +
              '<span>' + escapeHtml(a.name) + '</span>' +
              '<span class="pill">' + escapeHtml(a.version || "v1.0") + '</span>' +
              (hasSeo ? '<span class="pill pill-green">SEO</span>' : '') +
              (hasHtml ? '<span class="pill">HTML</span>' : '') +
              (hasDanger ? '<span class="pill pill-red">Alert</span>' : '') +
              (hasTips ? '<span class="pill pill-green">Tips</span>' : '') +
              (faqLen > 0 ? '<span class="pill">' + faqLen + ' FAQs</span>' : '') +
            '</div>' +
            '<div class="list-row-sub">/' + escapeHtml(a.id) + ' • Bonus: ' + escapeHtml(a.bonus || "-") + ' • ' + escapeHtml(a.updatedAt || "Today") + '</div>' +
          '</div>' +
          '<div class="row-actions">' +
            '<button type="button" class="btn btn-outline btn-sm" data-app-move="up" data-idx="' + i + '" title="Move Up">&uarr;</button>' +
            '<button type="button" class="btn btn-outline btn-sm" data-app-move="down" data-idx="' + i + '" title="Move Down">&darr;</button>' +
            '<button type="button" class="btn btn-primary btn-sm" data-app-edit="' + i + '">Edit</button>' +
            '<button type="button" class="btn btn-danger-outline btn-sm" data-app-del="' + i + '">Delete</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  function renderAppFaqRows() {
    const list = document.getElementById("appFaqEditorList");
    document.getElementById("appFaqCount").textContent = workingAppFaqs.length;

    if (workingAppFaqs.length === 0) {
      list.innerHTML = '<div class="empty-note">Abhi is app ke liye koi FAQ nahi hai. Neeche button se add karein.</div>';
      return;
    }

    list.innerHTML = workingAppFaqs.map(function (faq, idx) {
      return (
        '<div class="faq-row" data-app-faq-idx="' + idx + '">' +
          '<div class="faq-row-head">' +
            '<span>FAQ #' + (idx + 1) + '</span>' +
            '<button type="button" class="btn btn-danger-outline btn-sm" data-remove-app-faq="' + idx + '">Remove</button>' +
          '</div>' +
          '<div class="field">' +
            '<label>Question</label>' +
            '<input type="text" class="input app-faq-q" value="' + escapeHtml(faq.q) + '" placeholder="Sawal likhein...">' +
          '</div>' +
          '<div class="field">' +
            '<label>Answer</label>' +
            '<textarea class="textarea app-faq-a" rows="2" placeholder="Jawab likhein...">' + escapeHtml(faq.a) + '</textarea>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  function syncWorkingAppFaqsFromDom() {
    const rows = document.querySelectorAll("#appFaqEditorList .faq-row");
    workingAppFaqs = Array.from(rows).map(function (row) {
      return {
        q: row.querySelector(".app-faq-q").value.trim(),
        a: row.querySelector(".app-faq-a").value.trim()
      };
    });
  }

  function resetAppForm() {
    document.getElementById("appForm").reset();
    document.getElementById("appEditIndex").value = "-1";
    document.getElementById("appFormTitle").textContent = "Add New App";
    document.getElementById("saveAppBtn").textContent = "Save App to Draft";
    document.getElementById("appUpdatedAt").value = "Today";
    document.getElementById("appMinWithdraw").value = "₹100";
    document.getElementById("appDangerTitle").value = "Important Risk Warning";
    document.getElementById("appTipsTitle").value = "Winning Tips & Smart Rules";
    document.getElementById("htmlPreviewBox").classList.add("hidden");
    workingAppFaqs = [];
    renderAppFaqRows();
    updateSeoCounters();
    updateIconPreview();
  }

  function loadAppIntoForm(idx) {
    const a = state.apps[idx];
    if (!a) return;
    document.getElementById("appEditIndex").value = String(idx);
    document.getElementById("appFormTitle").textContent = "Editing: " + a.name;
    document.getElementById("saveAppBtn").textContent = "Update App in Draft";

    document.getElementById("appName").value = a.name || "";
    document.getElementById("appId").value = a.id || "";
    document.getElementById("appCategory").value = a.category || "top";
    document.getElementById("appTag").value = a.tag || "";
    document.getElementById("appUpdatedAt").value = a.updatedAt || "Today";
    document.getElementById("appVersion").value = a.version || "";
    document.getElementById("appSize").value = a.size || "";
    document.getElementById("appBonus").value = a.bonus || "";
    document.getElementById("appMinWithdraw").value = a.minWithdraw || "₹100";
    document.getElementById("appDownloadUrl").value = a.downloadUrl || "";
    document.getElementById("appIcon").value = a.icon || "";
    document.getElementById("appSummary").value = a.summary || "";
    document.getElementById("appHighlights").value = arrayToLines(a.highlights);

    document.getElementById("appMetaTitle").value = a.metaTitle || "";
    document.getElementById("appMetaDesc").value = a.metaDescription || "";
    document.getElementById("appMetaKeywords").value = a.metaKeywords || "";
    document.getElementById("appHtmlBody").value = a.htmlBody || "";

    document.getElementById("appDangerTitle").value = a.dangerTitle || "Important Risk Warning";
    document.getElementById("appDangerAlert").value = a.dangerAlert || "";
    document.getElementById("appTipsTitle").value = a.tipsTitle || "Winning Tips & Smart Rules";
    document.getElementById("appWinningTips").value = arrayToLines(a.winningTips);

    workingAppFaqs = Array.isArray(a.faqs) ? clone(a.faqs) : [];
    renderAppFaqRows();
    updateSeoCounters();
    updateIconPreview();
    document.getElementById("appForm").scrollIntoView({ behavior: "smooth" });
  }

  function updateSeoCounters() {
    const titleLen = document.getElementById("appMetaTitle").value.length;
    const descLen = document.getElementById("appMetaDesc").value.length;
    const tEl = document.getElementById("metaTitleCount");
    const dEl = document.getElementById("metaDescCount");
    tEl.textContent = titleLen + " / 60";
    tEl.classList.toggle("over", titleLen > 60);
    dEl.textContent = descLen + " / 160";
    dEl.classList.toggle("over", descLen > 160);
  }

  function updateIconPreview() {
    const box = document.getElementById("appIconPreview");
    const url = document.getElementById("appIcon").value.trim();
    if (url && (url.startsWith("https://") || url.startsWith("http://"))) {
      box.innerHTML = '<img src="' + escapeHtml(url) + '" alt="icon" onerror="this.parentElement.textContent=\'ERR\'">';
    } else if (url) {
      box.textContent = "PATH";
    } else {
      box.textContent = "IMG";
    }
  }

  /* ==================== NEWS RENDER & EDITOR ==================== */
  function renderNewsList() {
    const container = document.getElementById("adminNewsList");
    if (state.news.length === 0) {
      container.innerHTML = '<div class="empty-note">Abhi koi news post nahi hai.</div>';
      return;
    }

    container.innerHTML = state.news.map(function (item, idx) {
      return (
        '<div class="list-row">' +
          '<div class="list-row-info">' +
            '<div class="list-row-title">' +
              '<span>' + escapeHtml(item.title) + '</span>' +
              '<span class="pill">' + escapeHtml(item.tag) + '</span>' +
              (item.image ? '<span class="pill pill-green">Photo</span>' : '') +
            '</div>' +
            '<div class="list-row-sub">' + escapeHtml(item.date) + '</div>' +
          '</div>' +
          '<div class="row-actions">' +
            '<button type="button" class="btn btn-primary btn-sm" data-news-edit="' + idx + '">Edit</button>' +
            '<button type="button" class="btn btn-danger-outline btn-sm" data-news-del="' + idx + '">Delete</button>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  function resetNewsForm() {
    document.getElementById("newsForm").reset();
    document.getElementById("newsEditIndex").value = "-1";
    document.getElementById("newsFormTitle").textContent = "Add News Post";
    document.getElementById("newsTag").value = "App Update";
    const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
    document.getElementById("newsDate").value = today;
  }

  function loadNewsIntoForm(idx) {
    const n = state.news[idx];
    if (!n) return;
    document.getElementById("newsEditIndex").value = String(idx);
    document.getElementById("newsFormTitle").textContent = "Editing News";
    document.getElementById("newsTag").value = n.tag || "";
    document.getElementById("newsDate").value = n.date || "";
    document.getElementById("newsTitle").value = n.title || "";
    document.getElementById("newsImage").value = n.image || "";
    document.getElementById("newsImageAlt").value = n.imageAlt || "";
    document.getElementById("newsExcerpt").value = n.excerpt || "";
    document.getElementById("newsContent").value = n.content || "";
    document.getElementById("newsForm").scrollIntoView({ behavior: "smooth" });
  }

  /* ==================== SITE CONFIG & SITE FAQS ==================== */
  function renderSiteConfigForm() {
    const c = state.siteConfig;
    const b = c.banner || {};
    document.getElementById("cfgBrandName").value = c.brandName || "";
    document.getElementById("cfgBrandShort").value = c.brandShort || "";
    document.getElementById("cfgEmail").value = c.contactEmail || "";
    document.getElementById("cfgTagline").value = c.tagline || "";
    document.getElementById("cfgMetaTitle").value = c.metaTitle || "";
    document.getElementById("cfgMetaDesc").value = c.metaDescription || "";
    document.getElementById("cfgMetaKeywords").value = c.metaKeywords || "";
    document.getElementById("cfgBannerImage").value = b.imageUrl || "";
    document.getElementById("cfgBannerLink").value = b.linkUrl || "#apps";
    document.getElementById("cfgBannerBadge").value = b.badge || "";
    document.getElementById("cfgBannerBtn").value = b.buttonText || "";
    document.getElementById("cfgBannerTitle").value = b.title || "";
    document.getElementById("cfgBannerSub").value = b.subtitle || "";
    document.getElementById("cfgBannerMeta").value = b.metaText || "";
  }

  function renderSiteFaqs() {
    const list = document.getElementById("siteFaqEditorList");
    if (state.faqs.length === 0) {
      list.innerHTML = '<div class="empty-note">Koi homepage FAQ nahi hai. Upar + Add FAQ par tap karein.</div>';
      return;
    }

    list.innerHTML = state.faqs.map(function (faq, idx) {
      return (
        '<div class="faq-row">' +
          '<div class="faq-row-head">' +
            '<span>Homepage FAQ #' + (idx + 1) + '</span>' +
            '<button type="button" class="btn btn-danger-outline btn-sm" data-remove-site-faq="' + idx + '">Remove</button>' +
          '</div>' +
          '<div class="field">' +
            '<label>Question</label>' +
            '<input type="text" class="input site-faq-q" value="' + escapeHtml(faq.q) + '">' +
          '</div>' +
          '<div class="field">' +
            '<label>Answer</label>' +
            '<textarea class="textarea site-faq-a" rows="2">' + escapeHtml(faq.a) + '</textarea>' +
          '</div>' +
        '</div>'
      );
    }).join("");
  }

  function renderGhForm() {
    document.getElementById("ghOwner").value = ghConfig.owner;
    document.getElementById("ghRepo").value = ghConfig.repo;
    document.getElementById("ghBranch").value = ghConfig.branch;
    document.getElementById("ghPath").value = ghConfig.path;
    document.getElementById("ghToken").value = ghConfig.token;
  }

  function renderAll() {
    renderAppsList();
    renderNewsList();
    renderSiteConfigForm();
    renderSiteFaqs();
    renderGhForm();
    updateSyncUI();
  }

  /* ==================== INIT & EVENTS ==================== */
  function init() {
    renderAll();
    resetAppForm();
    resetNewsForm();

    /* Tab switching */
    document.querySelector(".tab-bar").addEventListener("click", function (e) {
      const btn = e.target.closest(".tab-btn");
      if (!btn) return;
      switchTab(btn.getAttribute("data-tab"));
    });

    /* Auto-slug when typing new app name */
    document.getElementById("appName").addEventListener("input", function (e) {
      if (document.getElementById("appEditIndex").value === "-1") {
        document.getElementById("appId").value = slugify(e.target.value);
      }
    });

    document.getElementById("appMetaTitle").addEventListener("input", updateSeoCounters);
    document.getElementById("appMetaDesc").addEventListener("input", updateSeoCounters);
    document.getElementById("appIcon").addEventListener("input", updateIconPreview);
    document.getElementById("adminAppSearch").addEventListener("input", renderAppsList);

    /* Quick HTML snippet buttons */
    document.querySelector(".html-toolbar").addEventListener("click", function (e) {
      const chip = e.target.closest("[data-insert]");
      if (chip) {
        const type = chip.getAttribute("data-insert");
        const box = document.getElementById("appHtmlBody");
        const snippets = {
          h2: "\n<h2>Section Heading</h2>\n",
          p: "\n<p>Yahan apna paragraph likhein...</p>\n",
          ul: "\n<ul>\n  <li>Point 1</li>\n  <li>Point 2</li>\n</ul>\n",
          strong: "<strong>Important text</strong>"
        };
        box.value = box.value + (snippets[type] || "");
        box.focus();
        return;
      }

      if (e.target.id === "toggleHtmlPreviewBtn") {
        const preview = document.getElementById("htmlPreviewBox");
        const showing = !preview.classList.contains("hidden");
        if (showing) {
          preview.classList.add("hidden");
        } else {
          preview.innerHTML = document.getElementById("appHtmlBody").value || "<p>HTML body abhi khali hai.</p>";
          preview.classList.remove("hidden");
        }
      }
    });

    /* App FAQ add/remove */
    document.getElementById("addAppFaqBtn").addEventListener("click", function () {
      syncWorkingAppFaqsFromDom();
      workingAppFaqs.push({ q: "", a: "" });
      renderAppFaqRows();
    });

    document.getElementById("appFaqEditorList").addEventListener("click", function (e) {
      const rm = e.target.closest("[data-remove-app-faq]");
      if (!rm) return;
      syncWorkingAppFaqsFromDom();
      workingAppFaqs.splice(Number(rm.getAttribute("data-remove-app-faq")), 1);
      renderAppFaqRows();
    });

    /* App Form submit */
    document.getElementById("appForm").addEventListener("submit", function (e) {
      e.preventDefault();
      syncWorkingAppFaqsFromDom();

      const name = document.getElementById("appName").value.trim();
      const rawId = document.getElementById("appId").value.trim();
      const id = slugify(rawId || name);
      if (!name || !id) {
        showToast("App Name aur Slug zaroori hai", "error");
        return;
      }

      const appObj = {
        id: id,
        name: name,
        tag: document.getElementById("appTag").value.trim() || "Top Rated",
        category: document.getElementById("appCategory").value,
        icon: document.getElementById("appIcon").value.trim(),
        version: document.getElementById("appVersion").value.trim() || "v1.0",
        size: document.getElementById("appSize").value.trim() || "50 MB",
        bonus: document.getElementById("appBonus").value.trim() || "₹50",
        minWithdraw: document.getElementById("appMinWithdraw").value.trim() || "₹100",
        updatedAt: document.getElementById("appUpdatedAt").value.trim() || "Today",
        downloadUrl: document.getElementById("appDownloadUrl").value.trim(),
        summary: document.getElementById("appSummary").value.trim(),
        highlights: linesToArray(document.getElementById("appHighlights").value),
        metaTitle: document.getElementById("appMetaTitle").value.trim(),
        metaDescription: document.getElementById("appMetaDesc").value.trim(),
        metaKeywords: document.getElementById("appMetaKeywords").value.trim(),
        htmlBody: document.getElementById("appHtmlBody").value.trim(),
        dangerTitle: document.getElementById("appDangerTitle").value.trim() || "Important Risk Warning",
        dangerAlert: document.getElementById("appDangerAlert").value.trim(),
        tipsTitle: document.getElementById("appTipsTitle").value.trim() || "Winning Tips & Smart Rules",
        winningTips: linesToArray(document.getElementById("appWinningTips").value),
        faqs: workingAppFaqs.filter(function (f) { return f.q && f.a; })
      };

      const editIdx = Number(document.getElementById("appEditIndex").value);
      if (editIdx >= 0 && editIdx < state.apps.length) {
        state.apps[editIdx] = appObj;
        showToast(name + " draft mein update ho gaya", "success");
      } else {
        state.apps.unshift(appObj);
        showToast(name + " draft mein add ho gaya", "success");
      }

      saveLocalDraft(true);
      renderAppsList();
      resetAppForm();
    });

    document.getElementById("newAppBtn").addEventListener("click", function () {
      resetAppForm();
      document.getElementById("appForm").scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("resetAppFormBtn").addEventListener("click", resetAppForm);

    /* App list actions */
    document.getElementById("adminAppsList").addEventListener("click", function (e) {
      const editBtn = e.target.closest("[data-app-edit]");
      if (editBtn) {
        loadAppIntoForm(Number(editBtn.getAttribute("data-app-edit")));
        return;
      }

      const delBtn = e.target.closest("[data-app-del]");
      if (delBtn) {
        const idx = Number(delBtn.getAttribute("data-app-del"));
        if (!confirm("Is app ko delete karein?")) return;
        state.apps.splice(idx, 1);
        saveLocalDraft(true);
        renderAppsList();
        resetAppForm();
        showToast("App draft se delete ho gaya");
        return;
      }

      const moveBtn = e.target.closest("[data-app-move]");
      if (moveBtn) {
        const dir = moveBtn.getAttribute("data-app-move");
        const idx = Number(moveBtn.getAttribute("data-idx"));
        const target = dir === "up" ? idx - 1 : idx + 1;
        if (target < 0 || target >= state.apps.length) return;
        const temp = state.apps[idx];
        state.apps[idx] = state.apps[target];
        state.apps[target] = temp;
        saveLocalDraft(true);
        renderAppsList();
      }
    });

    /* News events */
    document.getElementById("newNewsBtn").addEventListener("click", function () {
      resetNewsForm();
      document.getElementById("newsForm").scrollIntoView({ behavior: "smooth" });
    });
    document.getElementById("resetNewsFormBtn").addEventListener("click", resetNewsForm);

    document.getElementById("newsForm").addEventListener("submit", function (e) {
      e.preventDefault();
      const title = document.getElementById("newsTitle").value.trim();
      const item = {
        id: "news-" + Date.now(),
        tag: document.getElementById("newsTag").value.trim() || "Update",
        date: document.getElementById("newsDate").value.trim() || "Today",
        image: document.getElementById("newsImage").value.trim(),
        imageAlt: document.getElementById("newsImageAlt").value.trim() || title,
        title: title,
        excerpt: document.getElementById("newsExcerpt").value.trim(),
        content: document.getElementById("newsContent").value.trim()
      };

      const editIdx = Number(document.getElementById("newsEditIndex").value);
      if (editIdx >= 0 && editIdx < state.news.length) {
        item.id = state.news[editIdx].id || item.id;
        state.news[editIdx] = item;
        showToast("News draft mein update ho gayi", "success");
      } else {
        state.news.unshift(item);
        showToast("News draft mein add ho gayi", "success");
      }

      saveLocalDraft(true);
      renderNewsList();
      resetNewsForm();
    });

    document.getElementById("adminNewsList").addEventListener("click", function (e) {
      const editBtn = e.target.closest("[data-news-edit]");
      if (editBtn) {
        loadNewsIntoForm(Number(editBtn.getAttribute("data-news-edit")));
        return;
      }
      const delBtn = e.target.closest("[data-news-del]");
      if (delBtn) {
        const idx = Number(delBtn.getAttribute("data-news-del"));
        if (!confirm("Is news post ko delete karein?")) return;
        state.news.splice(idx, 1);
        saveLocalDraft(true);
        renderNewsList();
        showToast("News delete ho gayi");
      }
    });

    /* Site Config form */
    document.getElementById("siteConfigForm").addEventListener("submit", function (e) {
      e.preventDefault();
      state.siteConfig = {
        brandName: document.getElementById("cfgBrandName").value.trim() || "YonoRummyOne",
        brandShort: document.getElementById("cfgBrandShort").value.trim() || "YR",
        tagline: document.getElementById("cfgTagline").value.trim(),
        contactEmail: document.getElementById("cfgEmail").value.trim(),
        metaTitle: document.getElementById("cfgMetaTitle").value.trim(),
        metaDescription: document.getElementById("cfgMetaDesc").value.trim(),
        metaKeywords: document.getElementById("cfgMetaKeywords").value.trim(),
        banner: {
          imageUrl: document.getElementById("cfgBannerImage").value.trim(),
          imageAlt: (document.getElementById("cfgBrandName").value.trim() || "YonoRummyOne") + " Banner",
          linkUrl: document.getElementById("cfgBannerLink").value.trim() || "#apps",
          badge: document.getElementById("cfgBannerBadge").value.trim(),
          title: document.getElementById("cfgBannerTitle").value.trim(),
          subtitle: document.getElementById("cfgBannerSub").value.trim(),
          buttonText: document.getElementById("cfgBannerBtn").value.trim(),
          metaText: document.getElementById("cfgBannerMeta").value.trim()
        }
      };
      saveLocalDraft(true);
      showToast("Banner & Site SEO draft mein save ho gaya", "success");
    });

    /* Site FAQs */
    document.getElementById("addSiteFaqBtn").addEventListener("click", function () {
      state.faqs.push({ q: "", a: "" });
      renderSiteFaqs();
    });

    document.getElementById("siteFaqEditorList").addEventListener("click", function (e) {
      const rm = e.target.closest("[data-remove-site-faq]");
      if (!rm) return;
      state.faqs.splice(Number(rm.getAttribute("data-remove-site-faq")), 1);
      renderSiteFaqs();
    });

    document.getElementById("saveSiteFaqsBtn").addEventListener("click", function () {
      const rows = document.querySelectorAll("#siteFaqEditorList .faq-row");
      state.faqs = Array.from(rows)
        .map(function (row) {
          return {
            q: row.querySelector(".site-faq-q").value.trim(),
            a: row.querySelector(".site-faq-a").value.trim()
          };
        })
        .filter(function (f) { return f.q && f.a; });
      saveLocalDraft(true);
      renderSiteFaqs();
      showToast("Homepage FAQs draft mein save ho gaye", "success");
    });

    /* Publish & Backup actions */
    document.getElementById("saveGhConfigBtn").addEventListener("click", saveGhConfig);
    document.getElementById("loadGitHubBtn").addEventListener("click", fetchFromGitHub);
    document.getElementById("pullGhBtn").addEventListener("click", fetchFromGitHub);
    document.getElementById("topPublishBtn").addEventListener("click", publishToGitHub);
    document.getElementById("barPublishBtn").addEventListener("click", publishToGitHub);
    document.getElementById("publishGhBtn").addEventListener("click", publishToGitHub);

    document.getElementById("downloadDataBtn").addEventListener("click", function () {
      const blob = new Blob([buildDataJsFile()], { type: "application/javascript;charset=utf-8" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "data.js";
      a.click();
      URL.revokeObjectURL(a.href);
      showToast("data.js download ho gayi", "success");
    });

    document.getElementById("copyDataBtn").addEventListener("click", function () {
      navigator.clipboard.writeText(buildDataJsFile()).then(function () {
        showToast("data.js code copy ho gaya", "success");
      }).catch(function () {
        showToast("Copy nahi ho paya, Download button use karein", "error");
      });
    });

    document.getElementById("resetDraftBtn").addEventListener("click", function () {
      if (!confirm("Local draft reset karke default par le aayein?")) return;
      localStorage.removeItem(DRAFT_KEY);
      state = clone(DEFAULT_STATE);
      hasUnsaved = false;
      renderAll();
      resetAppForm();
      resetNewsForm();
      showToast("Local draft reset ho gaya");
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
