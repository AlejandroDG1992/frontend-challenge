# Challenge - Frontend

This project implements a small frontend for listing documents, creating local documents, receiving real-time notifications from the sample server, and sorting/viewing them as list or grid.

Overview
- Uses the provided sample server for fetching random documents and websocket notifications.
- All frontend is plain TypeScript + DOM (no frameworks), built with Vite.

Features implemented
- Display documents in list or grid view.
- Real-time notifications: shows a toast when the server emits a notification (WS).
- Create a new document locally via a small form (appends to the list immediately).
- Sort documents by name, version or creation date (ascending/descending).

Notes about server
- The sample server (`server/server.go`) only exposes `GET /documents` and `ws://.../notifications` (it generates fake docs and notifications).

How to run
1. Start the sample server (in a separate terminal):

```bash
cd server
go run server.go
```

2. Install and run the frontend dev server:

```bash
cd ..
npm install
npm run dev
```

3. Open the app in the browser (Vite will show the URL).

A set of browser-based test runners is available in `/tests/` while the Vite dev server is running.

The test suite is divided into three separate runners:

- `e2e.html` – end-to-end tests that validate the full application flow.
- `integration.html` – integration tests that verify interactions between modules.
- `unit.html` – unit tests for individual functions and modules.

All test runners execute automated checks (document creation, sorting, state handling, UI operations, etc.) and print results both on the page and in the browser console.

Design choices
The architecture is organized into multiple independent modules to keep the code clean, maintainable, and framework-free:

- `main.ts` – application entry point and orchestration.
- `ui.ts` – UI rendering and DOM event handling.
- `store.ts` – internal state management.
- `api.ts` – server communication and network utilities.
- `notifications.ts` – user notifications and messaging layer.
- `utils.ts` – shared utilities and helper functions.
