# eslint-ts-shim

Run ESLint with a bundled **TypeScript 6** while your project stays on **TypeScript 7**.

`typescript-eslint` does not support TypeScript 7 yet — but your project needs to be on it.
`eslint-ts-shim` is a thin wrapper around `eslint` that forces the TypeScript version used by
`typescript-eslint` to 6, leaving everything else untouched: your eslint config, plugins,
rules, and the project's own `typescript`. It installs an `eslint-ts` command.

## Why?

Your project needs TypeScript 7, but `typescript-eslint` hasn't caught up yet. Pinning the
whole project back to TS 6 is not an option. `eslint-ts-shim` swaps the TypeScript version *only*
for the eslint process — the project itself keeps running TS 7 for build and type-check.

## How it works

1. `eslint-ts` locates the project's own `eslint`, so your config, plugins and rules apply
   verbatim.
2. It starts `eslint` in a child process with a tiny preload (`ts6-shim`).
3. The shim intercepts `require('typescript')` and resolves it to the **TypeScript 6** copy
   bundled with `eslint-ts-shim` — never the project's TS 7.

Result: `eslint` + `typescript-eslint` run against TS 6, while the project stays on TS 7.

## Installation

```bash
pnpm add -D eslint-ts-shim
```

`eslint-ts-shim` does **not** bundle eslint or `@typescript-eslint` — it uses what is already in
your project. Make sure both are installed.

## Usage

`eslint-ts` accepts the same arguments as `eslint`:

```bash
eslint-ts .
eslint-ts src
eslint-ts --fix .
```

Swap `eslint` for `eslint-ts` in your scripts:

```json
{
  "scripts": {
    "lint": "eslint-ts ."
  }
}
```

## Requirements

- Node.js >= 22
- `eslint` (v9+) and `@typescript-eslint/*` installed in the project being linted
- Run it from the project root (or a subdirectory) — `eslint-ts` resolves `eslint` by
  walking up from the current directory

## Limitations

- The shim remaps the bare `typescript` specifier only. Deep subpath imports
  (e.g. `typescript/lib/...`) are not redirected.
- `eslint-ts-shim` uses the host project's `eslint`; it does not ship its own.
- This is a compatibility shim, not a replacement for official `typescript-eslint` TS 7
  support — drop `eslint-ts-shim` as soon as that lands.

## Credits

The original idea for this compatibility approach — running `typescript-eslint` against a
bundled TypeScript 6 while the project stays on TypeScript 7 — belongs to
[Hugo](https://github.com/hugoms154); `eslint-ts-shim` is our implementation of that same
solution.

## License

MIT