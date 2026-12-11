// ==========================================================================
// ZAHIN MUNTAHA KHAN (@neonicezmk) — ARTWORK-ADAPTIVE KINETIC GALLERY ENGINE
// ==========================================================================

(function () {
  const data = window.PORTFOLIO_DATA;
  let activeCategory = "All";
  let currentLightboxIndex = 0;
  let lastAppliedArtId = null;

  // Orbital Wheel Physics State
  let orbitalAngle = 0;
  let orbitalVelocity = 0.14;
  let targetMouseSpeed = 0.14;
  let isDraggingOrbital = false;
  let dragStartX = 0;
  let dragStartAngle = 0;

  // Z-Depth Tunnel State
  let tunnelProgress = 0;
  let tunnelAutoplay = false;
  let tunnelTouchStartY = 0;

  // ------------------------------------------------------------------------
  // 0. ARTWORK-ADAPTIVE COLOR HARMONY ENGINE + DAYLIGHT/TWILIGHT TOGGLE
  // ------------------------------------------------------------------------
  function extractPaletteFromImage(imgEl, callback) {
    try {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      canvas.width = 24;
      canvas.height = 24;
      ctx.drawImage(imgEl, 0, 0, 24, 24);
      const pixels = ctx.getImageData(0, 0, 24, 24).data;
      let rSum = 0, gSum = 0, bSum = 0, count = 0;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const sat = max === 0 ? 0 : (max - min) / max;
        if (sat > 0.18 && max > 35 && max < 245) {
          rSum += r; gSum += g; bSum += b; count++;
        }
      }
      if (count > 0) {
        const r = Math.round(rSum / count);
        const g = Math.round(gSum / count);
        const b = Math.round(bSum / count);
        callback({
          accent: `rgb(${Math.max(25, r - 25)}, ${Math.max(20, g - 25)}, ${Math.max(25, b - 25)})`,
          glow: `rgb(${Math.min(245, r + 35)}, ${Math.min(245, g + 35)}, ${Math.min(245, b + 35)})`,
          wash: `rgb(${Math.round(245 - (255 - r) * 0.08)}, ${Math.round(242 - (255 - g) * 0.08)}, ${Math.round(238 - (255 - b) * 0.08)})`
        });
      }
    } catch (_) {
      // Fallback to curated palette if cross-origin
    }
  }

  function applyArtworkTheme(art) {
    if (!art || art.id === lastAppliedArtId) return;
    lastAppliedArtId = art.id;

    const root = document.documentElement;
    if (art.palette) {
      root.style.setProperty("--dyn-accent", art.palette.accent);
      root.style.setProperty("--dyn-glow", art.palette.glow);
      root.style.setProperty("--dyn-wash", art.palette.wash);
    } else {
      const probe = new Image();
      probe.src = art.image;
      probe.onload = () => {
        extractPaletteFromImage(probe, (pal) => {
          art.palette = pal;
          root.style.setProperty("--dyn-accent", pal.accent);
          root.style.setProperty("--dyn-glow", pal.glow);
          root.style.setProperty("--dyn-wash", pal.wash);
        });
      };
    }
  }

  const themeToggleBtn = document.getElementById("theme-toggle-btn");
  const themeLabel = document.getElementById("theme-label");
  themeToggleBtn?.addEventListener("click", () => {
    const html = document.documentElement;
    const isTwilight = html.getAttribute("data-theme") === "twilight";
    const nextTheme = isTwilight ? "daylight" : "twilight";
    html.setAttribute("data-theme", nextTheme);
    if (themeLabel) {
      themeLabel.textContent = nextTheme === "twilight" ? "Daylight Mode" : "Twilight Mode";
    }
  });

  // ------------------------------------------------------------------------
  // 1. MULTI-PAGE ROUTING (Visual Studio | CSE & Milestones | About)
  // ------------------------------------------------------------------------
  function setRoute(routeName) {
    const valid = ["gallery", "tech", "about"];
    const target = valid.includes(routeName) ? routeName : "gallery";

    document.querySelectorAll(".page-view").forEach((sec) => {
      sec.classList.toggle("active", sec.id === `view-${target}`);
    });
    document.querySelectorAll(".nav-link").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.route === target);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-route]").forEach((el) => {
    el.addEventListener("click", (e) => {
      e.preventDefault();
      const route = el.dataset.route;
      history.replaceState(null, "", `#/${route}`);
      setRoute(route);
    });
  });

  // ------------------------------------------------------------------------
  // 2. HERO PORTRAIT 3D MAGNETIC TILT
  // ------------------------------------------------------------------------
  const portraitCard = document.getElementById("portrait-tilt-card");
  if (portraitCard) {
    portraitCard.addEventListener("mousemove", (e) => {
      const rect = portraitCard.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      portraitCard.style.transform = `perspective(900px) rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`;
    });
    portraitCard.addEventListener("mouseleave", () => {
      portraitCard.style.transform = "perspective(900px) rotateY(0deg) rotateX(0deg)";
    });
  }

  // ------------------------------------------------------------------------
  // 3. KINETIC VIEW MODE SWITCHER (Orbital Ring | Z-Zoom Tunnel | Grid)
  // ------------------------------------------------------------------------
  let activeStageMode = "orbital";

  function setStageMode(mode) {
    activeStageMode = mode;
    document.querySelectorAll(".mode-btn").forEach((b) => {
      const active = b.dataset.mode === mode;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".stage-panel").forEach((panel) => {
      panel.classList.toggle("active", panel.id === `stage-${mode}`);
    });
  }

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => setStageMode(btn.dataset.mode));
  });

  document.getElementById("jump-orbital-btn")?.addEventListener("click", () => {
    setStageMode("orbital");
    document.getElementById("kinetic-stage").scrollIntoView({ behavior: "smooth" });
  });

  document.getElementById("jump-tunnel-btn")?.addEventListener("click", () => {
    setStageMode("tunnel");
    document.getElementById("kinetic-stage").scrollIntoView({ behavior: "smooth" });
  });

  // ------------------------------------------------------------------------
  // 4. MODE A: MOUSE & TOUCH-DRIVEN 3D ORBITAL WHEEL
  // ------------------------------------------------------------------------
  const orbitalRing = document.getElementById("orbital-ring");
  const orbitalViewport = document.getElementById("orbital-viewport");

  function getOrbitalRadius() {
    const w = window.innerWidth;
    if (w <= 420) return 245;
    if (w <= 720) return 295;
    if (w <= 960) return 380;
    return 490;
  }

  function renderOrbitalRing() {
    const works = data.artworks;
    const count = works.length;
    const radius = getOrbitalRadius();
    const step = 360 / count;

    orbitalRing.innerHTML = works
      .map(
        (art, idx) => `
      <div class="orbital-card" data-idx="${idx}" style="transform: rotateY(${idx * step}deg) translateZ(${radius}px);">
        ${art.badge ? `<span class="orbital-concept-tag">${art.badge}</span>` : ""}
        <img src="${art.image}" alt="${art.title}" loading="lazy" />
        <div class="orbital-card-label">${art.title}</div>
      </div>`
      )
      .join("");

    orbitalRing.querySelectorAll(".orbital-card").forEach((card) => {
      const idx = Number(card.dataset.idx);
      card.addEventListener("mouseenter", () => {
        document.body.classList.add("is-hovering-art");
        applyArtworkTheme(data.artworks[idx]);
      });
      card.addEventListener("mouseleave", () => {
        document.body.classList.remove("is-hovering-art");
      });
      card.addEventListener("click", () => {
        if (Math.abs(orbitalVelocity) < 2.2) {
          openLightbox(idx);
        }
      });
    });
  }

  if (orbitalViewport) {
    orbitalViewport.addEventListener("mousemove", (e) => {
      if (isDraggingOrbital) return;
      const rect = orbitalViewport.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetMouseSpeed = normX * 1.1;
    });

    orbitalViewport.addEventListener("mouseleave", () => {
      targetMouseSpeed = 0.14;
      isDraggingOrbital = false;
    });

    orbitalViewport.addEventListener("mousedown", (e) => {
      isDraggingOrbital = true;
      dragStartX = e.clientX;
      dragStartAngle = orbitalAngle;
    });

    window.addEventListener("mousemove", (e) => {
      if (!isDraggingOrbital) return;
      orbitalAngle = dragStartAngle + (e.clientX - dragStartX) * 0.35;
    });

    window.addEventListener("mouseup", () => {
      isDraggingOrbital = false;
    });

    // Mobile Touch Swipe Support
    orbitalViewport.addEventListener(
      "touchstart",
      (e) => {
        isDraggingOrbital = true;
        dragStartX = e.touches[0].clientX;
        dragStartAngle = orbitalAngle;
      },
      { passive: true }
    );

    orbitalViewport.addEventListener(
      "touchmove",
      (e) => {
        if (!isDraggingOrbital) return;
        orbitalAngle = dragStartAngle + (e.touches[0].clientX - dragStartX) * 0.48;
      },
      { passive: true }
    );

    orbitalViewport.addEventListener("touchend", () => {
      isDraggingOrbital = false;
    });
  }

  document.getElementById("orbital-prev")?.addEventListener("click", () => {
    orbitalAngle += 360 / data.artworks.length;
  });

  document.getElementById("orbital-next")?.addEventListener("click", () => {
    orbitalAngle -= 360 / data.artworks.length;
  });

  function updateOrbitalCaption() {
    const count = data.artworks.length;
    const step = 360 / count;
    const normalized = ((-orbitalAngle % 360) + 360) % 360;
    const frontIdx = Math.round(normalized / step) % count;
    const activeArt = data.artworks[frontIdx];
    if (activeArt) {
      document.getElementById("orbital-active-cat").textContent = activeArt.category;
      document.getElementById("orbital-active-title").textContent = activeArt.title;
      if (activeStageMode === "orbital" && !lightbox.classList.contains("open")) {
        applyArtworkTheme(activeArt);
      }
    }
  }

  // ------------------------------------------------------------------------
  // 5. MODE B: Z-DEPTH ZOOM-THROUGH TUNNEL (Wheel + Touch + Slider)
  // ------------------------------------------------------------------------
  const tunnelSpace = document.getElementById("tunnel-space");
  const tunnelViewport = document.getElementById("tunnel-viewport");
  const tunnelSlider = document.getElementById("tunnel-slider");

  function renderTunnelSlides() {
    tunnelSpace.innerHTML = data.artworks
      .map(
        (art, idx) => `
      <div class="tunnel-slide" data-idx="${idx}">
        <img src="${art.image}" alt="${art.title}" />
      </div>`
      )
      .join("");

    tunnelSpace.querySelectorAll(".tunnel-slide").forEach((slide) => {
      const idx = Number(slide.dataset.idx);
      slide.addEventListener("mouseenter", () => {
        document.body.classList.add("is-hovering-art");
        applyArtworkTheme(data.artworks[idx]);
      });
      slide.addEventListener("mouseleave", () => {
        document.body.classList.remove("is-hovering-art");
      });
      slide.addEventListener("click", () => openLightbox(idx));
    });
  }

  function updateTunnelTransforms() {
    const slides = tunnelSpace.querySelectorAll(".tunnel-slide");
    const count = slides.length;
    if (!count) return;

    const spacing = 520;
    let closestIdx = 0;
    let smallestDist = Infinity;

    slides.forEach((slide, idx) => {
      let rel = (idx - tunnelProgress) % count;
      if (rel < -count / 2) rel += count;
      if (rel > count / 2) rel -= count;

      const z = -rel * spacing;
      const scale = Math.max(0.2, 1 + z / 950);
      let opacity = 1;

      if (z > 240) {
        opacity = Math.max(0, 1 - (z - 240) / 260);
      } else if (z < -1600) {
        opacity = Math.max(0, 1 - (-z - 1600) / 900);
      }

      slide.style.transform = `translate3d(0, 0, ${z}px) scale(${scale.toFixed(3)})`;
      slide.style.opacity = opacity.toFixed(3);
      slide.style.zIndex = Math.round(1000 + z);
      slide.style.pointerEvents = opacity > 0.35 && z <= 220 ? "auto" : "none";

      if (Math.abs(rel) < smallestDist) {
        smallestDist = Math.abs(rel);
        closestIdx = idx;
      }
    });

    const activeArt = data.artworks[closestIdx];
    if (activeArt) {
      document.getElementById("tunnel-active-cat").textContent = activeArt.category;
      document.getElementById("tunnel-active-title").textContent = activeArt.title;
      document.getElementById("tunnel-counter").textContent = `${String(closestIdx + 1).padStart(2, "0")} / ${String(count).padStart(2, "0")}`;
      if (activeStageMode === "tunnel" && !lightbox.classList.contains("open")) {
        applyArtworkTheme(activeArt);
      }
    }
  }

  if (tunnelViewport) {
    tunnelViewport.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        const count = data.artworks.length;
        tunnelProgress = (tunnelProgress + e.deltaY * 0.0022 + count) % count;
        if (tunnelSlider) {
          tunnelSlider.value = Math.round((tunnelProgress / count) * 1000);
        }
      },
      { passive: false }
    );

    tunnelViewport.addEventListener(
      "touchstart",
      (e) => {
        tunnelTouchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    tunnelViewport.addEventListener(
      "touchmove",
      (e) => {
        const dy = tunnelTouchStartY - e.touches[0].clientY;
        tunnelTouchStartY = e.touches[0].clientY;
        const count = data.artworks.length;
        tunnelProgress = (tunnelProgress + dy * 0.006 + count) % count;
        if (tunnelSlider) {
          tunnelSlider.value = Math.round((tunnelProgress / count) * 1000);
        }
      },
      { passive: true }
    );
  }

  tunnelSlider?.addEventListener("input", (e) => {
    const count = data.artworks.length;
    tunnelProgress = (Number(e.target.value) / 1000) * count;
  });

  const autoplayBtn = document.getElementById("tunnel-autoplay-btn");
  autoplayBtn?.addEventListener("click", () => {
    tunnelAutoplay = !tunnelAutoplay;
    autoplayBtn.textContent = tunnelAutoplay ? "Pause" : "Auto Dive";
  });

  // Animation Loop
  function animate() {
    if (!isDraggingOrbital) {
      orbitalVelocity += (targetMouseSpeed - orbitalVelocity) * 0.06;
      orbitalAngle += orbitalVelocity;
    }
    if (orbitalRing) {
      orbitalRing.style.transform = `rotateY(${orbitalAngle.toFixed(3)}deg)`;
      updateOrbitalCaption();
    }

    if (tunnelAutoplay) {
      const count = data.artworks.length;
      tunnelProgress = (tunnelProgress + 0.012) % count;
      if (tunnelSlider) {
        tunnelSlider.value = Math.round((tunnelProgress / count) * 1000);
      }
    }
    updateTunnelTransforms();
    requestAnimationFrame(animate);
  }

  // ------------------------------------------------------------------------
  // 6. CURATED ARCHIVE GRID & CATEGORY FILTERING (Hover syncs page colors!)
  // ------------------------------------------------------------------------
  function renderFiltersAndGrids() {
    const categories = ["All", ...new Set(data.artworks.map((a) => a.category))];
    const filterContainers = [
      document.getElementById("category-filters"),
      document.getElementById("bottom-category-filters")
    ];

    filterContainers.forEach((container) => {
      if (!container) return;
      container.innerHTML = categories
        .map(
          (cat) =>
            `<button class="filter-chip ${cat === activeCategory ? "active" : ""}" data-cat="${cat}" type="button">${cat}</button>`
        )
        .join("");

      container.querySelectorAll(".filter-chip").forEach((chip) => {
        chip.addEventListener("click", () => {
          activeCategory = chip.dataset.cat;
          renderFiltersAndGrids();
        });
      });
    });

    const filtered =
      activeCategory === "All"
        ? data.artworks
        : data.artworks.filter((a) => a.category === activeCategory);

    const gridHTML = filtered
      .map((art) => {
        const realIdx = data.artworks.findIndex((x) => x.id === art.id);
        return `
        <article class="art-card" data-idx="${realIdx}">
          <div class="art-card-img-wrap">
            <img src="${art.image}" alt="${art.title}" loading="lazy" />
          </div>
          <div class="art-card-body">
            <div class="art-card-meta-row">
              <span class="art-card-cat">${art.category}</span>
              ${art.badge ? `<span class="concept-pill">${art.badge}</span>` : ""}
            </div>
            <h3 class="art-card-title">${art.title}</h3>
            <p class="art-card-desc">${art.description}</p>
          </div>
        </article>`;
      })
      .join("");

    ["artwork-grid", "bottom-artwork-grid"].forEach((gridId) => {
      const grid = document.getElementById(gridId);
      if (!grid) return;
      grid.innerHTML = gridHTML;
      grid.querySelectorAll(".art-card").forEach((card) => {
        const idx = Number(card.dataset.idx);
        card.addEventListener("mouseenter", () => {
          document.body.classList.add("is-hovering-art");
          applyArtworkTheme(data.artworks[idx]);
        });
        card.addEventListener("mouseleave", () => {
          document.body.classList.remove("is-hovering-art");
        });
        card.addEventListener("click", () => openLightbox(idx));
      });
    });

    document.getElementById("metric-count").textContent = data.artworks.length;
  }

  // ------------------------------------------------------------------------
  // 7. LIGHTBOX ARTWORK INSPECTOR
  // ------------------------------------------------------------------------
  const lightbox = document.getElementById("lightbox");

  function openLightbox(idx) {
    const count = data.artworks.length;
    currentLightboxIndex = (idx + count) % count;
    const art = data.artworks[currentLightboxIndex];
    if (!art) return;

    applyArtworkTheme(art);

    document.getElementById("lb-image").src = art.image;
    document.getElementById("lb-image").alt = art.title;
    document.getElementById("lb-category").textContent = `${art.category} · ${art.year}`;
    const conceptBadge = document.getElementById("lb-concept-badge");
    if (conceptBadge) {
      if (art.badge) {
        conceptBadge.textContent = art.badge;
        conceptBadge.style.display = "inline-flex";
      } else {
        conceptBadge.style.display = "none";
      }
    }
    document.getElementById("lb-title").textContent = art.title;
    document.getElementById("lb-desc").textContent = art.description;
    const csBox = document.getElementById("lb-case-study");
    if (csBox) {
      if (art.caseStudy) {
        csBox.innerHTML = `
          <div><strong>Brief:</strong> ${art.caseStudy.brief}</div>
          <div><strong>Approach:</strong> ${art.caseStudy.approach}</div>
          <div><strong>Outcome:</strong> ${art.caseStudy.result}</div>
        `;
        csBox.style.display = "flex";
      } else {
        csBox.style.display = "none";
      }
    }
    document.getElementById("lb-tools").innerHTML = (art.tools || [])
      .map((t) => `<span>${t}</span>`)
      .join("");

    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
  }

  function closeLightbox() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
  }

  document.getElementById("lightbox-close")?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.getElementById("lb-prev")?.addEventListener("click", () => openLightbox(currentLightboxIndex - 1));
  document.getElementById("lb-next")?.addEventListener("click", () => openLightbox(currentLightboxIndex + 1));

  // ------------------------------------------------------------------------
  // 8. RENDER SECONDARY PAGES (CSE & MILESTONES + ABOUT)
  // ------------------------------------------------------------------------
  function renderSecondaryPages() {
    document.getElementById("hero-tagline").textContent = data.profile.tagline;
    document.getElementById("about-bio-text").textContent = data.profile.bio;

    document.getElementById("achievements-list").innerHTML = data.achievements
      .map(
        (ach) => `
      <div class="info-card">
        <span class="info-badge">${ach.year}</span>
        <h3>${ach.title}</h3>
        <div class="info-meta">${ach.organization}</div>
        <p>${ach.description}</p>
        ${ach.certificate ? `<a href="${ach.certificate}" target="_blank" rel="noopener noreferrer" class="cert-thumb-link" title="View Verified Certificate"><img src="${ach.certificate}" alt="${ach.title} Certificate" loading="lazy" /></a>` : ""}
      </div>`
      )
      .join("");

    document.getElementById("tech-projects-list").innerHTML = data.techProjects
      .map(
        (proj) => `
      <div class="info-card">
        <span class="info-badge">AI &amp; Data Project</span>
        <h3>${proj.title}</h3>
        <p>${proj.summary}</p>
        <div class="stack-row">${proj.stack.map((s) => `<span>${s}</span>`).join("")}</div>
      </div>`
      )
      .join("");

    document.getElementById("education-list").innerHTML = data.education
      .map(
        (edu) => `
      <div class="info-card">
        <span class="info-badge">${edu.period}</span>
        <h3>${edu.degree}</h3>
        <div class="info-meta">${edu.institution} · ${edu.grade}</div>
        <p>${edu.highlights}</p>
      </div>`
      )
      .join("");

    document.getElementById("references-list").innerHTML = `
      <div class="info-card">
        <span class="info-badge">Verification</span>
        <h3>References Available on Request</h3>
        <div class="info-meta">Department of Computer Science &amp; Engineering · Daffodil International University</div>
        <p>${data.referencesNote || "Academic and professional references from university faculty are available upon request."}</p>
      </div>`;
  }

  // ------------------------------------------------------------------------
  // 9. DISCREET CREATOR QUICK-UPDATER (Ctrl+Shift+E or Triple-Click Footer)
  // ------------------------------------------------------------------------
  const studioDrawer = document.getElementById("studio-drawer");
  let uploadedPreviewDataUrl = "";

  function toggleStudioDrawer(open) {
    studioDrawer.classList.toggle("open", open);
    studioDrawer.setAttribute("aria-hidden", open ? "false" : "true");
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeLightbox();
      toggleStudioDrawer(false);
    }
    if (e.ctrlKey && e.shiftKey && (e.key === "E" || e.key === "e")) {
      e.preventDefault();
      toggleStudioDrawer(!studioDrawer.classList.contains("open"));
    }
  });

  document.getElementById("secret-studio-trigger")?.addEventListener("click", (e) => {
    if (e.detail === 3) toggleStudioDrawer(true);
  });

  document.getElementById("drawer-close")?.addEventListener("click", () => toggleStudioDrawer(false));

  document.getElementById("new-art-file-picker")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const pathInput = document.getElementById("new-art-filename");
    if (!pathInput.value) {
      pathInput.value = `assets/${file.name.toLowerCase().replace(/\s+/g, "-")}`;
    }
    const reader = new FileReader();
    reader.onload = () => {
      uploadedPreviewDataUrl = reader.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("add-artwork-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const title = document.getElementById("new-art-title").value.trim();
    const category = document.getElementById("new-art-category").value;
    const repoPath = document.getElementById("new-art-filename").value.trim();
    const tools = document
      .getElementById("new-art-tools")
      .value.split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const description = document.getElementById("new-art-desc").value.trim();

    const newArt = {
      id: `art-${Date.now()}`,
      title,
      category,
      year: String(new Date().getFullYear()),
      image: uploadedPreviewDataUrl || repoPath,
      _exportImagePath: repoPath,
      tools,
      description
    };

    data.artworks.unshift(newArt);
    applyArtworkTheme(newArt);

    uploadedPreviewDataUrl = "";
    e.target.reset();
    renderOrbitalRing();
    renderTunnelSlides();
    renderFiltersAndGrids();
    alert("Artwork added to live preview! Click 'Download Updated data.js' to save for GitHub.");
  });

  document.getElementById("add-achievement-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    data.achievements.unshift({
      title: document.getElementById("new-ach-title").value.trim(),
      organization: document.getElementById("new-ach-org").value.trim(),
      year: document.getElementById("new-ach-year").value.trim(),
      description: document.getElementById("new-ach-desc").value.trim()
    });
    e.target.reset();
    renderSecondaryPages();
    alert("Milestone added to CSE & Milestones page!");
  });

  document.getElementById("export-data-js-btn")?.addEventListener("click", () => {
    const cleanClone = JSON.parse(JSON.stringify(data));
    cleanClone.artworks = cleanClone.artworks.map((art) => {
      if (art._exportImagePath) {
        art.image = art._exportImagePath;
        delete art._exportImagePath;
      }
      return art;
    });
    const fileText = `window.PORTFOLIO_DATA = ${JSON.stringify(cleanClone, null, 2)};
`;
    const blob = new Blob([fileText], { type: "application/javascript" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "data.js";
    a.click();
    URL.revokeObjectURL(url);
  });

  // Initialize Everything
  if (data.artworks.length > 0) {
    applyArtworkTheme(data.artworks[0]);
  }
  renderOrbitalRing();
  renderTunnelSlides();
  renderFiltersAndGrids();
  renderSecondaryPages();
  window.addEventListener("resize", renderOrbitalRing);
  requestAnimationFrame(animate);
})();
