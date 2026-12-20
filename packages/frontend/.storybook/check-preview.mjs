/*
 * SPDX-FileCopyrightText: Happyfeet01 and FediKey contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';

const browser = await chromium.launch();
try {
	const page = await browser.newPage({ baseURL: 'http://127.0.0.1:4917' });
	const errors = [];
	page.on('pageerror', error => errors.push(error.message));
	for (const [story, theme, scheme, selector, text] of [
		['components-mkuserlistpreview--default', 'l-light', 'light', 'a[href="/list/abc"]', 'Example'],
		['components-mkbutton--default', 'd-dark', 'dark', 'button', 'Text'],
	]) {
		await page.goto(`/iframe.html?viewMode=story&id=${story}&globals=misskeyTheme:${theme}`);
		const element = page.locator(`#storybook-root ${selector}`);
		await element.waitFor({ state: 'visible', timeout: 15000 });
		assert.equal((await element.innerText()).trim(), text);
		assert.equal(await page.locator('html').getAttribute('data-color-scheme'), scheme);
		assert.deepEqual(errors, []);
		console.log(`Rendered ${story} in ${scheme} mode`);
	}
} finally {
	await browser.close();
}
