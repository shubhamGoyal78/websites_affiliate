
import { createMiddleware } from "@tanstack/react-start";
import { setResponseStatus } from "@tanstack/react-start/server";

// Simple auth middleware for server functions
// The auth is handled by the Express API via JWT tokens stored in localStorage
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const token = typeof window === "undefined" ? null : localStorage.getItem('auth_token');
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(({ next }) => next());

// Require user middleware - checks if user is authenticated
export const requireUser = createMiddleware({ type: "function" }).server(async ({ next }) => {
  // In a real implementation, you would verify the token here
  // For now, we pass through
  return next();
});

// Request middleware for server routes
export const base44RequestMiddleware = createMiddleware({ type: "request" }).server(({ next }) => next());

// Route user requirement
export const requireUserRoute = createMiddleware({ type: "request" }).server(async ({ next }) => {
  return next();
});

// Verify caller middleware for webhooks, etc.
export const verifyCaller = (verify) =>
  createMiddleware({ type: "request" }).server(async ({ next, request }) => {
    // Implement verification logic as needed
    return next();
  });
