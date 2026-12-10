// The header the page uses to send the demo password.
// It is in its own file so the page can import it.
// The check itself (demo-access.ts) uses Node's crypto and must stay on the server.
export const DEMO_PASSWORD_HEADER = "x-demo-password";
