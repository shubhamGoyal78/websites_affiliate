import { createMiddleware } from "@tanstack/react-start";

export const errorCaptureFunctionMiddleware = createMiddleware({ type: "function" }).server(({ next }) => next());
export const errorCaptureRequestMiddleware = createMiddleware({ type: "request" }).server(({ next }) => next());
