# EchoLink private Railway deployment

This deployment is a single-owner marketing workflow testing workspace.

- Service: `echolink-mail` in the existing Menu-Flow project.
- Entry: `/welcome`. Health check: `/health`.
- Access uses `OWNER_PASSWORD`, referenced from the Echo service. This is an owner login secret, not a provider API key. Every workspace route and API sits behind the signed owner cookie; write requests require the same origin.
- Settings contains browser-session keys for Gemini, Resend, and SendGrid. Keys are attached only to same-origin API requests, relayed transiently, and never saved to server variables or data files. Disconnecting clears them. Closing the tab ends the session.
- Set a Gemini model ID in Settings; default is `gemini-2.5-flash`. Model access depends on the owner's provider account.
- Set a provider-verified sender email before testing a real email request. No real emails are sent as part of deployment validation. Sandbox mode returns `simulated`; a successful provider submission returns `queued`, never an unverified delivery claim.
- Leads, transactions, dispatch history, and local app records use the `/data` volume. The previous Firebase client SDK and embedded config have been removed. Local JSON storage supports one process/replica; do not scale horizontally without a shared database.
- Owner-authenticated CSV imports work through the UI without exposing server HMAC secrets. Public webhooks and visitor lead forms remain behind the owner lock for this private testing phase.
- The existing MiniMax/HeyGen generation and full workflow execution code were simulations. These now return explicit unavailable/not-executed errors. No fake videos or completed workflows are produced. Stock video library assets and dashboard figures are identified as examples.
- Automatic drip sending, Google/org administration, SMTP/webhook mail delivery, and delivery-confirmation webhooks still need separate integration work and live tests. There is no unattended worker holding browser keys.

Validation: `npm ci`, `npm run lint`, `npm test`, `npm run build`. Unit/integration checks use fake keys and mocked provider responses; no paid generation or real email dispatch is used.
