import { defineConfig } from 'tsup';

export default defineConfig({
	entry: {
		cli: 'src/cli.ts',
		'ts6-shim': 'src/ts6-shim.ts',
	},
	outDir: 'dist',
	format: ['cjs'],
	platform: 'node',
	target: 'node22',
	dts: false,
	clean: true,
	tsconfig: 'tsconfig.json',
	splitting: false,
	sourcemap: false,
	minify: false,
	shims: false,
});
