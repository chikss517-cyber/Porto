const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
document.body.classList.remove("no-js");
document.body.classList.add("js-enabled");

const pageLoader = document.getElementById("page-loader");
let loaderDismissed = false;

function dismissLoader() {
  if (!pageLoader || loaderDismissed) return;
  loaderDismissed = true;
  pageLoader.classList.add("is-hidden");
  window.setTimeout(function () {
    pageLoader.remove();
  }, reducedMotion.matches ? 0 : 500);
}

if (pageLoader) {
  window.addEventListener("load", dismissLoader, { once: true });
  window.setTimeout(dismissLoader, reducedMotion.matches ? 0 : 1200);
}

const year = document.getElementById("current-year");
if (year) {
  year.textContent = String(new Date().getFullYear());
}

const header = document.getElementById("site-header");
const menuToggle = document.getElementById("menu-toggle");
const navigation = document.getElementById("primary-navigation");

function closeNavigation() {
  if (!menuToggle || !navigation) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navigation.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

if (menuToggle && navigation) {
  menuToggle.addEventListener("click", function () {
    const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!isExpanded));
    menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation menu" : "Close navigation menu");
    navigation.classList.toggle("is-open", !isExpanded);
    document.body.classList.toggle("menu-open", !isExpanded);
  });

  navigation.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", closeNavigation);
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 760) {
      closeNavigation();
    }
  });
}

const progressBar = document.getElementById("scroll-progress");

function updateScrollState() {
  if (header) {
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  if (progressBar) {
    const scrollableDistance = document.documentElement.scrollHeight - window.innerHeight;
    const progress = scrollableDistance > 0 ? Math.min(window.scrollY / scrollableDistance, 1) : 0;
    progressBar.style.transform = "scaleX(" + progress + ")";
  }
}

updateScrollState();
window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("resize", updateScrollState, { passive: true });

document.addEventListener("keydown", function (event) {
  if (event.key !== "Escape") return;

  const openDialog = document.querySelector("dialog[open]");
  if (openDialog) {
    event.preventDefault();
    openDialog.close();
    return;
  }

  if (menuToggle && menuToggle.getAttribute("aria-expanded") === "true") {
    closeNavigation();
    menuToggle.focus();
  }
});

if ("IntersectionObserver" in window) {
  document.body.classList.add("motion-ready");

  const revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

  document.querySelectorAll(".reveal").forEach(function (element) {
    revealObserver.observe(element);
  });

  const statsSection = document.querySelector(".stats");
  if (statsSection) {
    const statsObserver = new IntersectionObserver(function (entries, observer) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;

      statsSection.querySelectorAll("[data-count]").forEach(function (counter) {
        const target = Number(counter.dataset.count);
        if (!Number.isFinite(target)) return;

        if (reducedMotion.matches) {
          counter.textContent = String(target);
          return;
        }

        const duration = 850;
        const start = performance.now();
        counter.textContent = "0";

        function animateCount(now) {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          counter.textContent = String(Math.round(target * eased));
          if (progress < 1) {
            window.requestAnimationFrame(animateCount);
          }
        }

        window.requestAnimationFrame(animateCount);
      });

      observer.disconnect();
    }, { threshold: 0.45 });

    statsObserver.observe(statsSection);
  }
}

const portrait = document.querySelector("[data-parallax]");
if (portrait && !reducedMotion.matches && window.matchMedia("(min-width: 761px)").matches) {
  let pointerX = 0;
  let pointerY = 0;
  let scrollOffset = 0;
  let frameRequested = false;

  function renderParallax() {
    portrait.style.setProperty("--pointer-x", pointerX + "px");
    portrait.style.setProperty("--pointer-y", (pointerY + scrollOffset) + "px");
    frameRequested = false;
  }

  function requestParallaxFrame() {
    if (frameRequested) return;
    frameRequested = true;
    window.requestAnimationFrame(renderParallax);
  }

  window.addEventListener("pointermove", function (event) {
    if (event.pointerType === "touch") return;
    const bounds = portrait.getBoundingClientRect();
    pointerX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 8;
    pointerY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 8;
    requestParallaxFrame();
  }, { passive: true });

  window.addEventListener("pointerleave", function () {
    pointerX = 0;
    pointerY = 0;
    requestParallaxFrame();
  }, { passive: true });

  window.addEventListener("scroll", function () {
    scrollOffset = Math.min(window.scrollY * 0.025, 18);
    requestParallaxFrame();
  }, { passive: true });
}

if (!reducedMotion.matches && window.innerWidth > 900 && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const cursorDot = document.querySelector(".cursor-dot");
  const cursorRing = document.querySelector(".cursor-ring");

  if (cursorDot && cursorRing) {
    document.body.classList.add("has-custom-cursor");
    let cursorX = 0;
    let cursorY = 0;
    let frameRequested = false;

    function renderCursor() {
      cursorDot.style.left = cursorX + "px";
      cursorDot.style.top = cursorY + "px";
      cursorRing.style.left = cursorX + "px";
      cursorRing.style.top = cursorY + "px";
      frameRequested = false;
    }

    document.addEventListener("pointermove", function (event) {
      if (event.pointerType === "touch") return;
      cursorX = event.clientX;
      cursorY = event.clientY;
      document.body.classList.add("cursor-ready");
      if (frameRequested) return;
      frameRequested = true;
      window.requestAnimationFrame(renderCursor);
    }, { passive: true });

    document.addEventListener("pointerover", function (event) {
      if (!(event.target instanceof Element)) return;
      cursorRing.classList.toggle("is-hovering", Boolean(event.target.closest("a, button, summary, input, textarea")));
    });

    document.addEventListener("pointerleave", function () {
      cursorRing.classList.remove("is-hovering");
      document.body.classList.remove("cursor-ready");
    });
  }
}

const terminalForm = document.getElementById("terminal-form");
if (terminalForm) {
  const terminalInput = document.getElementById("terminal-command");
  const terminalOutput = document.getElementById("terminal-output");
  const commandHistory = [];
  let historyPosition = 0;

  function appendTerminalLine(text, className) {
    const line = document.createElement("p");
    line.className = className || "terminal-result";
    line.textContent = text;
    terminalOutput.appendChild(line);

    while (terminalOutput.children.length > 60) {
      terminalOutput.firstElementChild.remove();
    }
  }

  function appendGitHubLink() {
    const line = document.createElement("p");
    line.className = "terminal-result";
    line.appendChild(document.createTextNode("GitHub: "));

    const link = document.createElement("a");
    link.href = "https://github.com/chikss517-cyber";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "github.com/chikss517-cyber";
    line.appendChild(link);
    terminalOutput.appendChild(line);
  }

  const terminalCommands = {
    help: [
      "Available commands:",
      "about     — developer profile",
      "skills    — listed technologies",
      "projects  — featured work",
      "contact   — email and social links",
      "github    — GitHub profile",
      "clear     — clear the terminal"
    ],
    about: [
      "Muhammad Chiko Kulafaur Rozikin",
      "Backend Developer & DevOps Engineer based in Malang, Indonesia.",
      "Currently studying at SMK Telkom Malang; focused on backend systems, APIs, and system architecture."
    ],
    skills: [
      "Backend: Node.js, NestJS, Go, REST API, TypeScript",
      "Frontend: HTML, CSS, JavaScript, Next.js, Tailwind CSS",
      "Database: PostgreSQL, MySQL, Prisma ORM",
      "DevOps & tools: Docker, Git, GitHub, Linux, Postman"
    ],
    projects: [
      "01  KOS-HUNTER — boarding-house discovery and booking",
      "02  MOKEAT — digital canteen queue prototype",
      "03  SEVIMA ATTEND — student attendance management",
      "04  KERETA-API — train ticket reservation system",
      "Use the project case study links on this page for documented details."
    ],
    contact: [
      "Email: muhammadchikokulafaurrozikin@gmail.com",
      "Instagram: instagram.com/chiksss30",
      "LinkedIn: linkedin.com/in/muhammad-chiko-kulafaur-rozikin-3b5898422"
    ]
  };

  function runTerminalCommand(rawCommand) {
    const command = rawCommand.trim().toLowerCase();
    if (!command) return;

    if (command === "clear") {
      terminalOutput.replaceChildren();
      appendTerminalLine("Terminal cleared. Type help to see available commands.", "terminal-muted");
      return;
    }

    appendTerminalLine("chiko@portfolio:~$ " + rawCommand.trim(), "terminal-command-name");

    if (command === "github") {
      appendGitHubLink();
    } else if (Object.prototype.hasOwnProperty.call(terminalCommands, command)) {
      terminalCommands[command].forEach(function (line) {
        appendTerminalLine(line, "terminal-result");
      });
    } else {
      appendTerminalLine("Command not found. Type help to see available commands.", "terminal-muted");
    }

    terminalOutput.scrollTop = terminalOutput.scrollHeight;
  }

  terminalForm.addEventListener("submit", function (event) {
    event.preventDefault();
    const command = terminalInput.value.trim();
    if (!command) return;

    commandHistory.push(command);
    historyPosition = commandHistory.length;
    runTerminalCommand(command);
    terminalInput.value = "";
    terminalInput.focus();
  });

  terminalInput.addEventListener("keydown", function (event) {
    if (event.key === "ArrowUp" && commandHistory.length > 0) {
      event.preventDefault();
      historyPosition = Math.max(0, historyPosition - 1);
      terminalInput.value = commandHistory[historyPosition];
    } else if (event.key === "ArrowDown" && commandHistory.length > 0) {
      event.preventDefault();
      historyPosition = Math.min(commandHistory.length, historyPosition + 1);
      terminalInput.value = commandHistory[historyPosition] || "";
    }
  });

  document.querySelectorAll("[data-terminal-command]").forEach(function (button) {
    button.addEventListener("click", function () {
      terminalInput.value = button.dataset.terminalCommand;
      terminalForm.requestSubmit();
      terminalInput.focus();
    });
  });
}

document.querySelectorAll("[data-page-transition]").forEach(function (link) {
  link.addEventListener("click", function (event) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || reducedMotion.matches) return;

    const destination = new URL(link.href, window.location.href);
    if (destination.origin !== window.location.origin || destination.pathname === window.location.pathname) return;

    event.preventDefault();
    document.body.classList.add("is-leaving");
    window.setTimeout(function () {
      window.location.assign(destination.href);
    }, 220);
  });
});

const certificateDialog = document.getElementById("certificate-dialog");
if (certificateDialog) {
  const dialogTitle = document.getElementById("dialog-title");
  const dialogIssuer = document.getElementById("dialog-issuer");
  const dialogImage = certificateDialog.querySelector(".dialog-image");
  const dialogPdf = certificateDialog.querySelector(".dialog-pdf");

  document.querySelectorAll("[data-certificate-src]").forEach(function (button) {
    button.addEventListener("click", function () {
      const isPdf = button.dataset.certificateType === "pdf";
      dialogTitle.textContent = button.dataset.certificateTitle;
      dialogIssuer.textContent = [button.dataset.certificateIssuer, button.dataset.certificateYear].filter(Boolean).join(" / ");
      certificateDialog.dataset.media = isPdf ? "pdf" : "image";
      dialogImage.removeAttribute("src");
      dialogPdf.removeAttribute("src");

      if (isPdf) {
        dialogPdf.src = button.dataset.certificateSrc;
      } else {
        dialogImage.src = button.dataset.certificateSrc;
        dialogImage.alt = button.getAttribute("aria-label").replace(/^View /, "");
      }

      certificateDialog.showModal();
    });
  });

  certificateDialog.querySelector(".dialog-close").addEventListener("click", function () {
    certificateDialog.close();
  });

  certificateDialog.addEventListener("cancel", function (event) {
    event.preventDefault();
    certificateDialog.close();
  });

  certificateDialog.addEventListener("click", function (event) {
    if (event.target === certificateDialog) {
      certificateDialog.close();
    }
  });

  certificateDialog.addEventListener("close", function () {
    dialogImage.removeAttribute("src");
    dialogPdf.removeAttribute("src");
  });
}

const contactForm = document.getElementById("contact-form");
if (contactForm) {
  const submitButton = document.getElementById("contact-submit");
  const status = document.getElementById("contact-status");
  const submitLabel = submitButton.querySelector("span");

  contactForm.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    submitButton.disabled = true;
    submitButton.setAttribute("aria-busy", "true");
    submitLabel.textContent = "Sending…";
    status.dataset.state = "sending";
    status.textContent = "Sending your message…";

    try {
      const response = await fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" }
      });
      const result = await response.json();

      if (!response.ok || !(result.success === true || result.success === "true")) {
        throw new Error(result.message || "The email service did not accept the message.");
      }

      contactForm.reset();
      status.dataset.state = "success";
      status.textContent = "Message sent. Thank you for reaching out!";
    } catch (error) {
      console.error("Contact message could not be delivered:", error);
      status.dataset.state = "error";
      status.textContent = "Could not send right now. Please use the direct email link instead.";
    } finally {
      submitButton.disabled = false;
      submitButton.removeAttribute("aria-busy");
      submitLabel.textContent = "Send message";
    }
  });
}
