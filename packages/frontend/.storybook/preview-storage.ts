/*
 * SPDX-FileCopyrightText: Happyfeet01 and FediKey contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

// Keep the preview independent of the browser's persistent application data.
const data = new Map<string, unknown>();

export async function get(key: string) {
	return structuredClone(data.get(key));
}

export async function set(key: string, value: unknown) {
	data.set(key, structuredClone(value));
}

export async function del(key: string) {
	data.delete(key);
}

export async function clear() {
	data.clear();
}
