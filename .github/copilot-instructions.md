# Project Instructions

## v0 for UI/UX Work

When the task is related to visual design, UX refinement, layout hierarchy, component composition, or Tailwind styling:

1. Prefer generating a first-pass design proposal through the backend v0 workflow endpoint `POST /api/design-assist`.
2. Use the response as a draft, then adapt to this codebase's current HTML + Vanilla JS + Tailwind approach.
3. Keep MVP scope: do not add extra pages or unrelated features.
4. Preserve existing product flow: upload -> style select -> generate -> before/after slider.
5. Do not hardcode secrets in code or docs. Read `V0_API_KEY` from environment only.

## API Keys

- `REPLICATE_API_TOKEN` is required for room restaging.
- `V0_API_KEY` is required for design-assist workflow.

Never commit real tokens.
