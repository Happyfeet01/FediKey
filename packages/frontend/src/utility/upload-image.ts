/*
 * SPDX-FileCopyrightText: Happyfeet01 and FediKey contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { ImageFrameParams } from './image-frame-renderer/ImageFrameRenderer.js';

export const PREVIEW_MAX_SIDE = 1000;

// Frame padding is relative to the photo height, including the horizontal borders.
export function fitImage(width: number, height: number, maxSide: number | null, frame?: ImageFrameParams | null) {
	if (maxSide == null) return { width, height };

	const border = frame?.borderThickness ?? 0;
	const top = frame?.labelTop.enabled ? frame.labelTop.padding : border;
	const bottom = frame?.labelBottom.enabled ? frame.labelBottom.padding : border;
	const scale = Math.min(1, maxSide / (width + height * 2 * border), maxSide / (height * (1 + top + bottom)));
	return {
		width: Math.max(1, Math.floor(width * scale)),
		height: Math.max(1, Math.floor(height * scale)),
	};
}

export async function loadEditorImage(file: Blob, maxSide: number | null, frame?: ImageFrameParams | null): Promise<ImageBitmap> {
	const source = await window.createImageBitmap(file);
	const { width, height } = fitImage(source.width, source.height, maxSide, frame);
	if (source.width === width && source.height === height) return source;

	// Resize before uploading to WebGL. A full-size texture survives even a small viewport.
	try {
		return await window.createImageBitmap(source, {
			resizeWidth: width,
			resizeHeight: height,
			resizeQuality: 'high',
		});
	} finally {
		source.close();
	}
}

export function exportPng(canvas: HTMLCanvasElement): Promise<Blob> {
	return new Promise((resolve, reject) => {
		const gl = canvas.getContext('webgl2');
		if (gl == null || gl.isContextLost() || gl.getError() !== gl.NO_ERROR) {
			reject(new Error('WebGL image rendering failed'));
			return;
		}
		canvas.toBlob(blob => {
			if (blob == null || gl.isContextLost()) {
				reject(new Error('Failed to encode edited image'));
			} else {
				resolve(blob);
			}
		}, 'image/png');
	});
}

export async function renderUploadImage<T>(
	image: ImageBitmap,
	params: T,
	createRenderer: (canvas: HTMLCanvasElement, image: ImageBitmap) => { render: (params: T) => Promise<void>; destroy: () => void },
): Promise<Blob> {
	const canvas = window.document.createElement('canvas');
	let renderer: ReturnType<typeof createRenderer> | undefined;
	try {
		try {
			renderer = createRenderer(canvas, image);
		} finally {
			// Both renderers copy the pixels synchronously in their constructors.
			image.close();
		}
		await renderer.render(params);
		return await exportPng(canvas);
	} finally {
		renderer?.destroy();
		canvas.width = canvas.height = 0;
	}
}
