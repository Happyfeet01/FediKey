/*
 * SPDX-FileCopyrightText: Happyfeet01 and FediKey contributors
 * SPDX-License-Identifier: AGPL-3.0-only
 */

import type { ILocale } from './types.js';

// Fill gaps in the 2026.12.0 translations until Crowdin supplies these keys.
export const fedikeyFallbacks = {
	'de-DE': {
		uploadFolderDeletionConfirm: 'Dieser Ordner ist der Standardordner für Uploads. Wenn du ihn löschst, werden neue Dateien direkt im Hauptverzeichnis deines Drives gespeichert.',
		cannotUploadBecauseNoSuchFolder: 'Der Zielordner wurde nicht gefunden. Prüfe in den Einstellungen den Standardordner für Uploads.',
		driveFileSelectionLimitReached: 'Du kannst höchstens {max} Dateien auf einmal auswählen.',
		_imageFrameEditor: { borderRadius: 'Eckenradius' },
		_settings: { expandUrlPreviewAutomatically: 'URL-Vorschauen automatisch ausklappen' },
		_imageEffector: {
			_fxs: { vignette: 'Vignette', bloom: 'Leuchteffekt' },
			_fxProps: { additiveBlend: 'Additiv mischen' },
		},
	},
	'en-US': {
		uploadFolderDeletionConfirm: 'This is your default upload folder. If you delete it, new files will be uploaded to the root of your Drive.',
		cannotUploadBecauseNoSuchFolder: 'The destination folder could not be found. Check your default upload folder in settings.',
		driveFileSelectionLimitReached: 'You can select up to {max} files at a time.',
		_imageFrameEditor: { borderRadius: 'Corner radius' },
		_settings: { expandUrlPreviewAutomatically: 'Automatically expand URL previews' },
		_imageEffector: {
			_fxs: { vignette: 'Vignette', bloom: 'Bloom' },
			_fxProps: { additiveBlend: 'Additive blend' },
		},
	},
} satisfies Record<'de-DE' | 'en-US', ILocale>;
