import { treaty } from "@elysiajs/eden";
import type { App } from "@/server";

export const api =
  typeof process !== "undefined"
    ? treaty<App>(
        `localhost:${process.env.PORT || 3000}`
      ).api
    : treaty<App>(
        typeof window !== "undefined" ? window.location.origin : "localhost:3000"
      ).api;
