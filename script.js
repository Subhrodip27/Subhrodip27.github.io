// 1. Mobile Navigation Toggle
const menuToggle = document.getElementById("menu-toggle");
const navLinks = document.getElementById("nav-links");
const navItems = document.querySelectorAll(".nav-links a");

if (menuToggle && navLinks) {
    menuToggle.addEventListener("click", () => {
        navLinks.classList.toggle("open");
    });

    navItems.forEach((link) => {
        link.addEventListener("click", () => {
            navLinks.classList.remove("open");
        });
    });
}

// 2. Scroll Spy: Highlight active navbar box while scrolling or clicking
const sections = document.querySelectorAll("main section[id]");

function updateActiveNav() {
    let currentId = "home";
    const scrollPos = window.scrollY + 150;

    sections.forEach((section) => {
        if (scrollPos >= section.offsetTop) {
            currentId = section.getAttribute("id");
        }
    });

    // Ensure Contact highlights when scrolled to the bottom of the page
    if (window.innerHeight + window.scrollY >= document.body.offsetHeight - 40) {
        currentId = sections[sections.length - 1].getAttribute("id");
    }

    navItems.forEach((link) => {
        link.classList.remove("active");
        if (link.getAttribute("href") === `#${currentId}`) {
            link.classList.add("active");
        }
    });
}

window.addEventListener("scroll", updateActiveNav);
window.addEventListener("load", updateActiveNav);

// 3. Independent Category Filters (works separately for Skills and Projects)
function setupFilter(sectionId, cardSelector) {
    const section = document.getElementById(sectionId);
    if (!section) return;

    const buttons = section.querySelectorAll(".filter-btn");
    const cards = section.querySelectorAll(cardSelector);

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            buttons.forEach((btn) => btn.classList.remove("active"));
            button.classList.add("active");

            const filter = button.getAttribute("data-filter");

            cards.forEach((card) => {
                const category = card.getAttribute("data-category");
                if (filter === "all" || category === filter) {
                    card.classList.remove("hidden");
                } else {
                    card.classList.add("hidden");
                }
            });
        });
    });
}

setupFilter("skills", ".skill-card");
setupFilter("projects", ".project-card");

// 4. Copy Email Button
const copyBtn = document.getElementById("copy-email-btn");
const emailText = document.getElementById("email-text");

if (copyBtn && emailText) {
    copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(emailText.textContent.trim()).then(() => {
            copyBtn.innerHTML = '<i class="fa-solid fa-check"></i>';
            copyBtn.classList.add("copied");

            setTimeout(() => {
                copyBtn.innerHTML = '<i class="fa-regular fa-copy"></i>';
                copyBtn.classList.remove("copied");
            }, 2000);
        });
    });
}

// 5. Contact Form Validation & Real Email Sending (Web3Forms)
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");

if (contactForm && formStatus) {
    contactForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const subject = document.getElementById("subject").value;
        const message = document.getElementById("message").value.trim();
        const submitBtn = contactForm.querySelector(".submit-btn");

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!name || !email || !subject || !message) {
            formStatus.textContent = "Please fill in all fields before sending.";
            formStatus.classList.add("error");
            return;
        }

        if (!emailPattern.test(email)) {
            formStatus.textContent = "Please enter a valid email address.";
            formStatus.classList.add("error");
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = 'Sending... <i class="fa-solid fa-spinner fa-spin"></i>';
        formStatus.classList.remove("error");
        formStatus.textContent = "";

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

            if (result.success) {
                formStatus.textContent = `Thanks, ${name}! Your message has been sent to my inbox.`;
                contactForm.reset();
            } else {
                formStatus.textContent = result.message || "Something went wrong. Please try again.";
                formStatus.classList.add("error");
            }
        } catch (error) {
            formStatus.textContent = "Network error. Please check your connection and try again.";
            formStatus.classList.add("error");
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Send Message <i class="fa-regular fa-paper-plane"></i>';
        }
    });
}

// 6. Scroll Reveal Animations (Staggered Cards & Directional Sections)
const revealTargets = [
    ...document.querySelectorAll(".section-heading, .filter-buttons, .exploring-box, .github-banner")
];

revealTargets.forEach((el) => el.classList.add("reveal"));

// Directional slide-in for 2-column layouts
document.querySelectorAll(".my-img, .contact-info").forEach((el) => {
    el.classList.add("reveal", "from-left");
});

document.querySelectorAll(".about-content, .contact-form-box").forEach((el) => {
    el.classList.add("reveal", "from-right");
});

// Staggered arrival for cards inside each grid
document.querySelectorAll(".about-cards, .edu-grid, .skills-grid, .projects-grid").forEach((grid) => {
    const cards = grid.querySelectorAll(".card, .edu-card, .skill-card, .project-card");
    cards.forEach((card, index) => {
        card.classList.add("reveal");
        card.style.transitionDelay = `${(index % 3) * 0.12}s`;
    });
});

const observer = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("show");
                // Clear stagger delay after entrance so hover remains instant
                setTimeout(() => {
                    entry.target.style.transitionDelay = "0s";
                }, 800);
                observer.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.15 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* ==================== BRUSH-STROKE PORTRAIT ANIMATION ==================== */
const brushFrame = document.getElementById("brushFrame");

if (brushFrame) {
    // Trigger smooth entrance animation on load
    window.addEventListener("load", () => {
        requestAnimationFrame(() => {
            brushFrame.classList.add("animate-in");
        });
    });

    // Subtle separate-layer parallax on desktop hover
    const brushBack = brushFrame.querySelector(".brush-back");
    const brushFront = brushFrame.querySelector(".brush-front");

    brushFrame.addEventListener("mousemove", (e) => {
        if (window.innerWidth <= 768) return;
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