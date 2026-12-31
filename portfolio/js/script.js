/* ==========================================================================
   Chetan Kumar Guguloth — Portfolio Interactions (Vanilla JavaScript)
   Handles mobile nav, active section highlighting, smooth scrolling,
   image/link placeholders, resume checks, email copy, contact form
   validation with mailto fallback, and back-to-top control.
   ========================================================================== */

(function () {
  "use strict";

  const CONTACT_EMAIL = "chetankumarguguloth@gmail.com";
  const MOBILE_BREAKPOINT = 1024;
  const BACK_TO_TOP_THRESHOLD = 420;

  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.hidden = false;

    if (toastTimer) {
      window.clearTimeout(toastTimer);
    }

    toastTimer = window.setTimeout(function () {
      toast.hidden = true;
    }, 3800);
  }

  /* ------------------------------------------------------------------------
     1. Footer year
     ------------------------------------------------------------------------ */
  function initYear() {
    const yearEl = document.getElementById("current-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  /* ------------------------------------------------------------------------
     2. Mobile navigation open / close with keyboard accessibility
     ------------------------------------------------------------------------ */
  function initMobileNav() {
    const toggle = document.getElementById("nav-toggle");
    const nav = document.getElementById("primary-nav");
    if (!toggle || !nav) return;

    function setMenuOpen(isOpen) {
      nav.classList.toggle("is-open", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    }

    toggle.addEventListener("click", function () {
      const nextState = toggle.getAttribute("aria-expanded") !== "true";
      setMenuOpen(nextState);
    });

    // Close menu when clicking any navigation link or button inside the drawer
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (window.innerWidth <= MOBILE_BREAKPOINT) {
          setMenuOpen(false);
        }
      });
    });

    // Close on Escape key and return focus to toggle
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setMenuOpen(false);
        toggle.focus();
      }
    });

    // Close when clicking outside the header
    document.addEventListener("click", function (event) {
      const header = document.getElementById("site-header");
      if (nav.classList.contains("is-open") && header && !header.contains(event.target)) {
        setMenuOpen(false);
      }
    });

    // Reset state when resizing back to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > MOBILE_BREAKPOINT && nav.classList.contains("is-open")) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Active navigation section highlighting
     ------------------------------------------------------------------------ */
  function initActiveNavHighlighting() {
    const navLinks = Array.from(document.querySelectorAll(".primary-nav .nav-link"));
    if (!navLinks.length) return;

    const sectionMap = new Map();
    navLinks.forEach(function (link) {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        const target = document.querySelector(href);
        if (target) {
          sectionMap.set(target.id, link);
        }
      }
    });

    const sections = Array.from(sectionMap.keys())
      .map(function (id) { return document.getElementById(id); })
      .filter(Boolean);

    if (!sections.length) return;

    function setActiveLink(id) {
      navLinks.forEach(function (link) {
        const isActive = link.getAttribute("href") === "#" + id;
        link.classList.toggle("active", isActive);
        if (isActive) {
          link.setAttribute("aria-current", "true");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    }

    function updateFromScroll() {
      const headerOffset = (document.getElementById("site-header")?.offsetHeight || 68) + 48;
      const scrollPosition = window.scrollY + headerOffset;

      // Ensure last section activates when scrolled to the bottom
      const nearBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
      if (nearBottom) {
        const lastSection = sections[sections.length - 1];
        setActiveLink(lastSection.id);
        return;
      }

      let activeId = sections[0].id;
      sections.forEach(function (section) {
        if (section.offsetTop <= scrollPosition) {
          activeId = section.id;
        }
      });
      setActiveLink(activeId);
    }

    let ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            updateFromScroll();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    updateFromScroll();
  }

  /* ------------------------------------------------------------------------
     4. Smooth scrolling with accessible focus handling
     ------------------------------------------------------------------------ */
  function initSmoothScroll() {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener("click", function (event) {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;

        const target = document.querySelector(href);
        if (!target) return;

        event.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });

        if (window.history && window.history.pushState) {
          window.history.pushState(null, "", href);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     5. Graceful image placeholders (swap cleanly if local asset is missing)
     ------------------------------------------------------------------------ */
  function initMediaFallbacks() {
    document.querySelectorAll("[data-media-wrapper]").forEach(function (wrapper) {
      const img = wrapper.querySelector("[data-fallback-img]");
      if (!img) return;

      function showImage() {
        wrapper.classList.add("has-image");
      }

      function showPlaceholder() {
        wrapper.classList.remove("has-image");
      }

      img.addEventListener("error", showPlaceholder);
      img.addEventListener("load", function () {
        if (img.naturalWidth > 0) {
          showImage();
        } else {
          showPlaceholder();
        }
      });

      if (img.complete) {
        if (img.naturalWidth > 0) {
          showImage();
        } else {
          showPlaceholder();
        }
      }
    });
  }

  /* ------------------------------------------------------------------------
     6. Placeholder project links (honest notice instead of dead links)
     ------------------------------------------------------------------------ */
  function initPlaceholderLinks() {
    document.querySelectorAll("[data-placeholder-link]").forEach(function (button) {
      button.addEventListener("click", function () {
        const message = button.getAttribute("data-placeholder-link");
        if (message) {
          showToast(message);
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     7. Resume download check (handles missing PDF gracefully over HTTP)
     ------------------------------------------------------------------------ */
  function initResumeLinks() {
    const resumeLinks = document.querySelectorAll("[data-resume-download]");
    if (!resumeLinks.length) return;

    resumeLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        const href = link.getAttribute("href");
        if (!href) return;

        // Over file:// protocol, let the browser handle the download directly.
        if (window.location.protocol !== "http:" && window.location.protocol !== "https:") {
          return;
        }

        event.preventDefault();
        fetch(href, { method: "HEAD" })
          .then(function (response) {
            if (!response.ok) {
              showToast(
                "Resume PDF not found yet. Add Chetan_Kumar_Resume.pdf to assets/resume/ to enable download."
              );
              return;
            }
            const tempLink = document.createElement("a");
            tempLink.href = href;
            tempLink.download = link.getAttribute("download") || "Chetan_Kumar_Resume.pdf";
            document.body.appendChild(tempLink);
            tempLink.click();
            tempLink.remove();
          })
          .catch(function () {
            showToast(
              "Unable to verify resume file. Add Chetan_Kumar_Resume.pdf to assets/resume/."
            );
          });
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Copy email address helper
     ------------------------------------------------------------------------ */
  function initCopyEmail() {
    const copyBtn = document.getElementById("copy-email");
    if (!copyBtn) return;

    let resetTimer = null;

    copyBtn.addEventListener("click", function () {
      const resetLabel = function () {
        if (resetTimer) window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(function () {
          copyBtn.textContent = "Copy";
        }, 2200);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(CONTACT_EMAIL)
          .then(function () {
            copyBtn.textContent = "Copied";
            showToast("Email address copied to clipboard.");
            resetLabel();
          })
          .catch(function () {
            showToast("Could not copy automatically. Please select the email address.");
          });
      } else {
        showToast("Please select and copy " + CONTACT_EMAIL);
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Contact form validation with honest mailto fallback
     ------------------------------------------------------------------------ */
  function initContactForm() {
    const form = document.getElementById("contact-form");
    const statusBox = document.getElementById("form-status");
    if (!form || !statusBox) return;

    const fields = {
      fullName: {
        input: document.getElementById("full-name"),
        error: document.getElementById("full-name-error"),
        validate: function (val) {
          if (!val) return "Please enter your full name.";
          if (val.length < 2) return "Name must be at least 2 characters.";
          return "";
        }
      },
      emailAddress: {
        input: document.getElementById("email-address"),
        error: document.getElementById("email-address-error"),
        validate: function (val) {
          if (!val) return "Please enter your email address.";
          const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailPattern.test(val)) return "Please enter a valid email address.";
          return "";
        }
      },
      subject: {
        input: document.getElementById("subject"),
        error: document.getElementById("subject-error"),
        validate: function (val) {
          if (!val) return "Please enter a subject.";
          if (val.length < 3) return "Subject must be at least 3 characters.";
          return "";
        }
      },
      message: {
        input: document.getElementById("message"),
        error: document.getElementById("message-error"),
        validate: function (val) {
          if (!val) return "Please enter your message.";
          if (val.length < 10) return "Message must be at least 10 characters.";
          return "";
        }
      }
    };

    function validateField(key) {
      const field = fields[key];
      const value = field.input.value.trim();
      const message = field.validate(value);

      field.error.textContent = message;
      field.input.setAttribute("aria-invalid", message ? "true" : "false");
      return !message;
    }

    Object.keys(fields).forEach(function (key) {
      const input = fields[key].input;
      if (!input) return;

      input.addEventListener("blur", function () {
        if (input.value.trim() !== "") {
          validateField(key);
        }
      });

      input.addEventListener("input", function () {
        if (input.getAttribute("aria-invalid") === "true") {
          validateField(key);
        }
      });
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      statusBox.hidden = true;
      statusBox.textContent = "";

      let firstInvalid = null;
      let isFormValid = true;

      Object.keys(fields).forEach(function (key) {
        const valid = validateField(key);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalid) {
            firstInvalid = fields[key].input;
          }
        }
      });

      if (!isFormValid) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = fields.fullName.input.value.trim();
      const email = fields.emailAddress.input.value.trim();
      const subject = fields.subject.input.value.trim();
      const message = fields.message.input.value.trim();

      const emailBody =
        "Hi Chetan,\n\n" +
        message +
        "\n\n---\nFrom: " +
        name +
        "\nReply-to: " +
        email;

      const mailtoUrl =
        "mailto:" +
        CONTACT_EMAIL +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(emailBody);

      // Build transparent confirmation UI safely without innerHTML
      const intro = document.createElement("span");
      intro.textContent =
        "Validation passed. Because no backend email server is configured on this static site, your message was not sent automatically. ";

      const draftLink = document.createElement("a");
      draftLink.href = mailtoUrl;
      draftLink.textContent = "Open pre-filled email draft";

      const outro = document.createElement("span");
      outro.textContent = " in your email client to send it to " + CONTACT_EMAIL + ".";

      statusBox.appendChild(intro);
      statusBox.appendChild(draftLink);
      statusBox.appendChild(outro);
      statusBox.hidden = false;

      // Trigger the user's default email client as the fallback
      window.location.href = mailtoUrl;
    });
  }

  /* ------------------------------------------------------------------------
     10. Back-to-top button (smooth fade + lift)
     ------------------------------------------------------------------------ */
  function initBackToTop() {
    const btn = document.getElementById("back-to-top");
    if (!btn) return;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function updateVisibility() {
      btn.classList.toggle("is-visible", window.scrollY >= BACK_TO_TOP_THRESHOLD);
    }

    btn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth"
      });
    });

    window.addEventListener("scroll", updateVisibility, { passive: true });
    updateVisibility();
  }

  /* ------------------------------------------------------------------------
     11. Top scroll progress bar
     ------------------------------------------------------------------------ */
  function initScrollProgress() {
    const bar = document.getElementById("scroll-progress");
    if (!bar) return;

    let ticking = false;

    function updateBar() {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
    }

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            updateBar();
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    window.addEventListener("resize", updateBar, { passive: true });
    updateBar();
  }

  /* ------------------------------------------------------------------------
     12. Scroll-triggered reveal animations with subtle sibling staggering
     ------------------------------------------------------------------------ */
  function initScrollReveals() {
    const targets = Array.from(
      document.querySelectorAll(
        ".section-header, .about-copy, .info-card, .skill-card, .timeline-item, .project-card, .cert-card, .achievement-item, .education-card, .contact-card, .contact-form"
      )
    );
    if (!targets.length) return;

    // Assign subtle staggered delays within each parent group
    const parentCounts = new Map();
    targets.forEach(function (el) {
      el.classList.add("reveal");
      const parent = el.parentElement;
      const count = parentCounts.get(parent) || 0;
      const delay = Math.min(count * 65, 390);
      el.style.setProperty("--reveal-delay", delay + "ms");
      parentCounts.set(parent, count + 1);
    });

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("is-revealed");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );

    targets.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     13. Interactive 3D perspective tilt & specular sheen (desktop pointers)
     ------------------------------------------------------------------------ */
  function initCardTilt3D() {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (prefersReducedMotion || !finePointer) return;

    const tiltElements = Array.from(
      document.querySelectorAll(
        "[data-tilt], .skill-card, .cert-card, .project-card, .info-card, .experience-card, .education-card"
      )
    );

    tiltElements.forEach(function (el) {
      el.classList.add("tilt-3d");

      const customMax = parseFloat(el.getAttribute("data-tilt-max"));
      const isWide = el.classList.contains("project-card") || el.classList.contains("experience-card") || el.classList.contains("education-card");
      const maxAngle = !Number.isNaN(customMax) ? customMax : (isWide ? 3.2 : 6.5);
      let frameId = null;

      function applyTilt(clientX, clientY) {
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const px = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
        const py = Math.min(1, Math.max(0, (clientY - rect.top) / rect.height));

        const rotateY = (px - 0.5) * 2 * maxAngle;
        const rotateX = (0.5 - py) * 2 * maxAngle;

        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        el.style.transform =
          "perspective(1000px) rotateX(" +
          rotateX.toFixed(2) +
          "deg) rotateY(" +
          rotateY.toFixed(2) +
          "deg) translateZ(6px)";
      }

      el.addEventListener("pointerenter", function () {
        el.classList.add("is-tilting");
      });

      el.addEventListener("pointermove", function (event) {
        if (event.pointerType !== "mouse") return;
        if (frameId) window.cancelAnimationFrame(frameId);
        const x = event.clientX;
        const y = event.clientY;
        frameId = window.requestAnimationFrame(function () {
          applyTilt(x, y);
        });
      });

      function resetTilt() {
        if (frameId) window.cancelAnimationFrame(frameId);
        el.classList.remove("is-tilting");
        el.style.transform = "";
      }

      el.addEventListener("pointerleave", resetTilt);
      el.addEventListener("pointercancel", resetTilt);
    });
  }

  /* ------------------------------------------------------------------------
     Initialize
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", function () {
    initYear();
    initMobileNav();
    initActiveNavHighlighting();
    initSmoothScroll();
    initMediaFallbacks();
    initPlaceholderLinks();
    initResumeLinks();
    initCopyEmail();
    initContactForm();
    initBackToTop();
    initScrollProgress();
    initScrollReveals();
    initCardTilt3D();
  });
})();
