import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID || "le84rl8u",
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
});
