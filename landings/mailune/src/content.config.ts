import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { projectFields } from "./lib/project-schema";

// Contract: CONTENT_CONTRACT.md (and content/projects/README.md, which the sync owns).
// content/projects/README.md documents the folder and is not a project page.
const projects = defineCollection({
  loader: glob({ pattern: ["*.md", "!README.md"], base: "./content/projects" }),
  schema: projectFields,
});

export const collections = { projects };
