const header = document.querySelector(".site-header");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

window.addEventListener("scroll", () => {
  header?.classList.toggle("scrolled", window.scrollY > 40);
}, { passive: true });

const revealItems = [...document.querySelectorAll(".reveal")];
if (reducedMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((element) => element.classList.add("visible"));
} else {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((element) => revealObserver.observe(element));
}

if (!reducedMotion) {
  const scaleItems = [...document.querySelectorAll(".scale-on-scroll, .showcase-frame img")];
  const productItems = [...document.querySelectorAll("[data-product]")];
  const updateMotion = () => {
    const viewport = window.innerHeight;
    scaleItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const centerDistance = Math.abs(rect.top + rect.height / 2 - viewport / 2);
      const proximity = Math.max(0, 1 - centerDistance / (viewport * .9));
      const scale = .82 + proximity * .18;
      item.style.setProperty("--scroll-scale", scale.toFixed(3));
    });
    productItems.forEach((item) => {
      const stage = item.closest(".product-scroll, .project-row") || item.parentElement;
      const rect = stage.getBoundingClientRect();
      const travel = Math.max(1, rect.height - viewport);
      const progress = stage.classList.contains("product-scroll")
        ? Math.min(1, Math.max(0, -rect.top / travel))
        : Math.min(1, Math.max(0, (viewport - rect.top) / (viewport + rect.height)));
      const eased = 1 - Math.pow(1 - progress, 3);
      const startRotate = Number(item.dataset.rotate || -6);
      const endRotate = Number(item.dataset.rotateEnd || 4);
      item.style.setProperty("--product-scale", (.68 + eased * .34).toFixed(3));
      item.style.setProperty("--product-rotate", `${(startRotate + (endRotate - startRotate) * eased).toFixed(2)}deg`);
      item.style.setProperty("--product-y", `${(52 - eased * 66).toFixed(1)}px`);
      stage.style.setProperty("--stage-shift", `${(eased * 28 - 14).toFixed(1)}px`);
      stage.style.setProperty("--orbit-y", `${(eased * 80 - 40).toFixed(1)}px`);
      stage.style.setProperty("--hill-shift", `${(eased * 34).toFixed(1)}px`);
    });
  };
  updateMotion();
  window.addEventListener("scroll", updateMotion, { passive: true });
  window.addEventListener("resize", updateMotion);
}

document.querySelectorAll(".project-visual").forEach((visual, index) => {
  visual.style.setProperty("--transition-name", `project-image-${index + 1}`);
});

const chapterSections = [...document.querySelectorAll("[data-chapter]")];
if (chapterSections.length) {
  const chapterNav = document.createElement("nav");
  chapterNav.className = "chapter-nav";
  chapterNav.setAttribute("aria-label", "Case study chapters");
  chapterNav.innerHTML = `
    <span class="chapter-progress" aria-hidden="true"><i></i></span>
    <div class="chapter-links">
      ${chapterSections.map((section, index) => {
        if (!section.id) section.id = `chapter-${index + 1}`;
        return `<a href="#${section.id}"><b>${String(index + 1).padStart(2, "0")}</b>${section.dataset.chapter}</a>`;
      }).join("")}
    </div>`;
  document.body.appendChild(chapterNav);

  const chapterLinks = [...chapterNav.querySelectorAll("a")];
  const chapterLinksContainer = chapterNav.querySelector(".chapter-links");
  let activeChapterId = "";
  const centerActiveChapter = (link, behavior = reducedMotion ? "auto" : "smooth") => {
    if (!chapterLinksContainer || !window.matchMedia("(max-width: 1180px)").matches) return;
    const left = link.offsetLeft - (chapterLinksContainer.clientWidth - link.offsetWidth) / 2;
    chapterLinksContainer.scrollTo({ left: Math.max(0, left), behavior });
  };
  if ("IntersectionObserver" in window) {
    const chapterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        chapterLinks.forEach((link) => {
          const active = link.hash === `#${entry.target.id}`;
          link.classList.toggle("active", active);
          if (active) {
            link.setAttribute("aria-current", "location");
            if (activeChapterId !== entry.target.id) {
              activeChapterId = entry.target.id;
              centerActiveChapter(link);
            }
          } else link.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-25% 0px -60%", threshold: 0 });
    chapterSections.forEach((section) => chapterObserver.observe(section));
  } else if (chapterLinks[0]) {
    chapterLinks[0].classList.add("active");
    chapterLinks[0].setAttribute("aria-current", "location");
  }

  const updateChapterProgress = () => {
    const scrollable = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
    chapterNav.style.setProperty("--reading-progress", Math.min(1, Math.max(0, progress)));
  };
  updateChapterProgress();
  window.addEventListener("scroll", updateChapterProgress, { passive: true });
  window.addEventListener("resize", () => {
    const activeLink = chapterNav.querySelector("a.active");
    if (activeLink) centerActiveChapter(activeLink, "auto");
  });
}

document.querySelectorAll("[data-tabs]").forEach((tabs, tabsIndex) => {
  const buttons = [...tabs.querySelectorAll("[data-tab]")];
  const panels = [...tabs.querySelectorAll("[data-panel]")];
  const tabList = tabs.querySelector("[role='tablist'], .tab-buttons");
  const initialTab = buttons.find((button) => button.classList.contains("active")) || buttons[0];
  if (tabList) {
    tabList.setAttribute("role", "tablist");
    if (!tabList.hasAttribute("aria-label") && tabs.dataset.tabsLabel) {
      tabList.setAttribute("aria-label", tabs.dataset.tabsLabel);
    }
  }
  buttons.forEach((button, index) => {
    const buttonId = button.id || `tabs-${tabsIndex + 1}-tab-${index + 1}`;
    const panel = panels.find((item) => item.dataset.panel === button.dataset.tab);
    button.id = buttonId;
    button.type = "button";
    button.setAttribute("role", "tab");
    if (panel) {
      const panelId = panel.id || `tabs-${tabsIndex + 1}-panel-${index + 1}`;
      panel.id = panelId;
      button.setAttribute("aria-controls", panelId);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", buttonId);
      panel.tabIndex = 0;
    }
  });
  const activateTab = (button, focus = false) => {
    buttons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
      item.tabIndex = active ? 0 : -1;
    });
    panels.forEach((panel) => {
      const active = panel.dataset.panel === button.dataset.tab;
      panel.hidden = !active;
      panel.setAttribute("aria-hidden", String(!active));
    });
    if (focus) button.focus();
  };
  activateTab(initialTab);
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => activateTab(button));
    button.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + buttons.length) % buttons.length;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % buttons.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = buttons.length - 1;
      activateTab(buttons[nextIndex], true);
    });
  });
});

document.querySelectorAll("[data-myth-card]").forEach((card) => {
  card.addEventListener("click", () => {
    const expanded = card.classList.toggle("is-flipped");
    card.setAttribute("aria-expanded", String(expanded));
  });
});

if (!reducedMotion) {
  const motionItems = [...document.querySelectorAll("[data-motion]")];
  const updateEditorialMotion = () => {
    const viewport = window.innerHeight;
    motionItems.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const progress = Math.min(1, Math.max(-1, (viewport / 2 - (rect.top + rect.height / 2)) / viewport));
      const depth = Number(item.dataset.shift || item.dataset.motion || 28);
      const turn = Number(item.dataset.turn || depth * .045);
      item.style.setProperty("--motion-y", `${(progress * depth).toFixed(1)}px`);
      item.style.setProperty("--motion-rotate", `${(progress * turn).toFixed(2)}deg`);
    });
  };
  updateEditorialMotion();
  window.addEventListener("scroll", updateEditorialMotion, { passive: true });
  window.addEventListener("resize", updateEditorialMotion);
}


document.querySelectorAll("[data-aqua-scroll], [data-aqua-hero]").forEach((aquaScroll) => {
  const stage = aquaScroll.querySelector(".aqua-scroll-stage");
  const updateAquaScroll = () => {
    if (!stage) return;
    if (reducedMotion) {
      stage.dataset.state = "app";
      stage.style.setProperty("--aqua-progress", "0.78");
      aquaScroll.style.setProperty("--aqua-hero-progress", "1");
      return;
    }
    const rect = aquaScroll.getBoundingClientRect();
    const travel = Math.max(1, rect.height - window.innerHeight);
    const progress = Math.min(1, Math.max(0, -rect.top / travel));
    stage.style.setProperty("--aqua-progress", progress.toFixed(3));
    aquaScroll.style.setProperty("--aqua-hero-progress", progress.toFixed(3));
    stage.dataset.state = progress < .28 ? "thirsty" : progress < .58 ? "drinking" : progress < .82 ? "happy" : "app";
  };
  updateAquaScroll();
  window.addEventListener("scroll", updateAquaScroll, { passive: true });
  window.addEventListener("resize", updateAquaScroll);
});
