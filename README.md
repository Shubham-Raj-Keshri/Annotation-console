# Annotation Console

A Next.js dashboard for viewing and interacting with annotation tasks, including live updates, filtering, pagination, cached data, and streamed AI summaries.

## Run the app

1. Install dependencies:

```bash
npm install
```

2. Start the mock API server:

```bash
npm run mock
```

3. In a second terminal, start the Next.js app:

```bash
npm run dev
```

The app runs on http://localhost:3000 and the mock server on http://localhost:4000.

## Run tests

```bash
npm test
```

## Notes

- The app uses a normalized task model, Redux Toolkit state, a WebSocket live feed, IndexedDB caching, and safe markdown rendering for streamed summaries.
- The mock server intentionally sends messy payloads and untrusted markdown content to exercise normalization and sanitization paths.
