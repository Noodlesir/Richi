# Installation and Local Setup

## Prerequisites

Required:

- A modern browser
- A local HTTP server

Optional:

- Git
- Node.js LTS
- A code editor

No runtime npm package is required for the storefront.

## Start the Storefront

Use any static HTTP server. Python is unavailable on some systems, so use the
option available on the computer.

### VS Code Live Server

1. Open the project root in VS Code.
2. Open [richi.html](../richi.html).
3. Use Live Server to serve the project.
4. Open the local URL shown by Live Server.

### npm `serve`

After Node.js and npm are installed:

```powershell
npm install --global serve
serve .
```

Open `http://localhost:3000/richi.html`.

### Node.js built-in server

No project script exists yet. A server can be added through the optional
`package.json` setup in [COMPLETION_GUIDE.md](COMPLETION_GUIDE.md).

## Verify Catalog Access

Open `/products.json` directly through the local server. It should return the
JSON catalog.

Do not open [richi.html](../richi.html) with `file://` for final verification,
because browsers restrict or block fetch operations in that context.

## Open the Demo Admin

Serve the project locally and open:

```text
/admin.html
```

The demo password is intentionally visible in [admin.js](../admin.js). It must
not be used as a production credential.
