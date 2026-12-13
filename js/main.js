/* Plain JavaScript: navigation, hero slideshow, scroll animations, portfolio,
   project dialog and email enquiries. No framework, build step, tracking,
   or external JavaScript is needed. */
(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const hasObserver = "IntersectionObserver" in window;

  /* ------------------------------------------------------------------
     Header: solid on scroll, hide when scrolling down, progress bar
     ------------------------------------------------------------------ */
  const header = $("[data-header]");
  const progressBar = $(".scroll-progress span");
  const whatsappFloat = $("[data-whatsapp-float]");
  let lastScrollY = window.scrollY;
  let scrollTicking = false;

  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    header.classList.toggle("is-scrolled", y > 40);
    const menuOpen = document.body.classList.contains("is-menu-open");
    header.classList.toggle("is-hidden", !menuOpen && y > 640 && y > lastScrollY + 2);
    if (y < lastScrollY - 2 || y < 640) header.classList.remove("is-hidden");
    lastScrollY = y;
    progressBar.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);
    whatsappFloat.classList.toggle("is-visible", y > 500);
    updateParallax();
    scrollTicking = false;
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!scrollTicking) {
        scrollTicking = true;
        requestAnimationFrame(onScroll);
      }
    },
    { passive: true },
  );
  // Keyboard users reaching any element under the fixed header should see it.
  document.addEventListener("focusin", () => header.classList.remove("is-hidden"));

  /* ------------------------------------------------------------------
     Mobile navigation
     ------------------------------------------------------------------ */
  const menuToggle = $(".menu-toggle");
  const navigation = $("#primary-navigation");
  const mobileViewport = window.matchMedia("(max-width: 900px)");

  function setMenu(open, returnFocus = false) {
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
    navigation.classList.toggle("is-open", open);
    header.classList.toggle("is-menu-open", open);
    document.body.classList.toggle("is-menu-open", open);
    if (open) header.classList.remove("is-hidden");
    if (returnFocus) menuToggle.focus();
  }

  menuToggle.addEventListener("click", () => {
    setMenu(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (!navigation.classList.contains("is-open")) return;
    if (event.key === "Escape") setMenu(false, true);
    if (event.key !== "Tab") return;
    const links = $$("a", navigation);
    const lastLink = links[links.length - 1];
    if (event.shiftKey && document.activeElement === menuToggle) {
      event.preventDefault();
      lastLink.focus();
    } else if (!event.shiftKey && document.activeElement === lastLink) {
      event.preventDefault();
      menuToggle.focus();
    }
  });
  mobileViewport.addEventListener("change", () => setMenu(false));

  /* ------------------------------------------------------------------
     Active section in the navigation
     ------------------------------------------------------------------ */
  const navLinks = $$(".nav-link");
  if (hasObserver) {
    const sectionsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            const current = link.hash === `#${entry.target.id}`;
            link.classList.toggle("is-active", current);
            if (current) link.setAttribute("aria-current", "location");
            else link.removeAttribute("aria-current");
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    $$("main section[id]").forEach((section) => sectionsObserver.observe(section));
  }

  /* ------------------------------------------------------------------
     Hero slideshow: advances when the active progress bar finishes
     ------------------------------------------------------------------ */
  const slides = $$(".hero-slide");
  const slideDots = $$(".slide-dot");
  const slideControls = $(".hero-controls");
  const pauseButton = $("[data-slide-pause]");
  const slideCaption = $("[data-slide-caption]");
  const captions = ["Concrete works", "Site operations", "Foundations", "Completed buildings"];
  let currentSlide = 0;
  let slidesPaused = reduceMotion.matches;

  function showSlide(index) {
    const next = (index + slides.length) % slides.length;
    if (next === currentSlide && slides[next].classList.contains("is-active")) {
      restartProgress(slideDots[next]);
      return;
    }
    const previous = slides[currentSlide];
    previous.classList.remove("is-active");
    previous.classList.add("is-leaving");
    window.setTimeout(() => previous.classList.remove("is-leaving"), 1700);
    slides[next].classList.add("is-active");
    slideDots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === next);
      dot.classList.toggle("is-done", i < next);
      if (i === next) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    restartProgress(slideDots[next]);
    slideCaption.textContent = captions[next] || "";
    currentSlide = next;
  }

  function restartProgress(dot) {
    dot.classList.remove("is-active");
    void dot.offsetWidth; // Reflow so the CSS progress animation restarts.
    dot.classList.add("is-active");
  }

  function setSlidesPaused(paused) {
    slidesPaused = paused;
    slideControls.classList.toggle("is-paused", paused);
    pauseButton.setAttribute("aria-label", paused ? "Play slideshow" : "Pause slideshow");
    pauseButton.querySelector("use").setAttribute("href", paused ? "#icon-play" : "#icon-pause");
  }

  if (slides.length > 1) {
    // The ::after progress bar's animationend is dispatched to its span.
    slideDots.forEach((dot, i) => {
      dot.addEventListener("click", () => showSlide(i));
      dot.querySelector("span").addEventListener("animationend", () => {
        if (!slidesPaused && !reduceMotion.matches && i === currentSlide) showSlide(currentSlide + 1);
      });
    });
    pauseButton.addEventListener("click", () => setSlidesPaused(!slidesPaused));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && !slidesPaused) slideControls.classList.add("is-paused");
      else if (!slidesPaused) slideControls.classList.remove("is-paused");
    });
    setSlidesPaused(slidesPaused);
    // With reduced motion the slideshow never plays itself; photos stay selectable.
    if (reduceMotion.matches) pauseButton.hidden = true;
  }

  /* ------------------------------------------------------------------
     Scroll reveal, staggered within groups
     ------------------------------------------------------------------ */
  $$("[data-reveal-group]").forEach((group) => {
    $$("[data-reveal]", group).forEach((item, i) => item.style.setProperty("--d", `${i * 0.09}s`));
  });
  // Siblings revealed together (eyebrow → title → text) get a small cascade too.
  $$(".section-head, .about-copy, .gallery-head, .contact-copy").forEach((block) => {
    [...block.querySelectorAll(":scope > [data-reveal], :scope > div > [data-reveal]")].forEach((item, i) => {
      if (!item.style.getPropertyValue("--d")) item.style.setProperty("--d", `${i * 0.08}s`);
    });
  });

  const revealTargets = $$("[data-reveal], [data-process]");
  if (hasObserver && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    revealTargets.forEach((target) => revealObserver.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------
     Count-up statistics
     ------------------------------------------------------------------ */
  const counters = $$("[data-count]");
  function runCounter(element) {
    const target = Number(element.dataset.count);
    const from = Number(element.dataset.countFrom || 0);
    const duration = 1800;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      element.textContent = Math.round(from + (target - from) * eased);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  if (hasObserver && !reduceMotion.matches) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 },
    );
    counters.forEach((counter) => {
      counter.textContent = counter.dataset.countFrom || "0";
      counterObserver.observe(counter);
    });
  }

  /* ------------------------------------------------------------------
     Gentle parallax on marked images
     ------------------------------------------------------------------ */
  const parallaxItems = $$("[data-parallax]");
  function updateParallax() {
    if (reduceMotion.matches) return;
    const viewport = window.innerHeight;
    parallaxItems.forEach((item) => {
      const rect = item.parentElement.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > viewport) return;
      const speed = Number(item.dataset.parallax) || 0.1;
      const offset = (rect.top + rect.height / 2 - viewport / 2) * speed * -1;
      item.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
    });
  }

  /* ------------------------------------------------------------------
     Gallery marquee: duplicate items for a seamless loop
     ------------------------------------------------------------------ */
  const gallerySection = $(".gallery-section");
  const galleryPause = $("[data-gallery-pause]");
  $$("[data-marquee]").forEach((row) => {
    const track = $(".gallery-track, .marquee-track", row);
    [...track.children].forEach((item) => {
      const clone = item.cloneNode(true);
      clone.setAttribute("aria-hidden", "true");
      $$("img", clone).forEach((img) => (img.alt = ""));
      track.append(clone);
    });
    row.classList.add("is-ready");
  });
  function setGalleryPaused(paused) {
    gallerySection.classList.toggle("is-paused", paused);
    galleryPause.setAttribute("aria-pressed", String(paused));
    galleryPause.querySelector("span").textContent = paused ? "Play motion" : "Pause motion";
    galleryPause.querySelector("use").setAttribute("href", paused ? "#icon-play" : "#icon-pause");
  }
  galleryPause.addEventListener("click", () =>
    setGalleryPaused(!gallerySection.classList.contains("is-paused")),
  );
  if (reduceMotion.matches) galleryPause.hidden = true;

  /* ------------------------------------------------------------------
     Services: one open at a time, matching photograph alongside
     ------------------------------------------------------------------ */
  const services = $$(".service");
  const serviceImages = $$(".service-media-frame img");
  const serviceCurrent = $("[data-service-current]");
  services.forEach((service) => {
    service.addEventListener("toggle", () => {
      if (!service.open) return;
      services.forEach((other) => {
        if (other !== service) other.open = false;
      });
      const index = Number(service.dataset.serviceIndex) || 0;
      serviceImages.forEach((img, i) => img.classList.toggle("is-active", i === index));
      serviceCurrent.textContent = String(index + 1).padStart(2, "0");
    });
  });

  /* ------------------------------------------------------------------
     Projects: filters, sliding indicator, load more
     ------------------------------------------------------------------ */
  const projects = window.HENBOAK_PROJECTS || [];
  const categoryNames = {
    institutional: "Institutional",
    residential: "Residential",
    infrastructure: "Infrastructure",
  };
  const projectGrid = $("#project-grid");
  const loadButton = $("#load-projects");
  const projectCount = $("#project-count");
  const filterGroup = $(".project-filters");
  const filterIndicator = $(".filter-indicator");
  let activeFilter = "all";
  let showAll = false;

  function makeIcon(name) {
    const namespace = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(namespace, "svg");
    svg.classList.add("icon");
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(namespace, "use");
    use.setAttribute("href", `#icon-${name}`);
    svg.append(use);
    return svg;
  }

  // Build project elements with textContent rather than inserting HTML strings.
  function makeProjectCard(project, index, animate) {
    const card = document.createElement("article");
    card.className = "project-card";
    if (animate && !reduceMotion.matches) {
      card.classList.add("is-entering");
      card.style.setProperty("--n", index);
    }
    const link = document.createElement("a");
    link.className = "project-open";
    link.href = "https://www.henboakengineering.com/projects";
    link.dataset.project = project.id;
    link.setAttribute("aria-haspopup", "dialog");
    const imageWrap = document.createElement("div");
    imageWrap.className = "project-image";
    const image = document.createElement("img");
    image.src = `assets/images/projects/${project.image}`;
    image.alt = project.alt;
    image.loading = "lazy";
    image.decoding = "async";
    image.width = 1200;
    image.height = 900;
    imageWrap.append(image);
    const info = document.createElement("div");
    info.className = "project-info";
    const tag = document.createElement("span");
    tag.className = "project-tag";
    tag.textContent = categoryNames[project.category];
    const title = document.createElement("h3");
    title.textContent = project.title;
    info.append(tag, title);
    link.append(imageWrap, info);
    card.append(link);
    return card;
  }

  function renderProjects({ animateFrom = 0 } = {}) {
    const filtered = projects.filter(
      (project) => activeFilter === "all" || project.category === activeFilter,
    );
    const visible = showAll ? filtered : filtered.slice(0, 6);
    projectGrid.replaceChildren(
      ...visible.map((project, i) =>
        makeProjectCard(project, Math.max(0, i - animateFrom), i >= animateFrom),
      ),
    );
    projectCount.textContent = `Showing ${visible.length} of ${filtered.length}`;
    loadButton.hidden = visible.length >= filtered.length;
    loadButton.replaceChildren(
      document.createTextNode(`View all ${filtered.length} projects `),
      makeIcon("plus"),
    );
  }

  function moveIndicator() {
    const active = $(".filter-button.is-active", filterGroup);
    if (!active || !active.offsetWidth) return;
    filterIndicator.style.width = `${active.offsetWidth}px`;
    filterIndicator.style.transform = `translateX(${active.offsetLeft}px)`;
    filterGroup.classList.add("has-indicator");
  }

  if (projects.length) {
    $("[data-total-count]").textContent = projects.length;
    renderProjects();
    $$(".filter-button").forEach((button) => {
      button.addEventListener("click", () => {
        if (button.dataset.filter === activeFilter) return;
        activeFilter = button.dataset.filter;
        showAll = false;
        $$(".filter-button").forEach((filter) => {
          const selected = filter === button;
          filter.classList.toggle("is-active", selected);
          filter.setAttribute("aria-pressed", String(selected));
        });
        moveIndicator();
        renderProjects({ animateFrom: 0 });
      });
    });
    loadButton.addEventListener("click", () => {
      const previousCount = projectGrid.children.length;
      showAll = true;
      renderProjects({ animateFrom: previousCount });
      // The load button disappears; move focus to the first newly revealed project.
      projectGrid.children[previousCount]?.querySelector("a")?.focus({ preventScroll: true });
    });
    moveIndicator();
    window.addEventListener("resize", moveIndicator);
    if (document.fonts) document.fonts.ready.then(moveIndicator);
  }

  /* ------------------------------------------------------------------
     Project dialog (native dialog handles focus and Escape)
     ------------------------------------------------------------------ */
  const dialog = $("#project-dialog");
  const enquiryMessage = $("#message");
  const enquiryService = $("#service");
  let selectedProject = null;

  projectGrid.addEventListener("click", (event) => {
    const link = event.target.closest("[data-project]");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const project = projects.find((item) => item.id === link.dataset.project);
    if (!project || typeof dialog.showModal !== "function") return;
    event.preventDefault();
    selectedProject = project;
    $("#dialog-image").src = `assets/images/projects/${project.image}`;
    $("#dialog-image").alt = project.alt;
    $("#dialog-category").textContent = `${categoryNames[project.category]} · Ghana`;
    $("#dialog-title").textContent = project.title;
    $("#dialog-description").textContent = project.description;
    dialog.showModal();
    document.body.classList.add("is-dialog-open");
  });
  $(".dialog-close", dialog).addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      dialog.close();
  });
  dialog.addEventListener("close", () => document.body.classList.remove("is-dialog-open"));
  $("#dialog-enquire").addEventListener("click", (event) => {
    event.preventDefault();
    if (selectedProject) {
      enquiryService.value =
        selectedProject.category === "infrastructure"
          ? "Civil & infrastructure works"
          : "Building construction";
      if (!enquiryMessage.value.trim())
        enquiryMessage.value = `I’d like to discuss a project similar to ${selectedProject.title}. `;
    }
    dialog.close();
    $("#contact").scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth" });
    $("#full-name").focus({ preventScroll: true });
  });

  $$("[data-service]").forEach((link) => {
    link.addEventListener("click", () => {
      enquiryService.value = link.dataset.service;
    });
  });

  /* ------------------------------------------------------------------
     Enquiry form: sent through FormSubmit (formsubmit.co) to
     info@henboakengineering.com, with copies to projects@ and the company Gmail
     (set by the hidden _cc field in index.html). Without JavaScript the form
     posts to FormSubmit directly.
     ------------------------------------------------------------------ */
  const enquiryForm = $("#enquiry-form");
  const formStatus = $("#form-status");
  const submitButton = $(".form-submit", enquiryForm);
  const submitLabel = submitButton.innerHTML;
  const FORM_ENDPOINT = "https://formsubmit.co/ajax/info@henboakengineering.com";

  function setFormStatus(message, success) {
    formStatus.textContent = message;
    formStatus.classList.toggle("is-success", Boolean(success));
  }

  enquiryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!enquiryForm.reportValidity()) return;
    const data = new FormData(enquiryForm);
    // Bots fill the hidden honeypot field; quietly ignore those submissions.
    if (String(data.get("_honey") || "")) return;
    const name = String(data.get("name") || "").trim();
    const service = String(data.get("service") || "") || "General enquiry";
    data.set("_subject", `New project enquiry — ${service} — ${name}`);
    data.set("service", service);
    data.set("_replyto", String(data.get("email") || "").trim());

    submitButton.disabled = true;
    submitButton.textContent = "Sending…";
    setFormStatus("", false);
    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || String(result.success) !== "true") throw new Error(result.message || "Send failed");
      enquiryForm.reset();
      setFormStatus(`Thank you, ${name.split(" ")[0] || "there"}! Your enquiry has been sent. Our team will get back to you soon.`, true);
    } catch (error) {
      setFormStatus(
        "Sorry, your enquiry could not be sent. Please email info@henboakengineering.com or message us on WhatsApp at +233 50 105 5653.",
        false,
      );
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = submitLabel;
    }
  });

  $("#current-year").textContent = new Date().getFullYear();
  onScroll();
})();
