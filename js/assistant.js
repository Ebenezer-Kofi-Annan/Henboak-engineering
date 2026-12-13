/* HenBoak Assistant: a chat helper that answers common questions from the
   company information on this website and hands visitors to WhatsApp, phone
   or the enquiry form. It runs entirely in the browser.

   To connect a real AI model later, set AI_ENDPOINT to a server URL that
   accepts POST { message, history } and returns { reply }. Never put an API
   key in this file: keep it on the server. */
(() => {
  "use strict";

  const AI_ENDPOINT = "";

  const PHONE = "+233 50 105 5653";
  const TEL = "tel:+233501055653";
  const WHATSAPP = "https://wa.me/233501055653";
  const EMAIL = "info@henboakengineering.com";

  const contactActions = [
    { label: "WhatsApp us", href: WHATSAPP, kind: "whatsapp" },
    { label: "Call " + PHONE, href: TEL },
    { label: "Send an enquiry", enquiry: "" },
  ];

  /* ---------- What the assistant knows ---------- */
  // Each topic lists keywords (matched as word starts) and the reply to give.
  const topics = [
    {
      id: "greeting",
      keys: ["hi", "hello", "hey", "good morning", "good afternoon", "good evening", "akwaaba"],
      reply: "Hello, and welcome to HenBoak Engineering & Construction! 👋\nHow can I help you today?",
      chips: ["Our services", "See projects", "Get a quote", "Contact details"],
    },
    {
      id: "services",
      keys: ["service", "offer", "what do you do", "what you do", "speciali", "expertise", "provide"],
      reply:
        "We’re one partner from concept to completion. Our services:\n• Building construction\n• Civil & infrastructure works\n• Design & engineering\n• Project management\n• Surveying & property",
      chips: ["Building construction", "Civil works", "Design & engineering", "Project management", "Surveying & property"],
    },
    {
      id: "building",
      keys: ["building construction", "build", "house", "home", "residen", "bedroom", "storey", "hostel", "commercial", "office building", "apartment"],
      reply:
        "We build residential, commercial and institutional buildings, with attention to the details that matter.\nOur portfolio includes private homes (four-, five- and six-bedroom residences), a hostel in Cape Coast, and school and office buildings.",
      actions: [{ label: "Discuss a building project", enquiry: "Building construction" }],
      chips: ["See projects", "Get a quote"],
    },
    {
      id: "civil",
      keys: ["civil", "road", "infrastructure", "bridge", "drain", "culvert", "earthwork"],
      reply:
        "We deliver civil engineering and infrastructure works that connect communities, such as road works. One example is the Techimantia–Bechem Road project.",
      actions: [{ label: "Discuss an infrastructure project", enquiry: "Civil & infrastructure works" }],
      chips: ["See projects", "Get a quote"],
    },
    {
      id: "design",
      keys: ["design", "drawing", "architect", "structural", "plan for", "blueprint", "cad", "simulation"],
      reply:
        "Our design team prepares architectural and structural drawings, mechanical CAD and simulation analysis to guide informed project decisions.",
      actions: [{ label: "Discuss your design needs", enquiry: "Design & engineering" }],
      chips: ["Our services", "How you work"],
    },
    {
      id: "management",
      keys: ["project management", "manage", "supervis", "consult", "site management", "pre-construction", "coordinat"],
      reply:
        "We offer planning, coordination, site management and specialist consultancy to move your project forward with clarity.",
      actions: [{ label: "Talk to our project team", enquiry: "Project management" }],
      chips: ["How you work", "Contact details"],
    },
    {
      id: "survey",
      keys: ["survey", "land", "plot", "property", "acre", "site plan", "for sale", "buy land"],
      reply:
        "We provide surveying expertise alongside land and property services to support your next development or investment.",
      actions: [{ label: "Ask about surveying or property", enquiry: "Surveying & property" }],
      chips: ["Contact details", "Get a quote"],
    },
    {
      id: "projects",
      keys: ["project", "portfolio", "work you", "past work", "experience", "example", "done before", "completed", "track record"],
      reply:
        "Some of our work:\n• TEPA and Bibiani Ghana Audit Service buildings\n• Yaa Asantewaa SHS, OMESS SHS and ODOMASE SHS\n• Techimantia–Bechem Road\n• Private homes and a hostel in Cape Coast",
      actions: [{ label: "View all projects", href: "#projects" }],
      chips: ["Schools", "Homes", "Get a quote"],
    },
    {
      id: "schools",
      keys: ["school", "shs", "classroom", "education", "institution", "government", "public"],
      reply:
        "Our institutional work includes Yaa Asantewaa SHS, OMESS SHS (including its Home Economics block), ODOMASE SHS, and Ghana Audit Service buildings in TEPA and Bibiani.",
      actions: [{ label: "View institutional projects", href: "#projects" }],
      chips: ["Get a quote", "Contact details"],
    },
    {
      id: "homes",
      keys: ["homes"],
      reply:
        "Our residential work includes four-, five- and six-bedroom private houses (one and two storeys), residential substructure works, and a private hostel in Cape Coast.",
      actions: [{ label: "Discuss a building project", enquiry: "Building construction" }],
      chips: ["See projects", "Get a quote"],
    },
    {
      id: "quote",
      keys: ["quote", "price", "cost", "how much", "estimate", "budget", "charge", "fee", "afford", "rate"],
      reply:
        "Every project is different, so prices depend on your site, design and scope. Share a few details about your project and our team will get back to you with next steps.",
      actions: [{ label: "Start an enquiry", enquiry: "" }, { label: "WhatsApp us", href: WHATSAPP, kind: "whatsapp" }],
    },
    {
      id: "location",
      keys: ["where", "location", "located", "address", "office", "find you", "visit", "bekwai", "sawaba", "direction"],
      reply:
        "Our head office is in Sawaba, Asante Bekwai (near the Regional Police HQ), Ashanti South, Ghana.\nOur Canadian branch office, at 86 Terra Nova Road, St. John’s, NL, is in development.",
      chips: ["Contact details", "Areas you serve"],
    },
    {
      id: "areas",
      keys: ["area", "region", "serve", "cover", "kumasi", "accra", "outside", "travel", "town", "city", "across ghana"],
      reply:
        "We work across Ghana. Our projects include work in Tepa, Bibiani, Techimantia–Bechem, Cape Coast and around the Ashanti Region. Tell us where your site is and we’ll talk it through.",
      actions: [{ label: "Tell us about your site", enquiry: "" }],
    },
    {
      id: "canada",
      keys: ["canada", "canadian", "newfoundland", "st johns", "st. johns", "toronto", "nl"],
      reply:
        "HenBoak is incorporated in Ghana and Canada. Our Canadian branch office, at 86 Terra Nova Road, St. John’s, NL, is in development.\nTo discuss a project in Canada, call +1 709 853 8838 or email info@henboakengineering.com.",
      actions: [{ label: "Call +1 709 853 8838", href: "tel:+17098538838" }, { label: "Email us", href: `mailto:${EMAIL}` }],
    },
    {
      id: "contact",
      keys: ["contact", "phone", "call", "number", "email", "mail", "reach", "talk to", "speak", "human", "person", "agent"],
      reply: `You can reach our team:\n• Ghana (phone & WhatsApp): ${PHONE}\n• Canada: +1 709 853 8838\n• Email: ${EMAIL}\n• Open Monday – Saturday, 08:30 – 17:00`,
      actions: contactActions,
    },
    {
      id: "whatsapp",
      keys: ["whatsapp", "chat with", "message you", "text"],
      reply: `Chat with our team on WhatsApp at ${PHONE}.`,
      actions: [{ label: "Open WhatsApp", href: WHATSAPP, kind: "whatsapp" }],
    },
    {
      id: "about",
      keys: ["about", "who are", "company", "founder", "ceo", "owner", "henry", "since", "history", "how long", "year", "established", "team", "staff", "engineer"],
      reply:
        "HenBoak Engineering & Construction Ltd brings together civil engineering, building construction and design expertise. Founded in 2017 and led by CEO Eng. Henry Boakye Mensah, we’ve completed 27+ projects with a team of 50+ professionals and 40+ industry partners.",
      chips: ["Our services", "See projects"],
    },
    {
      id: "process",
      keys: ["process", "how you work", "how do you work", "steps", "start", "begin", "timeline", "how long will", "duration", "approach"],
      reply:
        "Our approach has three stages:\n• Listen & understand: your vision, site and goals\n• Plan & engineer: design and planning with the right experts\n• Build & deliver: careful coordination and skilled workmanship\nTimelines depend on scope; our team will advise once we understand your project.",
      actions: [{ label: "Start a project", enquiry: "" }],
    },
    {
      id: "partners",
      keys: ["partner", "client", "trusted", "work with", "worked with"],
      reply:
        "We’re proud to work with organisations including Ghana Audit Service, Ludwig Nak GH Ltd, Amalgamated Group, TMJ Ghana Ltd and Damad Construction Company Ltd.",
      chips: ["See projects", "About HenBoak"],
    },
    {
      id: "jobs",
      keys: ["job", "career", "vacanc", "hiring", "employ", "internship", "attachment", "work for you", "cv"],
      reply: `We don’t list vacancies on the website. You’re welcome to email your CV and interest to ${EMAIL}.`,
      actions: [{ label: "Email us", href: `mailto:${EMAIL}` }],
    },
    {
      id: "hours",
      keys: ["open", "hours", "closing", "weekend", "saturday", "sunday", "today"],
      reply: `We’re open Monday to Saturday, 08:30 – 17:00. You can also WhatsApp us on ${PHONE} at any time and we’ll reply during working hours.`,
      actions: [{ label: "WhatsApp us", href: WHATSAPP, kind: "whatsapp" }, { label: "Call us", href: TEL }],
    },
    {
      id: "thanks",
      keys: ["thank", "thanks", "great", "ok", "okay", "cool", "nice", "medaase", "bye", "goodbye"],
      reply: "You’re welcome! Is there anything else I can help you with?",
      chips: ["Our services", "Get a quote", "Contact details"],
    },
  ];

  // Quick-reply chips map to the question they ask.
  const chipQuestions = {
    "Our services": "What services do you offer?",
    "See projects": "Show me your projects",
    "Get a quote": "How much will my project cost?",
    "Contact details": "How can I contact you?",
    "Building construction": "Tell me about building construction",
    "Civil works": "Tell me about civil and road works",
    "Design & engineering": "Tell me about design and drawings",
    "Project management": "Tell me about project management",
    "Surveying & property": "Tell me about surveying and land",
    Schools: "Which schools have you built?",
    Homes: "What homes have you built?",
    "How you work": "How do you work?",
    "Areas you serve": "Which areas do you serve?",
    "About HenBoak": "Tell me about the company",
  };

  const fallback = {
    reply:
      "I’m not sure about that one, but our team can help. You can reach them directly, or ask me about our services, projects, location or how to get a quote.",
    actions: contactActions,
    chips: ["Our services", "See projects", "Get a quote"],
  };

  function normalise(text) {
    return ` ${text.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9&\s-]/g, " ").replace(/\s+/g, " ").trim()} `;
  }

  function findTopic(question) {
    const text = normalise(question);
    let best = null;
    let bestScore = 0;
    topics.forEach((topic) => {
      let score = 0;
      topic.keys.forEach((key) => {
        // Match at the start of a word so "rate" does not match "separate".
        if (text.includes(` ${key}`)) score += key.split(" ").length * 2 + key.length / 10;
      });
      if (score > bestScore) {
        bestScore = score;
        best = topic;
      }
    });
    return best || fallback;
  }

  /* ---------- Chat interface ---------- */
  const launcher = document.querySelector("[data-assistant-launcher]");
  const panel = document.querySelector("[data-assistant-panel]");
  if (!launcher || !panel) return;
  const log = panel.querySelector("[data-assistant-log]");
  const chipsBox = panel.querySelector("[data-assistant-chips]");
  const form = panel.querySelector("[data-assistant-form]");
  const input = panel.querySelector("[data-assistant-input]");
  const closeButton = panel.querySelector("[data-assistant-close]");
  const nudge = document.querySelector("[data-assistant-nudge]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const history = [];
  let started = false;
  let busy = false;

  function addMessage(text, from) {
    const row = document.createElement("div");
    row.className = `assistant-msg assistant-msg-${from}`;
    const bubble = document.createElement("div");
    bubble.className = "assistant-bubble";
    let list = null;
    text.split("\n").forEach((line) => {
      if (line.startsWith("• ")) {
        if (!list) {
          list = document.createElement("ul");
          bubble.append(list);
        }
        const item = document.createElement("li");
        item.textContent = line.slice(2);
        list.append(item);
      } else {
        list = null;
        const p = document.createElement("p");
        p.textContent = line;
        bubble.append(p);
      }
    });
    row.append(bubble);
    log.append(row);
    log.scrollTop = log.scrollHeight;
    history.push({ role: from === "user" ? "user" : "assistant", content: text });
    return row;
  }

  function addActions(actions, row) {
    if (!actions || !actions.length) return;
    const box = document.createElement("div");
    box.className = "assistant-actions";
    actions.forEach((action) => {
      let el;
      if (action.href) {
        el = document.createElement("a");
        el.href = action.href;
        if (/^https?:/.test(action.href)) {
          el.target = "_blank";
          el.rel = "noopener noreferrer";
        }
        if (action.href.startsWith("#")) el.addEventListener("click", () => setOpen(false));
      } else {
        el = document.createElement("button");
        el.type = "button";
        el.addEventListener("click", () => startEnquiry(action.enquiry));
      }
      el.className = "assistant-action" + (action.kind === "whatsapp" ? " is-whatsapp" : "");
      el.textContent = action.label;
      box.append(el);
    });
    row.append(box);
    log.scrollTop = log.scrollHeight;
  }

  function setChips(chips) {
    chipsBox.replaceChildren();
    (chips || []).forEach((label) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "assistant-chip";
      chip.textContent = label;
      chip.addEventListener("click", () => ask(chipQuestions[label] || label));
      chipsBox.append(chip);
    });
    log.scrollTop = log.scrollHeight;
  }

  function showTyping() {
    const row = document.createElement("div");
    row.className = "assistant-msg assistant-msg-bot";
    row.innerHTML = '<div class="assistant-bubble assistant-typing" aria-label="Assistant is typing"><span></span><span></span><span></span></div>';
    log.append(row);
    log.scrollTop = log.scrollHeight;
    return row;
  }

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, reduceMotion ? 0 : ms));

  async function getAnswer(question) {
    if (AI_ENDPOINT) {
      try {
        const response = await fetch(AI_ENDPOINT, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: question, history: history.slice(-10) }),
        });
        const data = await response.json();
        if (response.ok && data.reply) return { reply: String(data.reply), actions: data.actions, chips: data.chips };
      } catch {
        /* Fall back to the built-in answers below. */
      }
    }
    return findTopic(question);
  }

  async function ask(question) {
    const text = question.trim();
    if (!text || busy) return;
    busy = true;
    setChips([]);
    addMessage(text, "user");
    const typing = showTyping();
    const [answer] = await Promise.all([getAnswer(text), wait(650 + Math.min(text.length * 8, 500))]);
    typing.remove();
    const row = addMessage(answer.reply, "bot");
    addActions(answer.actions, row);
    setChips(answer.chips || ["Our services", "See projects", "Contact details"]);
    busy = false;
  }

  function startEnquiry(service) {
    setOpen(false);
    const select = document.getElementById("service");
    if (select && service) select.value = service;
    document.getElementById("contact")?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    document.getElementById("full-name")?.focus({ preventScroll: true });
  }

  function setOpen(open) {
    panel.hidden = !open;
    launcher.setAttribute("aria-expanded", String(open));
    launcher.setAttribute("aria-label", open ? "Close HenBoak Assistant" : "Open HenBoak Assistant");
    document.body.classList.toggle("is-assistant-open", open);
    hideNudge();
    if (open) {
      if (!started) {
        started = true;
        addMessage(
          "Hi! I’m the HenBoak Assistant. 👋\nAsk me about our services, projects, location or how to start your project.",
          "bot",
        );
        setChips(["Our services", "See projects", "Get a quote", "Contact details"]);
      }
      requestAnimationFrame(() => input.focus());
    } else if (document.activeElement && panel.contains(document.activeElement)) {
      launcher.focus();
    }
  }

  function hideNudge() {
    if (!nudge) return;
    nudge.hidden = true;
    try {
      sessionStorage.setItem("henboak-assistant-nudged", "1");
    } catch {
      /* Storage may be unavailable; the nudge simply shows again. */
    }
  }

  launcher.addEventListener("click", () => setOpen(panel.hidden));
  closeButton.addEventListener("click", () => setOpen(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const text = input.value;
    input.value = "";
    ask(text);
  });

  // A one-time friendly prompt beside the launcher.
  if (nudge) {
    let seen = false;
    try {
      seen = sessionStorage.getItem("henboak-assistant-nudged") === "1";
    } catch {
      /* ignore */
    }
    if (!seen) {
      setTimeout(() => {
        if (panel.hidden) nudge.hidden = false;
      }, 6000);
      nudge.querySelector("[data-assistant-nudge-close]")?.addEventListener("click", hideNudge);
      nudge.querySelector("[data-assistant-nudge-open]")?.addEventListener("click", () => setOpen(true));
    }
  }
})();
