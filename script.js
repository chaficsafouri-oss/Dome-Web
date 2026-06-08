const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");
const header = document.querySelector("[data-header]");
const faqItems = document.querySelectorAll(".faq-item");
const contactForm = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");
const navLinks = nav ? Array.from(nav.querySelectorAll("a")) : [];
const sections = navLinks
  .map((link) => {
    const href = link.getAttribute("href") || "";
    return href.startsWith("#") ? document.querySelector(href) : null;
  })
  .filter(Boolean);

const syncHeaderState = () => {
  header?.classList.toggle("is-scrolled", window.scrollY > 16);
};

syncHeaderState();
window.addEventListener("scroll", syncHeaderState, { passive: true });

if (menuToggle && nav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    document.body.classList.toggle("menu-open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      nav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealTargets = document.querySelectorAll(
  ".hero-content, .dashboard-frame, .value-strip, .section-heading, .app-layout, .screenshot-card, .web-hero-copy, .web-hero-panel, .web-value-strip, .portfolio-card, .web-service-grid article, .web-process-grid article, .problem-card, .feature-card, .portal-layout, .step-card, .benefit-item, .custom-card, .industry-card, .fit-layout, .security-layout, .pricing-card, .faq-item, .contact-copy, .contact-form"
);

revealTargets.forEach((target, index) => {
  target.classList.add("reveal");
  target.style.setProperty("--reveal-delay", `${Math.min(index % 6, 5) * 70}ms`);
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -2% 0px", threshold: 0.01 }
  );

  revealTargets.forEach((target) => revealObserver.observe(target));

  const navObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === `#${entry.target.id}`);
        });
      });
    },
    { rootMargin: "-34% 0px -55% 0px", threshold: 0.01 }
  );

  sections.forEach((section) => navObserver.observe(section));
} else {
  revealTargets.forEach((target) => target.classList.add("is-visible"));
}

faqItems.forEach((item) => {
  const button = item.querySelector("button");
  const icon = button?.querySelector("span:last-child");

  button?.addEventListener("click", () => {
    const isOpen = item.classList.toggle("is-open");
    button.setAttribute("aria-expanded", String(isOpen));

    if (icon) {
      icon.textContent = isOpen ? "-" : "+";
    }
  });
});

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return;
  }

  const formData = new FormData(contactForm);
  const getValue = (name) => String(formData.get(name) || "").trim();
  const name = getValue("name");
  const company = getValue("company");
  const email = getValue("email");
  const phone = getValue("phone") || "Not provided";
  const message = getValue("message");
  const modules = formData.getAll("modules").join(", ") || "Not specified";
  const recipient = contactForm.dataset.recipient || "info@domeapp.io";
  const subjectLabel = contactForm.dataset.subject || "Dome ERP demo request";
  const subject = encodeURIComponent(`${subjectLabel} - ${company || name}`);
  const body = encodeURIComponent(
    [
      `New ${subjectLabel}`,
      "",
      `Name: ${name}`,
      `Company: ${company}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Modules interested in: ${modules}`,
      "",
      "Message:",
      message,
    ].join("\n")
  );

  window.location.href = `mailto:${recipient}?subject=${subject}&body=${body}`;
  contactForm.reset();

  if (formStatus) {
    formStatus.textContent = `Opening an email to ${recipient}. Send it from your email app to complete the request.`;
  }
});
