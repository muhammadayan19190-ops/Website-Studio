/* ==========================================================================
   MIDNIGHT PORTFOLIO — INTERACTIVE FRONTEND LOGIC
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. Dynamic Copyright Year
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ------------------------------------------------------------------------
     2. Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove("is-visible");
    }, 3200);
  }

  /* ------------------------------------------------------------------------
     3. Floating Navbar, Mobile Drawer & Active Scrollspy
     ------------------------------------------------------------------------ */
  const headerEl = document.getElementById("site-header");
  const hamburgerBtn = document.getElementById("hamburger-btn");
  const mobileMenu = document.getElementById("mobile-menu");
  const desktopLinks = Array.from(document.querySelectorAll(".nav-link"));
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-nav-link"));
  const allSectionLinks = [...desktopLinks, ...mobileLinks];
  const trackedSections = Array.from(document.querySelectorAll("main section[id]"));

  function setMenuOpen(isOpen) {
    if (!hamburgerBtn || !mobileMenu) return;
    hamburgerBtn.setAttribute("aria-expanded", String(isOpen));
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
    mobileMenu.classList.toggle("is-open", isOpen);
  }

  if (hamburgerBtn && mobileMenu) {
    hamburgerBtn.addEventListener("click", () => {
      const currentlyOpen = hamburgerBtn.getAttribute("aria-expanded") === "true";
      setMenuOpen(!currentlyOpen);
    });

    // Close drawer when a mobile link or mobile CTA is clicked
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    // Close on Escape key
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && mobileMenu.classList.contains("is-open")) {
        setMenuOpen(false);
        hamburgerBtn.focus();
      }
    });

    // Close when clicking outside the header
    document.addEventListener("click", (event) => {
      if (
        mobileMenu.classList.contains("is-open") &&
        headerEl &&
        !headerEl.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });
  }

  function updateActiveNav(sectionId) {
    allSectionLinks.forEach((link) => {
      const target = link.getAttribute("data-section");
      link.classList.toggle("active", target === sectionId);
    });
  }

  /* ------------------------------------------------------------------------
     4. Scroll Listener: Navbar Shadow + Back-to-Top Ring + Scrollspy Fallback
     ------------------------------------------------------------------------ */
  const backToTopBtn = document.getElementById("back-to-top");
  const progressRingBar = document.getElementById("progress-ring-bar");
  const ringCircumference = 2 * Math.PI * 21; // matches r="21" in SVG

  function handleScroll() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (headerEl) {
      headerEl.classList.toggle("is-scrolled", scrollTop > 24);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollTop > 360);
    }

    if (progressRingBar && docHeight > 0) {
      const progress = Math.min(Math.max(scrollTop / docHeight, 0), 1);
      const offset = ringCircumference - progress * ringCircumference;
      progressRingBar.style.strokeDashoffset = offset.toFixed(2);
    }

    // Determine active section cleanly by scroll offset
    const offsetThreshold = scrollTop + 170;
    let activeId = trackedSections[0]?.id || "home";

    for (const section of trackedSections) {
      if (offsetThreshold >= section.offsetTop) {
        activeId = section.id;
      }
    }

    // Ensure final section activates at bottom of page
    if (docHeight > 0 && scrollTop >= docHeight - 24 && trackedSections.length > 0) {
      activeId = trackedSections[trackedSections.length - 1].id;
    }

    updateActiveNav(activeId);
  }

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Hero Animated Typing Effect
     ------------------------------------------------------------------------ */
  const typingEl = document.getElementById("typing-text");
  const phrases = [
    "Web Designer & Web Developer",
    "UI/UX Interface Craftsperson",
    "Frontend Systems Architect",
  ];

  if (typingEl && !prefersReducedMotion) {
    let phraseIndex = 0;
    let charIndex = phrases[0].length;
    let isDeleting = false;

    function runTypingLoop() {
      const currentPhrase = phrases[phraseIndex];

      if (!isDeleting) {
        charIndex += 1;
        typingEl.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex >= currentPhrase.length) {
          isDeleting = true;
          window.setTimeout(runTypingLoop, 2200);
          return;
        }
        window.setTimeout(runTypingLoop, 62);
      } else {
        charIndex -= 1;
        typingEl.textContent = currentPhrase.slice(0, charIndex);

        if (charIndex <= 0) {
          isDeleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(runTypingLoop, 380);
          return;
        }
        window.setTimeout(runTypingLoop, 34);
      }
    }

    // Keep first phrase readable on load before cycling
    window.setTimeout(() => {
      isDeleting = true;
      runTypingLoop();
    }, 2400);
  }

  /* ------------------------------------------------------------------------
     6. Glass Card Cursor Spotlight Effect
     ------------------------------------------------------------------------ */
  if (!prefersReducedMotion) {
    document.querySelectorAll(".glass-card").forEach((card) => {
      card.addEventListener("mousemove", (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        card.style.setProperty("--mouse-x", `${x}px`);
        card.style.setProperty("--mouse-y", `${y}px`);
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Scroll Reveal & Skill Progress Bar Animation
     ------------------------------------------------------------------------ */
  const revealNodes = Array.from(document.querySelectorAll(".reveal"));

  function animateSkillCard(card) {
    if (card.dataset.animated === "true") return;
    card.dataset.animated = "true";

    const targetLevel = Number(card.dataset.skillLevel || 0);
    const barFill = card.querySelector(".skill-bar-fill");
    const percentEl = card.querySelector(".skill-percent");

    if (barFill) {
      requestAnimationFrame(() => {
        barFill.style.width = `${targetLevel}%`;
      });
    }

    if (percentEl) {
      if (prefersReducedMotion) {
        percentEl.textContent = `${targetLevel}%`;
        return;
      }

      const duration = 1100;
      const startTime = performance.now();

      function tickCounter(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        // Ease-out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        const currentValue = Math.round(eased * targetLevel);
        percentEl.textContent = `${currentValue}%`;

        if (progress < 1) {
          requestAnimationFrame(tickCounter);
        }
      }

      requestAnimationFrame(tickCounter);
    }
  }

  if ("IntersectionObserver" in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const delay = Number(el.dataset.delay || 0);

          window.setTimeout(() => {
            el.classList.add("is-revealed");
            if (el.classList.contains("skill-card")) {
              animateSkillCard(el);
            }
          }, delay);

          observer.unobserve(el);
        });
      },
      {
        threshold: 0.14,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    revealNodes.forEach((node) => revealObserver.observe(node));
  } else {
    revealNodes.forEach((node) => {
      node.classList.add("is-revealed");
      if (node.classList.contains("skill-card")) {
        animateSkillCard(node);
      }
    });
  }

  /* ------------------------------------------------------------------------
     8. Project Category Filter & Case Study Modal
     ------------------------------------------------------------------------ */
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn"));
  const projectCards = Array.from(document.querySelectorAll(".project-card"));

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedFilter = btn.dataset.filter || "all";

      filterBtns.forEach((b) => b.classList.toggle("active", b === btn));

      projectCards.forEach((card) => {
        const categories = (card.dataset.category || "").split(/\s+/);
        const matches = selectedFilter === "all" || categories.includes(selectedFilter);

        card.classList.toggle("is-hidden", !matches);
        if (matches) {
          card.classList.add("is-revealed");
        }
      });
    });
  });

  const PROJECT_DETAILS = {
    "project-1": {
      title: "[Project One — Fintech Analytics Hub]",
      category: "Featured Build · Frontend & UI/UX",
      client: "[NovaPay Labs]",
      role: "Lead UI/UX & React Developer",
      year: "2026",
      image: "assets/project-fintech.jpg",
      imageAlt: "NovaPay Fintech Analytics Dashboard interface mockup",
      description:
        "Designed and engineered a unified financial command center empowering treasury teams to track cashflow, inspect revenue trajectories, and manage multi-currency allocations with zero visual clutter.",
      highlights: [
        "Built modular glassmorphic KPI cards and interactive area & allocation charts.",
        "Reduced time-to-insight across core reporting workflows by 38% during usability testing.",
        "Implemented accessible keyboard shortcuts and responsive dark-mode ergonomics.",
      ],
      tags: ["React", "JavaScript (ES6+)", "CSS3", "UI/UX Architecture", "Responsive Grid"],
    },
    "project-2": {
      title: "[Project Two — Luxury Storefront]",
      category: "E-Commerce · Web Design & Frontend",
      client: "[Aurora Collective]",
      role: "Web Designer & Frontend Developer",
      year: "2025",
      image: "assets/project-commerce.jpg",
      imageAlt: "Aether Luxury Storefront responsive desktop and mobile mockup",
      description:
        "Crafted an editorial luxury e-commerce storefront pairing dramatic product photography with tactile micro-interactions, fluid mobile-first browsing, and a frictionless checkout drawer.",
      highlights: [
        "Engineered instant collection filtering and a responsive slide-over shopping bag.",
        "Achieved smooth 60fps transitions across desktop and smartphone viewports.",
        "Elevated mobile conversion flow with thumb-friendly controls and clear typographic hierarchy.",
      ],
      tags: ["HTML5", "Bootstrap 5", "jQuery", "CSS3", "Responsive Design"],
    },
    "project-3": {
      title: "[Project Three — Creative Agency Site]",
      category: "Web Design · Editorial Portfolio",
      client: "[Atelier Nord]",
      role: "Digital Designer & Frontend Engineer",
      year: "2025",
      image: "assets/project-studio.jpg",
      imageAlt: "Nordic Architectural Studio digital portfolio interface mockup",
      description:
        "A refined architectural showcase built around an asymmetric grid system, serene negative space, and purposeful scroll choreography that lets spatial photography take center stage.",
      highlights: [
        "Designed a custom editorial layout system with balanced white and midnight-navy contrast.",
        "Crafted lightweight vanilla JavaScript scroll reveals with reduced-motion support.",
        "Delivered semantic HTML5 markup tuned for rapid loading and search visibility.",
      ],
      tags: ["HTML5", "CSS3", "Vanilla JavaScript", "Web Design", "UI Systems"],
    },
    "project-4": {
      title: "[Project Four — AI Workflow Studio]",
      category: "Web App · Product UI & React",
      client: "[Synapse Cloud]",
      role: "UI/UX Designer & Frontend Architect",
      year: "2026",
      image: "assets/project-ai.jpg",
      imageAlt: "Synapse AI Workflow Workspace web application mockup",
      description:
        "Architected an interactive node-based AI workspace featuring translucent inspector panels, glowing ice-blue connection states, and instant client-side workflow state persistence.",
      highlights: [
        "Created a cohesive dark-mode design token system optimized for long work sessions.",
        "Built reusable React inspector components with crisp focus states and validation.",
        "Integrated asynchronous API status indicators and smooth panel transitions.",
      ],
      tags: ["React", "CSS3", "REST API", "UI/UX Design", "State Management"],
    },
  };

  const projectOrder = Object.keys(PROJECT_DETAILS);
  const projectModal = document.getElementById("project-modal");
  const modalCloseBtn = document.getElementById("modal-close-btn");
  const modalPrevBtn = document.getElementById("modal-prev-btn");
  const modalNextBtn = document.getElementById("modal-next-btn");
  const modalInquireBtn = document.getElementById("modal-inquire-btn");

  const modalImgEl = document.getElementById("modal-project-image");
  const modalCategoryEl = document.getElementById("modal-project-category");
  const modalClientEl = document.getElementById("modal-project-client");
  const modalRoleEl = document.getElementById("modal-project-role");
  const modalYearEl = document.getElementById("modal-project-year");
  const modalTitleEl = document.getElementById("modal-project-title");
  const modalDescEl = document.getElementById("modal-project-description");
  const modalHighlightsEl = document.getElementById("modal-project-highlights");
  const modalTagsEl = document.getElementById("modal-project-tags");

  let activeProjectId = null;
  let lastFocusedTrigger = null;

  function renderProjectModal(projectId) {
    const project = PROJECT_DETAILS[projectId];
    if (!project || !projectModal) return;

    activeProjectId = projectId;
    if (modalImgEl) {
      modalImgEl.src = project.image;
      modalImgEl.alt = project.imageAlt;
    }
    if (modalCategoryEl) modalCategoryEl.textContent = project.category;
    if (modalClientEl) modalClientEl.textContent = project.client;
    if (modalRoleEl) modalRoleEl.textContent = project.role;
    if (modalYearEl) modalYearEl.textContent = project.year;
    if (modalTitleEl) modalTitleEl.textContent = project.title;
    if (modalDescEl) modalDescEl.textContent = project.description;

    if (modalHighlightsEl) {
      modalHighlightsEl.innerHTML = "";
      project.highlights.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        modalHighlightsEl.appendChild(li);
      });
    }

    if (modalTagsEl) {
      modalTagsEl.innerHTML = "";
      project.tags.forEach((tag) => {
        const span = document.createElement("span");
        span.textContent = tag;
        modalTagsEl.appendChild(span);
      });
    }
  }

  function openProjectModal(projectId, triggerEl) {
    if (!projectModal || !PROJECT_DETAILS[projectId]) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    renderProjectModal(projectId);
    projectModal.classList.add("is-open");
    projectModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (modalCloseBtn) modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (!projectModal || !projectModal.classList.contains("is-open")) return;
    projectModal.classList.remove("is-open");
    projectModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === "function") {
      lastFocusedTrigger.focus();
    }
  }

  document.querySelectorAll(".project-modal-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      openProjectModal(btn.dataset.projectId, btn);
    });
  });

  document.querySelectorAll(".project-card .project-media").forEach((media) => {
    media.addEventListener("click", () => {
      const card = media.closest(".project-card");
      if (card) openProjectModal(card.dataset.projectId, media);
    });
    media.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const card = media.closest(".project-card");
        if (card) openProjectModal(card.dataset.projectId, media);
      }
    });
  });

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener("click", closeProjectModal);
  }

  if (projectModal) {
    projectModal.querySelectorAll('[data-modal-close="true"]').forEach((el) => {
      el.addEventListener("click", closeProjectModal);
    });
  }

  if (modalPrevBtn) {
    modalPrevBtn.addEventListener("click", () => {
      const idx = projectOrder.indexOf(activeProjectId);
      const prevIdx = (idx - 1 + projectOrder.length) % projectOrder.length;
      renderProjectModal(projectOrder[prevIdx]);
    });
  }

  if (modalNextBtn) {
    modalNextBtn.addEventListener("click", () => {
      const idx = projectOrder.indexOf(activeProjectId);
      const nextIdx = (idx + 1) % projectOrder.length;
      renderProjectModal(projectOrder[nextIdx]);
    });
  }

  if (modalInquireBtn) {
    modalInquireBtn.addEventListener("click", () => {
      const project = PROJECT_DETAILS[activeProjectId];
      closeProjectModal();
      const subjectField = document.getElementById("contact-subject");
      if (subjectField && project) {
        subjectField.value = `Inquiry regarding ${project.title.replace(/^\[|\]$/g, "")}`;
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && projectModal && projectModal.classList.contains("is-open")) {
      closeProjectModal();
    }
  });

  /* ------------------------------------------------------------------------
     9. Copy Email Button
     ------------------------------------------------------------------------ */
  const copyEmailBtn = document.getElementById("copy-email-btn");
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "hello@yourdomain.com";
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = "Copied!";
        showToast("Email address copied to clipboard.");
        window.setTimeout(() => {
          copyEmailBtn.textContent = "Copy";
        }, 2000);
      } catch {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* ------------------------------------------------------------------------
     10. Contact Form Validation & Submission Feedback
     ------------------------------------------------------------------------ */
  const contactForm = document.getElementById("contact-form");
  const nameInput = document.getElementById("contact-name");
  const emailInput = document.getElementById("contact-email");
  const subjectInput = document.getElementById("contact-subject");
  const messageInput = document.getElementById("contact-message");
  const messageCounter = document.getElementById("message-counter");
  const submitBtn = document.getElementById("submit-btn");
  const formStatus = document.getElementById("form-status");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const touchedFields = new Set();

  function getErrorEl(fieldName) {
    return document.getElementById(`error-${fieldName}`);
  }

  function validateField(input) {
    if (!input) return true;
    const value = input.value.trim();
    const name = input.name;
    let errorMsg = "";

    if (name === "name") {
      if (!value) errorMsg = "Please enter your name.";
      else if (value.length < 2) errorMsg = "Name must be at least 2 characters.";
    } else if (name === "email") {
      if (!value) errorMsg = "Please enter your email address.";
      else if (!emailPattern.test(value)) errorMsg = "Please enter a valid email address.";
    } else if (name === "subject") {
      if (!value) errorMsg = "Please add a subject for your message.";
      else if (value.length < 3) errorMsg = "Subject must be at least 3 characters.";
    } else if (name === "message") {
      if (!value) errorMsg = "Please write a brief message.";
      else if (value.length < 10) errorMsg = "Message should be at least 10 characters.";
    }

    const errorEl = getErrorEl(name);
    if (errorEl) {
      errorEl.textContent = errorMsg;
    }

    input.setAttribute("aria-invalid", String(Boolean(errorMsg)));
    input.classList.toggle("is-invalid", Boolean(errorMsg));
    input.classList.toggle("is-valid", !errorMsg && value.length > 0);

    return !errorMsg;
  }

  if (messageInput && messageCounter) {
    const updateCounter = () => {
      messageCounter.textContent = `${messageInput.value.length} / 1000`;
    };
    messageInput.addEventListener("input", updateCounter);
    updateCounter();
  }

  [nameInput, emailInput, subjectInput, messageInput].forEach((input) => {
    if (!input) return;

    input.addEventListener("blur", () => {
      touchedFields.add(input.name);
      validateField(input);
    });

    input.addEventListener("input", () => {
      if (touchedFields.has(input.name) || input.classList.contains("is-invalid")) {
        validateField(input);
      }
    });
  });

  if (contactForm) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const fields = [nameInput, emailInput, subjectInput, messageInput];
      fields.forEach((f) => f && touchedFields.add(f.name));

      const results = fields.map((field) => validateField(field));
      const isFormValid = results.every(Boolean);

      if (!isFormValid) {
        if (formStatus) {
          formStatus.className = "form-status is-error";
          formStatus.textContent = "Please review the highlighted fields before sending.";
        }
        const firstInvalid = fields.find((f) => f && f.classList.contains("is-invalid"));
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      if (formStatus) {
        formStatus.className = "form-status";
        formStatus.textContent = "";
      }

      if (submitBtn) {
        submitBtn.classList.add("is-loading");
        submitBtn.querySelector(".btn-text").textContent = "Sending...";
      }

      const senderName = nameInput ? nameInput.value.trim() : "";
      const senderEmail = emailInput ? emailInput.value.trim() : "";
      const subjectValue = subjectInput ? subjectInput.value.trim() : "";
      const messageValue = messageInput ? messageInput.value.trim() : "";

      const recipientEmail = contactForm.dataset.recipient || "hello@yourdomain.com";
      const customEndpoint = (contactForm.dataset.endpoint || "").trim();

      const formattedBody = [
        `Name: ${senderName}`,
        `Email: ${senderEmail}`,
        `Subject: ${subjectValue}`,
        "",
        "Message:",
        messageValue,
      ].join("\n");

      const mailtoHref = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(
        `[Portfolio Inquiry] ${subjectValue}`
      )}&body=${encodeURIComponent(formattedBody)}`;

      const finalizeSubmission = (deliveryNote) => {
        try {
          const existing = JSON.parse(localStorage.getItem("portfolio_inquiries") || "[]");
          existing.unshift({
            name: senderName,
            email: senderEmail,
            subject: subjectValue,
            message: messageValue,
            submittedAt: new Date().toISOString(),
          });
          localStorage.setItem("portfolio_inquiries", JSON.stringify(existing.slice(0, 10)));
        } catch {
          // Ignore storage errors in restricted browsing modes
        }

        if (submitBtn) {
          submitBtn.classList.remove("is-loading");
          submitBtn.querySelector(".btn-text").textContent = "Send Message";
        }

        contactForm.reset();
        touchedFields.clear();
        fields.forEach((f) => {
          if (!f) return;
          f.classList.remove("is-valid", "is-invalid");
          f.removeAttribute("aria-invalid");
        });
        if (messageCounter) messageCounter.textContent = "0 / 1000";

        if (formStatus) {
          formStatus.className = "form-status is-success";
          formStatus.innerHTML = "";

          const summaryP = document.createElement("p");
          summaryP.textContent = deliveryNote;
          formStatus.appendChild(summaryP);

          const actionsWrap = document.createElement("div");
          actionsWrap.className = "form-receipt-actions";

          const mailBtn = document.createElement("a");
          mailBtn.href = mailtoHref;
          mailBtn.className = "btn btn-primary btn-sm";
          mailBtn.textContent = "Open in Email App";

          const copyBtn = document.createElement("button");
          copyBtn.type = "button";
          copyBtn.className = "btn btn-glass btn-sm";
          copyBtn.textContent = "Copy Formatted Inquiry";
          copyBtn.addEventListener("click", async () => {
            try {
              await navigator.clipboard.writeText(formattedBody);
              copyBtn.textContent = "Copied!";
              showToast("Formatted inquiry copied to clipboard.");
            } catch {
              showToast("Copy unavailable in this browser context.");
            }
          });

          actionsWrap.appendChild(mailBtn);
          actionsWrap.appendChild(copyBtn);
          formStatus.appendChild(actionsWrap);
        }

        showToast("Message prepared & sent successfully!");
      };

      if (customEndpoint) {
        fetch(customEndpoint, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name: senderName,
            email: senderEmail,
            subject: subjectValue,
            message: messageValue,
          }),
        })
          .then((res) => {
            if (!res.ok) throw new Error("Request failed");
            finalizeSubmission(
              `Thank you, ${senderName}! Your message has been delivered to ${recipientEmail}.`
            );
          })
          .catch(() => {
            finalizeSubmission(
              `Thank you, ${senderName}! Your inquiry is ready—use "Open in Email App" below to send directly to ${recipientEmail}.`
            );
          });
      } else {
        window.setTimeout(() => {
          finalizeSubmission(
            `Thank you, ${senderName}! Your inquiry ("${subjectValue}") is saved and ready—click "Open in Email App" below to send it directly to ${recipientEmail}.`
          );
        }, 500);
      }
    });
  }
});
