// Runs before the page is drawn. Pages are ready-made and the same for everyone,
// so this small cookie decides whether the header says "Sign in" or "Account".
export const early = `if(/(?:^|; )br_in=1/.test(document.cookie))document.documentElement.classList.add("in")`;
