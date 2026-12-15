import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "@/sanity/schemas";
import { SETTINGS_TYPE, structure } from "@/sanity/structure";

export default defineConfig({
  basePath: "/studio",
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET!,
  title: "İKLEV Studio",
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
    // Site Ayarları için "yeni belge oluştur" seçeneği gösterilmez.
    templates: (templates) =>
      templates.filter(({ schemaType }) => schemaType !== SETTINGS_TYPE),
  },
  document: {
    // Site Ayarları çoğaltılamaz.
    actions: (prev, { schemaType }) =>
      schemaType === SETTINGS_TYPE
        ? prev.filter(({ action }) => action !== "duplicate")
        : prev,
  },
});
