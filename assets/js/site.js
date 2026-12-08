/* Daniel Herrarte — portfolio interactions
   Language switch, handshake panel, scroll reveal, scrollspy, clock. */

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var copy = {
    en: {
      title: "Daniel Herrarte — Local-first developer",
      description: "Daniel Herrarte is a self-taught, local-first developer in Guatemala City. Python, JavaScript, local language models, and restored game servers.",
      ogDescription: "Small tools that run on your own machine — and dead game servers, brought back online.",
      locale: "en_US"
    },
    es: {
      title: "Daniel Herrarte — Desarrollador local-first",
      description: "Daniel Herrarte es un desarrollador autodidacta local-first en Ciudad de Guatemala. Python, JavaScript, modelos locales y servidores de juego restaurados.",
      ogDescription: "Herramientas pequeñas que corren en tu propia máquina — y servidores de juego muertos, de vuelta en línea.",
      locale: "es_GT"
    }
  };

  function setMeta(selector, value) {
    var el = document.querySelector(selector);
    if (el && value) el.setAttribute("content", value);
  }

  function applyLanguage(lang, persist) {
    if (lang !== "es") lang = "en";
    root.lang = lang;

    document.querySelectorAll("[data-set-lang]").forEach(function (button) {
      var active = button.getAttribute("data-set-lang") === lang;
      button.setAttribute("aria-current", active ? "true" : "false");
    });

    var strings = copy[lang];
    document.title = strings.title;
    setMeta('meta[name="description"]', strings.description);
    setMeta('meta[property="og:title"]', strings.title);
    setMeta('meta[property="og:description"]', strings.ogDescription);
    setMeta('meta[property="og:locale"]', strings.locale);
    setMeta('meta[name="twitter:title"]', strings.title);
    setMeta('meta[name="twitter:description"]', strings.ogDescription);

    var cv = lang === "es"
      ? "assets/cv/Daniel_Herrarte_CV_ES.pdf"
      : "assets/cv/Daniel_Herrarte_CV_EN.pdf";
    document.querySelectorAll("[data-cv]").forEach(function (link) {
      link.setAttribute("href", cv);
    });

    if (!persist) return;

    try { localStorage.setItem("lang", lang); } catch (e) {}

    try {
      var url = new URL(window.location.href);
      if (lang === "es") url.searchParams.set("lang", "es");
      else url.searchParams.delete("lang");
      window.history.replaceState(null, "", url);
    } catch (e) {}
  }

  applyLanguage(root.lang, false);

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-set-lang]");
    if (!button) return;
    applyLanguage(button.getAttribute("data-set-lang"), true);
  });

  /* Dark mode toggle, next to the language selector. */
  var themeToggle = document.querySelector("[data-theme-toggle]");

  function applyTheme(theme, persist) {
    var isDark = theme === "dark";
    root.dataset.theme = isDark ? "dark" : "light";

    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", isDark ? "true" : "false");
      themeToggle.setAttribute("aria-label", isDark ? "Light mode" : "Dark mode");
    }

    if (persist) {
      try { localStorage.setItem("theme", theme); } catch (e) {}
    }

    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", isDark ? "#020d05" : "#E9F4EA");
  }

  var storedTheme = null;
  try { storedTheme = localStorage.getItem("theme"); } catch (e) {}
  var prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme((storedTheme === "dark" || storedTheme === "light")
    ? storedTheme
    : (prefersDark ? "dark" : "light"), false);

  document.addEventListener("click", function (event) {
    var button = event.target.closest("[data-theme-toggle]");
    if (!button) return;
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
  });

  /* Handshake panel: play once per session, replayable. */
  var panel = document.querySelector(".handshake");
  if (panel) {
    var replay = panel.querySelector(".replay");
    var played = false;

    try { played = sessionStorage.getItem("handshakePlayed") === "1"; } catch (e) {}

    function runHandshake() {
      panel.classList.remove("is-live");
      void panel.offsetWidth;
      panel.classList.add("is-live");
      try { sessionStorage.setItem("handshakePlayed", "1"); } catch (e) {}
    }

    if (reduceMotion || played) {
      panel.classList.add("is-live");
    } else {
      window.setTimeout(runHandshake, 650);
    }

    if (replay) {
      replay.addEventListener("click", runHandshake);
    }
  }

  /* Scroll reveal. Enable the hiding class only when observation is possible. */
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!reduceMotion && "IntersectionObserver" in window && revealItems.length) {
    root.classList.add("reveal-enabled");

    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });

    revealItems.forEach(function (item) { revealObserver.observe(item); });
  }

  /* Scrollspy for both navigation sets. */
  var navLinks = Array.prototype.slice.call(
    document.querySelectorAll(".site-nav a[href^='#'], .nav-mobile nav a[href^='#']")
  );

  if ("IntersectionObserver" in window && navLinks.length) {
    var sections = [];
    var byId = {};

    navLinks.forEach(function (link) {
      var id = link.getAttribute("href").slice(1);
      var section = document.getElementById(id);
      if (section && !byId[id]) {
        byId[id] = [];
        sections.push(section);
      }
      if (byId[id]) byId[id].push(link);
    });

    function setActive(id) {
      navLinks.forEach(function (link) {
        if (link.getAttribute("href") === "#" + id) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.id);
      });
    }, { rootMargin: "-38% 0px -54% 0px", threshold: 0 });

    sections.forEach(function (section) { spy.observe(section); });
  }

  /* Mobile menu: close on link click, outside click, and Escape. */
  var mobileMenu = document.querySelector(".nav-mobile");
  if (mobileMenu) {
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { mobileMenu.open = false; });
    });

    document.addEventListener("click", function (event) {
      if (mobileMenu.open && !mobileMenu.contains(event.target)) {
        mobileMenu.open = false;
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && mobileMenu.open) {
        mobileMenu.open = false;
        var summary = mobileMenu.querySelector("summary");
        if (summary) summary.focus();
      }
    });
  }

  /* Local time in Guatemala City. */
  var clock = document.querySelector("[data-clock]");
  if (clock && window.Intl) {
    var formatter = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "America/Guatemala"
    });

    function updateClock() { clock.textContent = formatter.format(new Date()); }

    updateClock();
    window.setInterval(updateClock, 30000);
  }
})();
