#!/usr/bin/env node
// eslint-ts-shim — run ESLint with a bundled TypeScript 6 even when the project is
// on TypeScript 7.
//
// Strategy: locate the host project's own eslint (so the project's config,
// plugins and rules are used unchanged), then start it in a child process with
// this package's TS6 shim preloaded. The shim remaps `typescript` to eslint-ts-shim's
// bundled TS 6, so typescript-eslint keeps working even though the project
// pins TypeScript 7.

import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';

const cwd = process.cwd();

// The bits of eslint's package.json we care about.
interface EslintPkg {
	bin?: string | { eslint?: string };
}

// Resolve eslint from the host project. We deliberately use the PROJECT's
// eslint — not a bundled one — so the project's eslint config and plugins
// apply verbatim; eslint-ts only swaps the TypeScript version underneath.
//
// eslint gates its subpaths through `exports`, which does not expose
// `bin/eslint.js`, so `require.resolve('eslint/bin/eslint.js')` throws
// ERR_PACKAGE_PATH_NOT_EXPORTED. We go through the (exported) package.json and
// resolve the declared bin from its own directory instead.
//
// createRequire(cwd) walks up the directory tree, so this also works when
// eslint-ts is invoked from a subdirectory of the project.
function resolveEslintBin(): string {
	const projectRequire = createRequire(resolve(cwd, 'eslint-ts-resolver.js'));
	try {
		const pkgPath = projectRequire.resolve('eslint/package.json');
		const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as EslintPkg;
		const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.eslint;
		if (!bin) {
			throw new Error('eslint package.json declares no "eslint" bin');
		}
		return resolve(dirname(pkgPath), bin);
	} catch (error: unknown) {
		const reason = error instanceof Error ? error.message : String(error);
		console.error(
			'[eslint-ts] could not resolve eslint from the current project.\n' +
				`Reason: ${reason}\n` +
				'Install eslint and @typescript-eslint in the project you are linting, ' +
				'then run eslint-ts from the project (or a subdirectory of it).',
		);
		process.exit(1);
	}
}

const eslintBin = resolveEslintBin();

// The shim sits next to this file in dist/ and is preloaded into the child.
const shimPath = createRequire(__filename).resolve('./ts6-shim.js');

const result = spawnSync(
	process.execPath,
	['--require', shimPath, eslintBin, ...process.argv.slice(2)],
	{ stdio: 'inherit', cwd },
);

if (result.error) {
	console.error('[eslint-ts] failed to start eslint:');
	console.error(result.error.message);
	process.exit(1);
}

process.exit(result.status ?? 1);
