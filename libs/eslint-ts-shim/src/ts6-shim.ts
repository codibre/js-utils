// Forces every `require('typescript')` in this process to resolve to the
// TypeScript 6 copy bundled with eslint-ts-shim.
//
// Why: typescript-eslint does not support TypeScript 7 yet, but the host
// project must stay on TypeScript 7. This shim is preloaded into the eslint
// process (`node --require <shim> eslint ...`) so that, no matter which
// typescript-eslint the project loads, its `typescript` import lands on
// eslint-ts-shim's bundled TS 6 instead of the project's TS 7.
//
// Resolution is rooted at THIS file (eslint-ts-shim/dist/), so it always finds
// eslint-ts-shim's own typescript dependency — never the host project's TS 7.

import Module from 'node:module';
import { createRequire } from 'node:module';

const nodeRequire = createRequire(__filename);

// eslint-ts-shim's own TypeScript 6, installed under the aliased name `typescript6`
// (see package.json) so it does NOT shadow the `typescript` specifier resolved
// by eslint-ts-shim's own tooling (ts-jest, tsc) — those keep using the workspace
// TypeScript. Resolved from this package's location, never the host's.
const ts6Path: string = nodeRequire.resolve('typescript6');

// `Module._resolveFilename` is the internal hook module loaders use to remap
// specifiers. Reached through a narrow view so the patch stays `any`-free.
interface ModuleInternals {
	_resolveFilename(
		request: string,
		parent: NodeJS.Module | null,
		isMain: boolean,
		options?: Record<string, unknown>,
	): string;
}

const internals = Module as unknown as ModuleInternals;
const originalResolveFilename = internals._resolveFilename.bind(Module);

internals._resolveFilename = function patchedResolveFilename(
	request: string,
	parent: NodeJS.Module | null,
	isMain: boolean,
	options?: Record<string, unknown>,
): string {
	if (request === 'typescript') {
		return ts6Path;
	}
	return originalResolveFilename(request, parent, isMain, options);
};
