# script-gen monorepo

Structured CEFR-aware script generation for comprehensible-input language videos.

## Packages

- **`packages/script-gen`** — the library. Provider-agnostic pipeline that turns a structured input into a quality-checked script. This is what your cofounder consumes.
- **`packages/playground`** — local web UI on `localhost:3010` for you to test scripts by hand. Not shipped to consumers.

## Quick start

```bash
npm install            # installs both packages

# library tests
npm test

# command-line live test
OPENAI_API_KEY=sk-... npm run live -- packages/script-gen/examples/de-a1-supermarket.json

# web playground
OPENAI_API_KEY=sk-... npm run play
# → open http://localhost:3010
```

## Hand-off to cofounder

When you're happy with the library, your cofounder consumes only `packages/script-gen`:

```bash
# from a git URL
npm install github:reelang/script-gen#main -w packages/script-gen
# or, once you tag a release
npm install github:reelang/script-gen#v0.1.0
```

He doesn't see or need the playground.

## Layout

```
script-gen/
├── package.json                       # workspace root
├── packages/
│   ├── script-gen/                    # the library
│   │   ├── src/                       # pipeline, providers, types
│   │   ├── examples/                  # JSON inputs
│   │   ├── tests/                     # vitest
│   │   └── package.json
│   └── playground/                    # local dev UI
│       ├── server.ts                  # tiny Express on :3010
│       ├── public/index.html          # form + result panel
│       └── package.json
```
