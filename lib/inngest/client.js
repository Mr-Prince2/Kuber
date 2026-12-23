import { Inngest } from "inngest";

export const inngest = new Inngest({
  id: "finance-platform", // Keep ID stable for existing Inngest registration
  name: "Kuber",
  retryFunction: async (attempt) => ({
    delay: Math.pow(2, attempt) * 1000, // Exponential backoff
    maxAttempts: 2,
  }),
});
