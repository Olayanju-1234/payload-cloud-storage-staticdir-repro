import fs from "node:fs/promises";
import path from "node:path";
import { getPayload } from "payload";
import config, { bucket } from "./payload.config.ts";

const payload = await getPayload({ config });
const upload = (name: string) => {
  const data = Buffer.from(`contents of ${name}`);
  return payload.create({ collection: "media", data: {}, file: { data, mimetype: "text/plain", name, size: data.length } });
};

// A file with the same name happens to sit in staticDir, for example an upload from local development.
const staticDir = path.resolve("local-uploads");
await fs.mkdir(staticDir, { recursive: true });
await fs.writeFile(path.join(staticDir, "report.txt"), "an unrelated local file");

const clashing = await upload("report.txt");
const control = await upload("notes.txt");

console.log(JSON.stringify({
  payload: JSON.parse(await fs.readFile("node_modules/payload/package.json", "utf8")).version,
  uploadedAs: { "report.txt": clashing.filename, "notes.txt": control.filename },
  bucketKeys: [...bucket.keys()],
  mediaDocsWithThatName: (await payload.count({ collection: "media", where: { filename: { equals: "report.txt" } } })).totalDocs,
}, null, 2));
process.exit(0);
