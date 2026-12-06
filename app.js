(function () {
  "use strict";

  const data = window.QBING_DATA || { categories: [], links: [] };
  const links = Array.isArray(data.links) ? data.links : [];
  const categories = Array.isArray(data.categories) ? data.categories : [];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");

  const businessGrid = document.getElementById("businessGrid");
  const linkGrid = document.getElementById("linkGrid");
  const categoryFilters = document.getElementById("categoryFilters");
  const navSearch = document.getElementById("navSearch");
  const searchClear = document.getElementById("searchClear");
  const resultCount = document.getElementById("resultCount");
  const emptyState = document.getElementById("emptyState");
  const resetFilters = document.getElementById("resetFilters");
  const toast = document.getElementById("toast");

  let activeCategory = "all";
  let toastTimer = null;

  function escapeHTML(value) {
    return String(value == null ? "" : value).replace(/[&<>'"]/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;"
      }[character];
    });
  }

  function safeURL(value) {
    const url = String(value || "");
    return /^(https:\/\/|mailto:)/i.test(url) ? escapeHTML(url) : "#";
  }

  function icon(name, className) {
    return '<svg class="icon' + (className ? " " + className : "") + '" aria-hidden="true"><use href="#icon-' + escapeHTML(name || "globe") + '"></use></svg>';
  }

  function externalAttributes(url) {
    return String(url).indexOf("https://") === 0 ? ' target="_blank" rel="noopener noreferrer"' : "";
  }

  function businessVisual(item) {
    if (item.id === "shop") {
      return `
        <div class="mini-window" aria-hidden="true">
          <div class="mini-window-bar">
            <i class="window-dot"></i><i class="window-dot"></i><i class="window-dot"></i>
            <span>QBING / STORE</span>
          </div>
          <div class="store-preview">
            <div class="preview-product">
              <span class="preview-product-icon">${icon("bag")}</span>
              <span class="preview-lines"><i></i><i></i></span>
            </div>
            <div class="preview-product">
              <span class="preview-product-icon">${icon("grid")}</span>
              <span class="preview-lines"><i></i><i></i></span>
            </div>
            <div class="preview-order"><span>READY TO EXPLORE</span><strong>•••• 8888</strong><b>→</b></div>
          </div>
        </div>
        <span class="visual-float-tag" aria-hidden="true">${icon("sparkles")} FIND SOMETHING NEW</span>`;
    }

    return `
      <div class="mini-window" aria-hidden="true">
        <div class="mini-window-bar">
          <i class="window-dot"></i><i class="window-dot"></i><i class="window-dot"></i>
          <span>QBING / AI GATEWAY</span>
        </div>
        <div class="code-preview">
          <div class="code-line"><span class="code-key">const</span>&nbsp;<span class="code-name">possibility</span>&nbsp;=&nbsp;<span class="code-key">await</span>&nbsp;connect({</div>
          <div class="code-line code-indent"><span class="code-muted">model:</span>&nbsp;<span class="code-string">"your-imagination"</span>,</div>
          <div class="code-line code-indent"><span class="code-muted">idea:</span>&nbsp;<span class="code-string">"make-it-real"</span></div>
          <div class="code-line">});</div>
          <div class="api-response"><i></i> READY TO CREATE</div>
        </div>
      </div>
      <span class="visual-float-tag" aria-hidden="true">${icon("code")} POWER YOUR IDEAS</span>`;
  }

  function renderBusinesses() {
    const businesses = links.filter(function (item) {
      return item.featured;
    });

    businessGrid.innerHTML = businesses.map(function (item, index) {
      return `
        <div class="business-item reveal" style="--delay:${index * 110}ms">
          <article class="business-card business-card--${escapeHTML(item.theme || "blue")}" data-tilt>
            <div class="business-top">
              <span class="business-number">${escapeHTML(item.number || String(index + 1).padStart(2, "0"))} / ${escapeHTML(item.eyebrow || "SERVICE")}</span>
              <span class="business-domain">
                <span>${escapeHTML(item.domain)}</span>
                <button class="copy-button" type="button" data-copy="${escapeHTML(item.domain)}" aria-label="复制 ${escapeHTML(item.domain)}" title="复制域名">
                  ${icon("copy")}
                </button>
              </span>
            </div>
            <div class="business-content">
              <div class="business-title-row">
                <span class="business-logo">${icon(item.icon)}</span>
                <h3>${escapeHTML(item.name)}</h3>
              </div>
              <p class="business-description">${escapeHTML(item.description)}</p>
              <div class="business-tags">${(item.tags || []).map(function (tag) {
                return "<span>" + escapeHTML(tag) + "</span>";
              }).join("")}</div>
            </div>
            <div class="business-visual">${businessVisual(item)}</div>
            <div class="business-footer">
              <a class="business-link" href="${safeURL(item.url)}"${externalAttributes(item.url)}>
                ${escapeHTML(item.action || "立即访问")}
                <span class="link-arrow">${icon("arrow-up-right")}</span>
              </a>
              <span class="business-caption">EXPLORE / ${escapeHTML(item.number || "0" + (index + 1))}</span>
            </div>
          </article>
        </div>`;
    }).join("");
  }

  function categoryLabel(id) {
    const category = categories.find(function (item) {
      return item.id === id;
    });
    return category ? category.label : "其他";
  }

  function renderFilters() {
    categoryFilters.innerHTML = categories.map(function (category) {
      const count = category.id === "all" ? links.length : links.filter(function (item) {
        return item.category === category.id;
      }).length;
      return `
        <button class="filter-button${category.id === activeCategory ? " is-active" : ""}" type="button" data-category="${escapeHTML(category.id)}" aria-pressed="${category.id === activeCategory}">
          ${escapeHTML(category.label)} <span>${String(count).padStart(2, "0")}</span>
        </button>`;
    }).join("");
  }

  function renderLinks() {
    linkGrid.innerHTML = links.map(function (item, index) {
      return `
        <a class="nav-card nav-card--${escapeHTML(item.theme || "blue")} reveal" style="--delay:${(index % 4) * 65}ms" href="${safeURL(item.url)}"${externalAttributes(item.url)} data-id="${escapeHTML(item.id)}" data-category="${escapeHTML(item.category)}" aria-label="${escapeHTML(item.name)}：${escapeHTML(item.description)}">
          <span class="nav-card-top">
            <span class="nav-card-icon">${icon(item.icon)}</span>
            ${icon("arrow-up-right", "nav-card-arrow")}
          </span>
          <div class="nav-card-body">
            <span class="nav-card-category">${escapeHTML(categoryLabel(item.category))}</span>
            <h3>${escapeHTML(item.name)}</h3>
            <p>${escapeHTML(item.description)}</p>
          </div>
          <span class="nav-card-domain">${escapeHTML(item.domain)}</span>
        </a>`;
    }).join("");
  }

  function getSearchText(item) {
    return [item.name, item.description, item.url, item.domain, categoryLabel(item.category)].concat(item.tags || []).join(" ").toLowerCase();
  }

  function applyFilters() {
    const query = navSearch.value.trim().toLowerCase();
    let visibleCount = 0;

    linkGrid.querySelectorAll(".nav-card").forEach(function (card) {
      const item = links.find(function (link) {
        return link.id === card.dataset.id;
      });
      const categoryMatches = activeCategory === "all" || (item && item.category === activeCategory);
      const searchMatches = !query || (item && getSearchText(item).includes(query));
      const visible = Boolean(categoryMatches && searchMatches);
      card.hidden = !visible;
      if (visible) visibleCount += 1;
    });

    resultCount.textContent = (query || activeCategory !== "all" ? "找到 " : "共 ") + visibleCount + " 个目的地";
    emptyState.hidden = visibleCount !== 0;
    linkGrid.hidden = visibleCount === 0;
    searchClear.hidden = !navSearch.value;
  }

  function syncFilterButtons() {
    categoryFilters.querySelectorAll(".filter-button").forEach(function (button) {
      const selected = button.dataset.category === activeCategory;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function focusNavigation() {
    document.getElementById("navigation").scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth" });
    window.setTimeout(function () {
      navSearch.focus({ preventScroll: true });
    }, reducedMotion.matches ? 0 : 450);
  }

  categoryFilters.addEventListener("click", function (event) {
    const button = event.target.closest("[data-category]");
    if (!button) return;
    activeCategory = button.dataset.category;
    syncFilterButtons();
    applyFilters();
  });

  navSearch.addEventListener("input", applyFilters);
  searchClear.addEventListener("click", function () {
    navSearch.value = "";
    applyFilters();
    navSearch.focus();
  });

  resetFilters.addEventListener("click", function () {
    activeCategory = "all";
    navSearch.value = "";
    syncFilterButtons();
    applyFilters();
    navSearch.focus();
  });

  document.getElementById("heroSearch").addEventListener("click", focusNavigation);

  document.addEventListener("keydown", function (event) {
    const target = event.target;
    const isTyping = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
    if (event.key === "/" && !isTyping && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      focusNavigation();
    }
    if (event.key === "Escape" && document.activeElement === navSearch) {
      navSearch.value = "";
      applyFilters();
      navSearch.blur();
    }
  });

  function showToast(message) {
    toast.querySelector("span").textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-visible");
    }, 2200);
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const copied = document.execCommand("copy");
    textarea.remove();
    if (!copied) throw new Error("Copy command failed");
  }

  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-copy]");
    if (!button) return;
    copyText(button.dataset.copy).then(function () {
      showToast("已复制：" + button.dataset.copy);
    }).catch(function () {
      showToast("复制失败，请手动复制");
    });
  });

  function updateThemeButton() {
    const isLight = document.documentElement.dataset.theme === "light";
    const toggle = document.getElementById("themeToggle");
    toggle.setAttribute("aria-label", isLight ? "切换至深色主题" : "切换至浅色主题");
    toggle.title = isLight ? "切换至深色主题" : "切换至浅色主题";
    document.querySelector('meta[name="theme-color"]').content = isLight ? "#f2f5fb" : "#070a12";
  }

  document.getElementById("themeToggle").addEventListener("click", function () {
    const nextTheme = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = nextTheme;
    try {
      localStorage.setItem("qbing-theme", nextTheme);
    } catch (error) {
      // 浏览器禁用本地存储时，主题仍在当前页面生效。
    }
    updateThemeButton();
  });

  function initReveal() {
    const elements = document.querySelectorAll(".reveal:not(.is-visible)");
    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      elements.forEach(function (element) {
        element.classList.add("is-visible");
      });
      return;
    }

    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -45px" });

    elements.forEach(function (element) {
      observer.observe(element);
    });
  }

  function initCardEffects() {
    if (!finePointer.matches || reducedMotion.matches) return;

    document.querySelectorAll("[data-tilt]").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        const bounds = card.getBoundingClientRect();
        const x = (event.clientX - bounds.left) / bounds.width;
        const y = (event.clientY - bounds.top) / bounds.height;
        card.style.setProperty("--rotate-x", ((0.5 - y) * 4).toFixed(2) + "deg");
        card.style.setProperty("--rotate-y", ((x - 0.5) * 4).toFixed(2) + "deg");
        card.style.setProperty("--spot-x", (x * 100).toFixed(1) + "%");
        card.style.setProperty("--spot-y", (y * 100).toFixed(1) + "%");
      });
      card.addEventListener("pointerleave", function () {
        card.style.setProperty("--rotate-x", "0deg");
        card.style.setProperty("--rotate-y", "0deg");
      });
    });

    document.querySelectorAll(".nav-card").forEach(function (card) {
      card.addEventListener("pointermove", function (event) {
        const bounds = card.getBoundingClientRect();
        card.style.setProperty("--spot-x", (event.clientX - bounds.left) + "px");
        card.style.setProperty("--spot-y", (event.clientY - bounds.top) + "px");
      });
    });

    const heroVisual = document.getElementById("heroVisual");
    const orbitStage = document.getElementById("orbitStage");
    heroVisual.addEventListener("pointermove", function (event) {
      const bounds = heroVisual.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      orbitStage.style.setProperty("--orbit-x", (-y * 5).toFixed(2) + "deg");
      orbitStage.style.setProperty("--orbit-y", (x * 5).toFixed(2) + "deg");
    });
    heroVisual.addEventListener("pointerleave", function () {
      orbitStage.style.setProperty("--orbit-x", "0deg");
      orbitStage.style.setProperty("--orbit-y", "0deg");
    });
  }

  function initTypedText() {
    const element = document.getElementById("typedWord");
    if (reducedMotion.matches) return;

    const words = ["数字好物。", "AI 创造力。", "更多可能。"];
    let wordIndex = 0;
    let characterIndex = words[0].length;
    let deleting = true;

    function type() {
      const word = words[wordIndex];
      let delay = deleting ? 65 : 115;

      if (deleting) {
        characterIndex -= 1;
      } else {
        characterIndex += 1;
      }

      element.textContent = word.slice(0, characterIndex);

      if (!deleting && characterIndex === word.length) {
        deleting = true;
        delay = 1900;
      } else if (deleting && characterIndex === 0) {
        deleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        delay = 320;
      }

      window.setTimeout(type, delay);
    }

    window.setTimeout(type, 1800);
  }

  function initScrollUI() {
    const header = document.getElementById("siteHeader");
    const progress = document.getElementById("scrollProgress");
    let ticking = false;

    function update() {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      header.classList.toggle("is-scrolled", scrollTop > 20);
      progress.style.width = (scrollable > 0 ? Math.min(100, scrollTop / scrollable * 100) : 0) + "%";
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }

  function initParticles() {
    const canvas = document.getElementById("particleCanvas");
    const context = canvas.getContext("2d");
    if (!context) return;

    let width = 0;
    let height = 0;
    let particles = [];
    let animationId = null;

    function createParticles() {
      const count = width < 700 ? 26 : Math.min(58, Math.floor(width / 24));
      particles = Array.from({ length: count }, function () {
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.16,
          vy: (Math.random() - 0.5) * 0.16,
          radius: Math.random() * 0.9 + 0.45,
          alpha: Math.random() * 0.28 + 0.1
        };
      });
    }

    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      canvas.style.width = width + "px";
      canvas.style.height = height + "px";
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      createParticles();
      if (reducedMotion.matches) draw(false);
    }

    function draw(updatePositions) {
      const isLight = document.documentElement.dataset.theme === "light";
      const pointColor = isLight ? "55,75,115" : "135,170,215";
      context.clearRect(0, 0, width, height);

      particles.forEach(function (particle) {
        if (updatePositions) {
          particle.x += particle.vx;
          particle.y += particle.vy;
          if (particle.x < -5) particle.x = width + 5;
          if (particle.x > width + 5) particle.x = -5;
          if (particle.y < -5) particle.y = height + 5;
          if (particle.y > height + 5) particle.y = -5;
        }

        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context.fillStyle = "rgba(" + pointColor + "," + particle.alpha + ")";
        context.fill();
      });

      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 1) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          if (distance < 110) {
            context.beginPath();
            context.moveTo(particles[i].x, particles[i].y);
            context.lineTo(particles[j].x, particles[j].y);
            context.strokeStyle = "rgba(" + pointColor + "," + ((1 - distance / 110) * (isLight ? 0.035 : 0.055)) + ")";
            context.lineWidth = 0.5;
            context.stroke();
          }
        }
      }
    }

    function animate() {
      draw(true);
      animationId = window.requestAnimationFrame(animate);
    }

    function updateAnimationState() {
      if (document.hidden || reducedMotion.matches) {
        if (animationId !== null) window.cancelAnimationFrame(animationId);
        animationId = null;
        draw(false);
      } else if (animationId === null) {
        animate();
      }
    }

    let resizeTimer;
    window.addEventListener("resize", function () {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 150);
    }, { passive: true });
    document.addEventListener("visibilitychange", updateAnimationState);
    document.getElementById("themeToggle").addEventListener("click", function () {
      if (reducedMotion.matches) draw(false);
    });

    resize();
    updateAnimationState();
  }

  renderBusinesses();
  renderFilters();
  renderLinks();
  applyFilters();
  updateThemeButton();
  initReveal();
  initCardEffects();
  initTypedText();
  initScrollUI();
  initParticles();
  document.getElementById("currentYear").textContent = new Date().getFullYear();
})();
