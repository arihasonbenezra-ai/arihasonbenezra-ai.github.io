/**
 * Single source of truth for outbound project links and contact.
 * Change a URL here and every page picks it up on next load.
 *
 * Every anchor also ships the correct href in the HTML, so links
 * still work with JavaScript disabled. This file just re-applies them.
 */
export const site = {
  email: "arib@senylabs.io",
  linkedin: "https://www.linkedin.com/in/aribenezra347/",
  projects: {
    bench: { name: "The Bench", url: "https://thebenchfc.com" },
    ezzy: { name: "Ezzy", url: "https://meetezzy.com" },
  },
};
