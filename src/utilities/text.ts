// Escapes a literal string for use inside a RegExp.
export function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Matches an element whose whole text is exactly `text` (surrounding
// whitespace ignored). Product names contain regex characters such as
// "Test.allTheThings() T-Shirt (Red)", so they are escaped.
export function exactText(text: string): RegExp {
  return new RegExp(`^\\s*${escapeRegExp(text)}\\s*$`);
}

// URL ending with the given path, ignoring any query string or hash.
export function urlEndingWith(path: string): RegExp {
  return new RegExp(`${escapeRegExp(path)}(?:[?#].*)?$`);
}

// Formats 29.99 the way the site shows it: "$29.99".
export function formatPrice(amount: number): string {
  return `$${amount.toFixed(2)}`;
}
