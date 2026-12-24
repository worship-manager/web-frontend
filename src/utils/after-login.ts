/**
 * Where to go after logging in: the page named in ?redirect=, or the account page.
 * Anyone can write that link, so only pages of this site are allowed.
 */
export function afterLogin({ origin, search }: { origin: string; search: string } = location) {
  const account = new URL("/account", origin).href;
  const redirect = new URLSearchParams(search).get("redirect");
  if (!redirect) return account;
  try {
    // Compare what the browser would open: "//other.site" and "/\other.site" also leave this one.
    const { href } = new URL(redirect, origin);
    return href.startsWith(`${origin}/`) ? href : account;
  } catch {
    return account;
  }
}
