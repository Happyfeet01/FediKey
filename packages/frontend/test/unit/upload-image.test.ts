/*
 * SPDX-FileCopyrightText: Happyfeet01 and FediKey contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { afterEach, describe, expect, test, vi } from 'vitest';
import type { ImageFrameParams } from '@/utility/image-frame-renderer/ImageFrameRenderer.js';
import { exportPng, fitImage, loadEditorImage, renderUploadImage } from '@/utility/upload-image.js';

const label = { enabled: true, padding: 0.2, scale: 1, textBig: '', textSmall: '', withQrCode: true, centered: false };
const frame: ImageFrameParams = {
	borderThickness: 0.05, borderRadius: 0.1, labelTop: { ...label, enabled: false }, labelBottom: label,
	bgColor: [1, 1, 1], fgColor: [0, 0, 0], font: 'sans-serif',
};

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe('image editor memory use', () => {
	test('reserves the border and label inside the selected upload size', () => {
		expect(fitImage(3024, 4032, 1500, frame)).toEqual({ width: 900, height: 1200 });
		expect(fitImage(4032, 3024, 2000, frame)).toEqual({ width: 1860, height: 1395 });
		expect(fitImage(3024, 4032, 1125, { ...frame, labelTop: label })).toEqual({ width: 602, height: 803 });
	});

	test('preserves uncompressed and small images, and never produces a zero-sized side', () => {
		expect(fitImage(3024, 4032, null, frame)).toEqual({ width: 3024, height: 4032 });
		expect(fitImage(100, 200, 1500, frame)).toEqual({ width: 100, height: 200 });
		expect(fitImage(1, 8000, 1000)).toEqual({ width: 1, height: 1000 });
	});

	test('resizes the decoded bitmap and frees the original before GPU upload', async () => {
		const source = { width: 3024, height: 4032, close: vi.fn() };
		const resized = { width: 1125, height: 1500 };
		const decode = vi.fn().mockResolvedValueOnce(source).mockResolvedValueOnce(resized);
		vi.stubGlobal('createImageBitmap', decode);
		expect(await loadEditorImage(new Blob(), 1500)).toBe(resized);
		expect(decode).toHaveBeenLastCalledWith(source, { resizeWidth: 1125, resizeHeight: 1500, resizeQuality: 'high' });
		expect(source.close).toHaveBeenCalledOnce();
	});

	test('releases the original when resizing fails', async () => {
		const source = { width: 3024, height: 4032, close: vi.fn() };
		vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValueOnce(source).mockRejectedValueOnce(new Error('resize')));
		await expect(loadEditorImage(new Blob(), 1000)).rejects.toThrow('resize');
		expect(source.close).toHaveBeenCalledOnce();
	});

	test('rejects empty encodes and always releases the bitmap, renderer and canvas', async () => {
		const close = vi.fn();
		const destroy = vi.fn();
		const canvas = window.document.createElement('canvas');
		vi.spyOn(window.document, 'createElement').mockReturnValue(canvas);
		const gl = { isContextLost: () => false, NO_ERROR: 0, getError: () => 0 };
		Object.assign(canvas, { getContext: () => gl, toBlob: (callback: BlobCallback) => callback(null) });
		await expect(renderUploadImage({ close } as unknown as ImageBitmap, frame, () => ({
			render: async () => {
				expect(close).toHaveBeenCalledOnce();
			},
			destroy,
		}))).rejects.toThrow('encode');
		expect(destroy).toHaveBeenCalledOnce();
		expect([canvas.width, canvas.height]).toEqual([0, 0]);
	});

	test('rejects a blob returned after the WebGL context is lost', async () => {
		const gl = { isContextLost: vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true), NO_ERROR: 0, getError: () => 0 };
		const canvas = window.document.createElement('canvas');
		Object.assign(canvas, { getContext: () => gl, toBlob: (callback: BlobCallback) => callback(new Blob(['invalid'])) });
		await expect(exportPng(canvas)).rejects.toThrow('encode');
	});
});
