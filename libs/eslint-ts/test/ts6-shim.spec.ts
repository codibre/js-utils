import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

describe('ts6-shim', () => {
	const shimPath = resolve(__dirname, '../dist/ts6-shim.js');
	let emptyDir = '';

	beforeAll(() => {
		// A directory with no typescript installed anywhere up the tree, so the
		// only way `require('typescript')` can resolve is through the shim. This
		// mirrors the real scenario: the host project pins TS 7 (or the eslint
		// process would otherwise see a different TS), and eslint-ts must still
		// hand typescript-eslint its own bundled TS 6.
		emptyDir = mkdtempSync(join(tmpdir(), 'eslint-ts-shim-'));
	});

	afterAll(() => {
		rmSync(emptyDir, { recursive: true, force: true });
	});

	it('leaves typescript unresolvable without the shim', () => {
		expect(() =>
			execFileSync(process.execPath, ['-e', 'require("typescript")'], {
				cwd: emptyDir,
				stdio: 'pipe',
			}),
		).toThrow();
	});

	it('resolves typescript to the bundled TS 6 with the shim', () => {
		const version = execFileSync(
			process.execPath,
			[
				'--require',
				shimPath,
				'-e',
				'process.stdout.write(require("typescript").version)',
			],
			{ cwd: emptyDir, stdio: 'pipe', encoding: 'utf8' },
		).trim();
		expect(version).toMatch(/^6\./);
	});
});
