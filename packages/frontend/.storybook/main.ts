/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import type { StorybookConfig } from '@storybook/vue3-vite';
import { mergeConfig } from 'vite';
import turbosnap from 'vite-plugin-turbosnap';

const require = createRequire(import.meta.url);

const config = {
	stories: ['../src/**/*.mdx', '../src/**/*.stories.@(js|jsx|ts|tsx)'],
	staticDirs: [{ from: '../assets', to: '/client-assets' }],
	addons: [
		getAbsolutePath('@storybook/addon-docs'),
		getAbsolutePath('@storybook/addon-links'),
	],
	framework: {
		name: getAbsolutePath('@storybook/vue3-vite') as '@storybook/vue3-vite',
		options: {},
	},
	core: {
		disableTelemetry: true,
	},
	async viteFinal(config) {
		config.plugins = (config.plugins ?? []).filter(plugin =>
			!plugin || typeof plugin !== 'object' || !('name' in plugin) ||
			(plugin.name !== 'replace' && plugin.name !== 'createSearchIndex'),
		);

		config.build = { ...config.build, target: ['chrome108', 'firefox109', 'safari16'] };
		return mergeConfig(config, {
			// Use the generated Storybook locale before resolving the general @@/ alias.
			resolve: {
				alias: [
					{ find: '@@/js/locale.js', replacement: join(import.meta.dirname, 'locale.ts') },
					{ find: '@/utility/idb-proxy.js', replacement: join(import.meta.dirname, 'preview-storage.ts') },
				],
			},
			plugins: [
				{
					name: 'storybook-empty-emoji-cache',
					transform(code: string, id: string) {
						// The production cache read creates an async import cycle in the preview.
						if (!id.endsWith('/src/custom-emojis.ts')) return null;
						return code.replace(/await get\(['"]emojis['"]\)/, '[]');
					},
					enforce: 'pre',
				},
				{
					// XXX: https://github.com/IanVS/vite-plugin-turbosnap/issues/8
					...(turbosnap as any as typeof turbosnap['default'])({
						rootDir: config.root ?? process.cwd(),
					}),
					name: 'fake-turbosnap',
				},
			],
		});
	},
} satisfies StorybookConfig;
export default config;

function getAbsolutePath(value: string): string {
	return dirname(require.resolve(join(value, 'package.json')));
}
