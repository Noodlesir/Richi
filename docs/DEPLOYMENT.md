# Deployment Guide

## Recommended Service: Vercel

Vercel is recommended for this static college project because setup is simple
and deployment is free for the project scale.

### Prerequisites

- GitHub account
- Vercel account
- Project pushed to GitHub

### Steps

1. Confirm the repository root contains:

   - `richi.html`
   - `richi.css`
   - `richi.js`
   - `products.json`
   - `vercel.json`

2. Push the project to GitHub.
3. Sign in to Vercel.
4. Import the GitHub repository.
5. Select **Other** or leave the framework preset unset.
6. Deploy.

The root rewrite is configured in [vercel.json](../vercel.json):

```json
{
  "rewrites": [
    { "source": "/", "destination": "/richi.html" }
  ]
}
```

### Exclude the Admin Dashboard

[.vercelignore](../.vercelignore) contains:

```text
admin.html
admin.css
admin.js
```

This reduces public exposure, although hidden credentials must still never be
used for production security.

### Vercel Verification

Visit:

- `/`
- `/richi.html`
- `/products.json`
- `/favicon.svg`

Confirm:

- `/products.json` returns JSON
- The root URL opens the storefront
- Product names and prices load
- The browser console has no fetch errors
- Admin URLs are unavailable

## Netlify Alternative

1. Push the repository to GitHub.
2. Create a Netlify site.
3. Import the GitHub repository.
4. Set the publish directory to the repository root.
5. Add `_redirects`:

   ```text
   / /richi.html 200
   ```

6. Use Netlify configuration or a build workflow to exclude admin assets.

## GitHub Pages Alternative

GitHub Pages can host static files but cannot use Vercel's `.vercelignore`.
The repository must be structured so admin assets are not committed or are
excluded by a deployment workflow.

Pages setup:

1. Push to GitHub.
2. Open repository Settings.
3. Open Pages.
4. Select a source branch or GitHub Actions.
5. Publish.

If `/` does not open `richi.html`, rename it to `index.html` or configure a
Pages redirect workflow.

## Public Demo Limitations

The cart is browser-local. Checkout, newsletter, policies, and admin edits are
demonstration functionality. Do not imply that the deployment is a real
commercial store.
