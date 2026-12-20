/*
 * SPDX-FileCopyrightText: syuilo and misskey-project
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { type Preview, setup } from '@storybook/vue3';
import isChromatic from 'chromatic/isChromatic';
import { setupWorker } from 'msw/browser';
import { mswLoader } from 'msw-storybook-addon/csf3';
import { clear } from './preview-storage.js';
import { userDetailed } from './fakes.js';
import { commonHandlers, onUnhandledFrame } from './mocks.js';
import themes from './themes.js';
import '@tabler/icons-webfont/dist/tabler-icons.min.css';
import '../src/style.scss';

function initAccount() {
	localStorage.setItem('account', JSON.stringify({
		...userDetailed(),
		policies: {},
	}));
}

// The frontend reads the account and requests registry data at module initialization.
initAccount();
const worker = setupWorker(...commonHandlers);
await worker.start({ onUnhandledFrame });

const [{ default: components }, { default: directives }, { default: widgets }, { themeManager }, { prefer }, { popups }, { store }] = await Promise.all([
	import('../src/components/index.js'),
	import('../src/directives/index.js'),
	import('../src/widgets/index.js'),
	import('../src/theme.js'),
	import('../src/preferences.js'),
	import('../src/os.js'),
	import('../src/store.js'),
]);

setup((app) => {
	components(app);
	directives(app);
	widgets(app);
	if (isChromatic()) {
		prefer.commit('animation', false);
	}
});

const preview = {
	globalTypes: {
		misskeyTheme: {
			description: 'Theme',
			toolbar: {
				icon: 'paintbrush',
				items: Object.entries(themes)
					.filter(([id]) => !id.startsWith('_'))
					.map(([value, theme]) => ({ value, title: theme.name })),
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: { misskeyTheme: 'l-light' },
	async beforeEach() {
		initAccount();
		await store.ready;
		await clear();
		for (const key of Object.keys(store.def) as (keyof typeof store.def)[]) {
			const value = structuredClone(store.def[key].default);
			Object.assign(store.s, { [key]: value });
			store.r[key].value = value;
		}
	},
	decorators: [
		(Story, context) => {
			const theme = themes[context.globals.misskeyTheme as keyof typeof themes] ?? themes['l-light'];
			themeManager.updateTheme(theme);
			return Story();
		},
		(Story, context) => {
			return {
				setup() {
					return {
						context,
						popups,
					};
				},
				template:
					'<component :is="popup.component" v-for="popup in popups" :key="popup.id" v-bind="popup.props" v-on="popup.events"/>' +
					'<story />',
			};
		},
	],
	loaders: [mswLoader(async () => worker)],
	parameters: {
		controls: {
			exclude: /^__/,
		},
		msw: {
			handlers: commonHandlers,
		},
	},
} satisfies Preview;

export default preview;
