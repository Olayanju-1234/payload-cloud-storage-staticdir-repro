import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig } from "payload";
import { sqliteAdapter } from "@payloadcms/db-sqlite";
import { cloudStoragePlugin } from "@payloadcms/plugin-cloud-storage";
import type { Adapter } from "@payloadcms/plugin-cloud-storage/types";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Stands in for S3 or R2: uploaded objects are kept in memory.
export const bucket = new Map<string, Buffer>();

const memoryAdapter: Adapter = () => ({
  name: "memory",
  handleUpload: ({ file, storageFilePath }) => {
    bucket.set(storageFilePath, file.buffer);
  },
  handleDelete: ({ filename }) => {
    bucket.delete(filename);
  },
  staticHandler: () => new Response(null, { status: 404 }),
});

export default buildConfig({
  secret: "repro-secret",
  telemetry: false,
  db: sqliteAdapter({ client: { url: `file:${path.join(dirname, "repro.db")}` } }),
  collections: [
    {
      slug: "media",
      // Files go to the adapter; the plugin sets disableLocalStorage: true by default.
      upload: { staticDir: path.join(dirname, "local-uploads") },
      fields: [],
    },
  ],
  plugins: [cloudStoragePlugin({ collections: { media: { adapter: memoryAdapter } } })],
});
