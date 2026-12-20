/*
 * SPDX-FileCopyrightText: Happyfeet01 and FediKey contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import { render } from '@testing-library/vue';
import { expect, test, vi } from 'vitest';
import { defineComponent } from 'vue';
import { useUploader } from '@/composables/use-uploader.js';
import { uploadFile } from '@/utility/drive.js';
import { alert } from '@/os.js';
import { i18n } from '@/i18n.js';

vi.mock('@/i.js', () => ({ ensureSignin: () => ({ policies: { watermarkAvailable: true } }) }));
vi.mock('@/os.js', () => ({ alert: vi.fn() }));
vi.mock('@/utility/drive.js', () => ({ uploadFile: vi.fn() }));
vi.mock('@/utility/lightbox.js', () => ({ isPreviewable: () => false }));
vi.mock('@/utility/watermark/WatermarkRenderer.js', () => ({ WatermarkRenderer: class {} }));
vi.mock('@/preferences.js', () => ({
	prefer: { s: { defaultImageCompressionLevel: 0, watermarkPresets: [{ id: 'default', layers: [] }], defaultWatermarkPresetId: 'default', imageFramePresets: [] } },
}));

test('a failed image edit blocks the original upload and can be retried', async () => {
	let uploader!: ReturnType<typeof useUploader>;
	const view = render(defineComponent({
		setup() {
			uploader = useUploader();
			return () => null;
		},
	}));
	const error = vi.spyOn(console, 'error').mockImplementation(() => {});
	vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('decode failed')));
	try {
		uploader.addFiles([new File(['test'], 'photo.jpg', { type: 'image/jpeg' })]);
		await vi.waitFor(() => expect(alert).toHaveBeenCalledOnce());
		expect(uploader.readyForUpload.value).toBe(false);
		await uploader.upload();
		expect(uploadFile).not.toHaveBeenCalled();
		const item = uploader.items.value[0];
		expect(item.imageProcessingFailed).toBe(true);
		const retry = uploader.getMenu(item).find(entry => entry && 'text' in entry && entry.text === i18n.ts.retry);
		if (!retry || !('action' in retry)) throw new Error('Missing retry action');
		item.watermarkLayers = null;
		retry.action(new PointerEvent('click'));
		await vi.waitFor(() => expect(uploader.readyForUpload.value).toBe(true));
		expect(uploadFile).not.toHaveBeenCalled();
	} finally {
		view.unmount();
		vi.unstubAllGlobals();
		error.mockRestore();
	}
});
