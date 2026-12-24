import { site } from "./config.js";

/* ---------- Project link hydration ---------- */

document.querySelectorAll("a[data-project]").forEach((anchor) => {
  const project = site.projects[anchor.dataset.project];
  if (project) anchor.href = project.url;
});

// Keep the originating collection when moving between case studies.
// Native links and browser Back still work without referrer or storage access.
const backLinks = document.querySelectorAll(".cs-back");
if (backLinks.length) {
  const referrer = document.referrer ? new URL(document.referrer) : null;
  const from = referrer?.origin === location.origin ? referrer.pathname : "";
  let collection = from === "/" || from === "/work/" ? from : "";
  try {
    if (from.startsWith("/work/") && !collection) {
      collection = sessionStorage.getItem("projectCollection");
    } else {
      sessionStorage.setItem("projectCollection", collection);
    }
  } catch {
    // With storage blocked we can still recognize links from either collection.
  }
  if (collection === "/" || collection === "/work/") {
    const project = location.pathname.split("/")[2];
    backLinks.forEach((link) => { link.href = `${collection}#${project}`; });
  }
}

/* ---------- Contact hydration ---------- */

document.querySelectorAll("a[data-link='linkedin']").forEach((anchor) => {
  anchor.href = site.linkedin;
});

// mailto: only works when the visitor has a mail app set up (many use webmail),
// and it is blocked inside embedded previews. So every email button also copies
// the address and says so: the visitor always leaves with a way to reach me.

let toastTimer;
function toast(message) {
  let el = document.getElementById("email-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "email-toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    Object.assign(el.style, {
      position: "fixed", left: "50%", bottom: "28px", zIndex: "200",
      transform: "translateX(-50%) translateY(12px)", opacity: "0",
      background: "#18201b", color: "#fff", padding: "12px 18px", borderRadius: "10px",
      font: "500 14px/1.4 Inter, -apple-system, sans-serif", maxWidth: "calc(100vw - 32px)",
      boxShadow: "0 8px 24px rgba(0,0,0,.18)", transition: "opacity .2s, transform .2s",
      pointerEvents: "none", textAlign: "center",
    });
    document.body.appendChild(el);
  }
  el.textContent = message;
  requestAnimationFrame(() => {
    el.style.opacity = "1";
    el.style.transform = "translateX(-50%) translateY(0)";
  });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateX(-50%) translateY(12px)";
  }, 4000);
}

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(site.email);
    toast(`Email copied: ${site.email}`);
  } catch {
    toast(`Email me at ${site.email}`);
  }
}

document.querySelectorAll("a[data-mailto]").forEach((anchor) => {
  const subject = anchor.dataset.mailto;
  anchor.href = `mailto:${site.email}${
    subject ? `?subject=${encodeURIComponent(subject)}` : ""
  }`;
  anchor.addEventListener("click", copyEmail);
});

/* ---------- Scroll reveals ---------- */

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const targets = document.querySelectorAll(".reveal");

if (reduced || !("IntersectionObserver" in window)) {
  targets.forEach((el) => el.classList.add("is-in"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-in");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
  );

  targets.forEach((el) => observer.observe(el));

  // Safety net: nothing should ever be left invisible because the observer
  // missed it — e.g. landing mid-page or a restored scroll position.
  const sweep = () => {
    targets.forEach((el) => {
      if (el.classList.contains("is-in")) return;
      const box = el.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) {
        el.classList.add("is-in");
        observer.unobserve(el);
      }
    });
  };

  window.addEventListener("load", sweep);
  setTimeout(sweep, 1200);
}

/* ---------- Header hairline on scroll ---------- */

const header = document.querySelector(".site-header");

if (header) {
  const syncHeader = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });
}
