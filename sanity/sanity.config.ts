import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schemaTypes";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID || "le84rl8u";
const dataset = process.env.SANITY_STUDIO_DATASET || "production";

export default defineConfig({
  name: "tradycja-w-siodle",
  title: "Tradycja w Siodle — Redakcja",
  projectId,
  dataset,
  plugins: [structureTool()],
  schema: {
    types: schemaTypes,
  },
});
