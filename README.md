# OKUI

A UI library for the OK (Omq Khafi) family: shadcn-compatible components, Arabic-first with full RTL, a light/dark achromatic theme.

OKUI is consumed through a shadcn registry served at `ui.omqkhafi.dev`. Nothing is published to npm. This repository is the docs site and the registry source.

OKUI 0.1.0 has 97 components (15 of them charts) and 1888 icons; set up a project with `bunx --bun shadcn@latest init https://ui.omqkhafi.dev/init`, and read the docs at [ui.omqkhafi.dev](https://ui.omqkhafi.dev).

## Develop

```bash
bun install
bun run verify
bun run dev
```

## Deploy

The site and the registry are one Next.js app with standalone output. Production (`ui.omqkhafi.dev`) runs on our own server with Dokploy, from the image GitHub Actions builds, and changes only on a release: see "Releases" in [AGENTS.md](AGENTS.md). The `Dockerfile` builds in three stages with Bun: install, `bun run build` (registry first, then the site), and a slim runtime image.

```bash
docker build -t okui .
docker run --rm -p 3000:3000 okui
```

The container listens on port 3000 (`PORT`, bound to `0.0.0.0`). The registry is served at `/r/registry.json` and `/r/<name>.json`, with CORS open and a five-minute cache. DNS and hosting settings are not part of this repository.

See [AGENTS.md](AGENTS.md) for the layout, scripts and rules, and [CONTRIBUTING.md](CONTRIBUTING.md) to contribute. Licensed under [Apache-2.0](LICENSE).
