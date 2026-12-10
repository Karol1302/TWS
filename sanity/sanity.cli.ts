import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "le84rl8u",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  studioHost: "tradycja-w-siodle",
  deployment: {
    appId: "p8wl7r679lunvw1o7sxcs1i7",
  },
});
