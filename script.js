const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// 1. Mobile Navigation Toggle
const header = document.querySelector("header");
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const navItems = document.querySelectorAll(".nav-links a");

if (menuToggle && navLinks) {
    const toggleIcon = menuToggle.querySelector("i");

    function setMenuOpen(isOpen) {
        navLinks.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        if (toggleIcon) {
            toggleIcon.classList.toggle("fa-bars", !isOpen);
            toggleIcon.classList.toggle("fa-xmark", isOpen);
        }
    }

    menuToggle.addEventListener("click", () => {
        setMenuOpen(!navLinks.classList.contains("open"));
    });

    navItems.forEach((link) => {
        link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && navLinks.classList.contains("open")) {
            setMenuOpen(false);
            menuToggle.focus();
        }
    });

    document.addEventListener("click", (e) => {
        if (navLinks.classList.contains("open") && header && !header.contains(e.target)) {
            setMenuOpen(false);
        }
    });
}

// 2. Scroll Spy: Highlight active navbar link while scrolling
const sections = document.querySelectorAll("main section[id]");

function updateActiveNav() {
    if (!sections.length) return;

    let currentId = sections[0].getAttribute("id");
    const scrollPos = window.scrollY + 140;

    sections.forEach((section) => {
        const sectionTop = section.getBoundingClientRect().top + window.scrollY;
        if (scrollPos >= sectionTop) {
            currentId = section.getAttribute("id");
        }
    });

    // Ensure Contact highlights when scrolled to the bottom of the page
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40) {
        currentId = sections[sections.length - 1].getAttribute("id");
    }

    navItems.forEach((link) => {
        const isActive = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("active", isActive);
    });
}

window.addEventListener("scroll", updateActiveNav, { passive: true });
window.addEventListener("load", updateActiveNav);
updateActiveNav();

// 3. Independent Category Filters (Skills and Projects)
function setupFilter(sectionId, cardSelector) {
    const section = document.getElementById(sectionId);
    if (!section) return;

    const buttons = section.querySelectorAll(".filter-btn");
    const cards = section.querySelectorAll(cardSelector);

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            buttons.forEach((btn) => {
                btn.classList.remove("active");
                btn.setAttribute("aria-pressed", "false");
            });
            button.classList.add("active");
            button.setAttribute("aria-pressed", "true");

            const filter = button.getAttribute("data-filter");

            cards.forEach((card) => {
                const category = card.getAttribute("data-category");
                const isMatch = filter === "all" || category === filter;
                card.classList.toggle("hidden", !isMatch);
                if (isMatch) {
                    card.style.transitionDelay = "0s";
                    card.classList.add("show");
                }
            });
        });
    });
}

setupFilter("skills", ".skill-card");
setupFilter("projects", ".project-card");

// 4. Copy Email Button (with fallback for non-HTTPS/local previews)
const copyBtn = document.getElementById("copy-email-btn");
const emailText = document.getElementById("email-text");

if (copyBtn && emailText) {
    let copyTimeout;

    function showCopySuccess() {
        clearTimeout(copyTimeout);
        copyBtn.innerHTML = '<i class="fa-solid fa-check" aria-hidden="true"></i>';
        copyBtn.classList.add("copied");
        copyBtn.title = "Copied!";
        copyBtn.setAttribute("aria-label", "Email copied");

        copyTimeout = setTimeout(() => {
            copyBtn.innerHTML = '<i class="fa-regular fa-copy" aria-hidden="true"></i>';
            copyBtn.classList.remove("copied");
            copyBtn.title = "Copy email";
            copyBtn.setAttribute("aria-label", "Copy email address");
        }, 2000);
    }

    function fallbackCopy(text) {
        const tempInput = document.createElement("textarea");
        tempInput.value = text;
        tempInput.setAttribute("readonly", "");
        tempInput.style.position = "fixed";
        tempInput.style.opacity = "0";
        document.body.appendChild(tempInput);
        tempInput.select();
        try {
            if (document.execCommand("copy")) {
                showCopySuccess();
            }
        } catch {
            // Clipboard unavailable; user can click the mailto link directly
        } finally {
            document.body.removeChild(tempInput);
        }
    }

    copyBtn.addEventListener("click", () => {
        const email = emailText.textContent.trim();
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(email).then(showCopySuccess).catch(() => fallbackCopy(email));
        } else {
            fallbackCopy(email);
        }
    });
}

// 5. Contact Form Validation & Email Sending (Web3Forms)
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

if (contactForm && formStatus) {
    function setStatus(message, type = "") {
        formStatus.textContent = message;
        formStatus.classList.remove("success", "error");
        if (type) formStatus.classList.add(type);
    }

    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const nameInput = document.getElementById("name");
        const emailInput = document.getElementById("email");
        const subjectInput = document.getElementById("subject");
        const messageInput = document.getElementById("message");
        const submitBtn = contactForm.querySelector(".submit-btn");

        const name = nameInput.value.trim();
        const email = emailInput.value.trim();
        const subject = subjectInput.value;
        const message = messageInput.value.trim();

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!name || !email || !subject || !message) {
            setStatus("Please fill in all fields before sending.", "error");
            const firstEmpty = [nameInput, emailInput, subjectInput, messageInput].find((el) => !el.value.trim());
            if (firstEmpty) firstEmpty.focus();
            return;
        }

        if (!emailPattern.test(email)) {
            setStatus("Please enter a valid email address.", "error");
            emailInput.focus();
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin" aria-hidden="true"></i>';
        setStatus("");

        try {
            const formData = new FormData(contactForm);
            const payload = Object.fromEntries(formData.entries());

            const response = await fetch("https://api.web3forms.com/submit", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();

            if (response.ok && result.success) {
                setStatus(`Thanks, ${name}! Your message has been sent to my inbox.`, "success");
                contactForm.reset();
            } else {
                setStatus(result.message || "Something went wrong. Please try again.", "error");
            }
        } catch {
            setStatus("Network error. Please check your connection and try again.", "error");
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Send Message <i class="fa-regular fa-paper-plane" aria-hidden="true"></i>';
        }
    });
}

// 6. Scroll Reveal Animations (Staggered Cards & Directional Sections)
const revealTargets = document.querySelectorAll(
    ".section-heading, .filter-buttons, .exploring-box, .github-banner"
);

revealTargets.forEach((el) => el.classList.add("reveal"));

document.querySelectorAll(".about-code-card, .contact-info").forEach((el) => {
    el.classList.add("reveal", "from-left");
});

document.querySelectorAll(".about-content, .contact-form-box").forEach((el) => {
    el.classList.add("reveal", "from-right");
});

document.querySelectorAll(".about-cards, .edu-grid, .skills-grid, .projects-grid").forEach((grid) => {
    const cards = grid.querySelectorAll(".card, .edu-card, .skill-card, .project-card");
    cards.forEach((card, index) => {
        card.classList.add("reveal");
        card.style.transitionDelay = `${(index % 3) * 0.1}s`;
    });
});

const allRevealEls = document.querySelectorAll(".reveal");

if (!prefersReducedMotion && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    const target = entry.target;
                    const delayMs = parseFloat(target.style.transitionDelay || "0") * 1000;
                    target.classList.add("show");

                    // Clear stagger delay after entrance so hover remains instant
                    setTimeout(() => {
                        target.style.transitionDelay = "0s";
                    }, delayMs + 650);

                    observer.unobserve(target);
                }
            });
        },
        { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );

    allRevealEls.forEach((el) => observer.observe(el));
} else {
    allRevealEls.forEach((el) => el.classList.add("show"));
}

// 7. Brush-Stroke Portrait Animation & Desktop Parallax
const brushFrame = document.getElementById("brushFrame");

if (brushFrame) {
    requestAnimationFrame(() => {
        brushFrame.classList.add("animate-in");
    });

    const brushBack = brushFrame.querySelector(".brush-back");
    const brushFront = brushFrame.querySelector(".brush-front");
    const supportsHover = window.matchMedia("(pointer: fine)").matches;

    if (!prefersReducedMotion && supportsHover && brushBack && brushFront) {
        setTimeout(() => {
            brushFrame.classList.add("parallax-ready");
        }, 1250);

        brushFrame.addEventListener("mousemove", (e) => {
            if (window.innerWidth <= 960) return;
            const rect = brushFrame.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            brushBack.style.transform = `translate(${x * -10}px, ${y * -10}px)`;
            brushFront.style.transform = `translate(${x * 12}px, ${y * 12}px)`;
        });

        brushFrame.addEventListener("mouseleave", () => {
            brushBack.style.transform = "translate(0, 0)";
            brushFront.style.transform = "translate(0, 0)";
        });
    }
}

// 8. Hero Typewriter Effect
const typewriterEl = document.getElementById("typewriterText");

if (typewriterEl && !prefersReducedMotion) {
    const prefix = "Hi, I'm ";
    const nameText = "Subhrodip Paul";
    const fullText = prefix + nameText;
    let index = 0;
    const typeSpeed = 80;

    typewriterEl.textContent = "";

    function typeNextChar() {
        if (index <= fullText.length) {
            const current = fullText.slice(0, index);
            if (index <= prefix.length) {
                typewriterEl.textContent = current;
            } else {
                const typedName = current.slice(prefix.length);
                typewriterEl.innerHTML = `${prefix}<span class="typed-name">${typedName}</span>`;
            }
            index++;
            setTimeout(typeNextChar, typeSpeed);
        }
    }

    setTimeout(typeNextChar, 200);
}