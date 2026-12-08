# Payload: server-side uploads renamed because of files in `staticDir` with plugin-cloud-storage

With `@payloadcms/plugin-cloud-storage`, uploads are stored by the adapter, and the plugin sets `disableLocalStorage: true` by default. A server-side upload is still renamed when a file with the same name exists in the collection's `staticDir`, even though no document and no stored object uses that name.

## Run

```bash
npm ci
npm run repro
```

`payload.config.ts` sets up SQLite, a `media` upload collection with `staticDir: local-uploads`, and plugin-cloud-storage with an in-memory adapter. `repro.ts` writes an unrelated `report.txt` into `local-uploads/`, then uploads `report.txt` and `notes.txt` through the Local API.

## Result on Payload 3.94.2 (Node 24.22.3, macOS 26.3.1)

```json
{
  "payload": "3.94.2",
  "uploadedAs": {
    "report.txt": "report-1.txt",
    "notes.txt": "notes.txt"
  },
  "bucketKeys": [
    "report-1.txt",
    "notes.txt"
  ],
  "mediaDocsWithThatName": 0
}
```

`report.txt` is stored as `report-1.txt`, although no media document has that name and the bucket was empty. `notes.txt`, the control, keeps its name.

## Expected

`report.txt` keeps its name. With local storage disabled, files in `staticDir` shouldn't count as name clashes.
