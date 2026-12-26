// Runs before the page is drawn. Pages are ready-made and the same for everyone,
// so this small cookie decides whether the header says "Sign in" or "Account".
export const early = `if(/(?:^|; )br_in=1/.test(document.cookie))document.documentElement.classList.add("in")`;

/** Lets the browser fetch a page when somebody is about to open it. Pages with personal details are left out. */
export const ahead = JSON.stringify({
  prefetch: [{ where: { and: [{ href_matches: "/*" }, { not: { href_matches: ["/account*", "/staff*", "/api/*", "/_astro/*", "/thanks*"] } }] }, eagerness: "moderate" }],
});
