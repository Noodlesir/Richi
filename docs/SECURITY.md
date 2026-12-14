# Security Guide

## Current Security Status

The project is a static frontend demo.

The password in [admin.js](../admin.js) is visible to anyone who can retrieve
the JavaScript file. It is not secure authentication and must not be presented
as one.

## Browser-Only Data

Local storage contains:

- Theme preference
- Cart product IDs and quantities
- Demo admin catalog edits

Do not store passwords, payment details, API keys, customer records, or private
keys in local storage or static JavaScript.

## Deployment Safety

Before deployment:

1. Exclude `admin.html`, `admin.css`, and `admin.js` through `.vercelignore`
   or a deployment workflow.
2. Keep demo password limitations clearly visible.
3. Keep checkout and newsletter text explicitly labeled as demo functionality.
4. Verify that no secrets exist in the repository.
5. Do not publish real inventory or customer information.

## Production Requirements

For a real store, implement:

- Server-side authentication
- Password hashing and secure session cookies
- Role-based authorization
- HTTPS
- Secure database storage
- Server-side cart validation
- Server-side price and currency validation
- Inventory checks
- Payment provider integration
- CSRF protection
- Rate limiting
- Security headers
- Dependency scanning
- Secret environment variables

## Vulnerability Reporting

This repository currently has no incident process or private disclosure channel.
Before a production release, add a documented security contact or GitHub
private vulnerability reporting workflow.
