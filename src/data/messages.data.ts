// Error text the site shows for a protected page opened without a session.
// The login and checkout validation messages live in the feature-file tables,
// where they document the expected behaviour.
export function protectedPageError(path: string): string {
  return `Epic sadface: You can only access '${path}' when you are logged in.`;
}
