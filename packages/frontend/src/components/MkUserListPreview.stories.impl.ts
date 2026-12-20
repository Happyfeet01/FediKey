/*
 * SPDX-FileCopyrightText: Happyfeet01 and FediKey contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { StoryObj } from '@storybook/vue3';
import MkUserListPreview from './MkUserListPreview.vue';

export const Default = {
	args: {
		list: { id: 'abc', name: 'Example', createdAt: '2026-01-01T00:00:00.000Z', isPublic: true },
		to: '/list/abc',
	},
	parameters: { layout: 'centered' },
} satisfies StoryObj<typeof MkUserListPreview>;
