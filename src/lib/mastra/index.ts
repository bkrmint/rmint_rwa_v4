import { Mastra } from "@mastra/core";
import { portfolioAgent } from "./agents/portfolio";

export const mastra = new Mastra({
  agents: { portfolio: portfolioAgent },
});
