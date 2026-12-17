import { program } from 'commander';
import { expandPath } from '../helpers/expandPath';
import type { VideoResolution } from '../types';
import { type BlockDevice, runQemu } from '../core/runners/runQemu';
import { DEFAULT_ISO_IMAGE_PATH, CACHE_SESSION_DIR_PATH, CACHED_CONFIG_FILE_PATH } from '../constants';
import { Logger } from '../structures/Logger';
import { stdoutWrite } from '../helpers/iolog';
import { normalizeOptionPath } from '../helpers/normalizeOptionPath';
import { cpSync, mkdirSync, readdirSync } from 'node:fs';
import { changeResolution } from '../helpers/grub-config-file';

export const previewCommand = program
	.command('preview')
	.description('use QEMU to boot a minimal VM in order to test a GRUB theme')
	.argument('<path>', 'path to theme')
	.option('-i, --image <path>', 'path to a prepared disk image ready for use with QEMU')
	.option('-c, --config <config>', 'path to a custom grub.cfg file')
	.option('-r, --resolution <resolution>', 'resolution supported by the QEMU video adapter')
	.option('-v, --verbose', 'enable verbose logging', false)
	.action(previewCommandAction);

export interface PreviewOptions {
	image?: string;
	config?: string;
	resolution?: VideoResolution;
	verbose: false;
}

export async function previewCommandAction(path: string, options: PreviewOptions): Promise<void> {
	const log = new Logger(`command:${previewCommand.name()}`, options.verbose);

	const themeDir = expandPath(path);
	const imagePath = normalizeOptionPath(DEFAULT_ISO_IMAGE_PATH, options.image);
	const config = options.config ? expandPath(options.config) : undefined;
	const resolution = options.resolution;

	log.debug(`resolved themeDir ${themeDir}`);
	log.debug(`resolved imagePath ${imagePath}`);
	log.debug(`resolved config ${config}`);
	log.debug(`resolved resolution ${resolution}`);

	try {
		const blockDevices: BlockDevice[] = [
			{
				driver: 'vvfat',
				nodeName: 'theme_disk',
				directory: themeDir,
				readOnly: true,
			},
		];

		log.trace(`creating a session directory at ${CACHE_SESSION_DIR_PATH}`);
		mkdirSync(CACHE_SESSION_DIR_PATH, { recursive: true });

		if (config) {
			log.trace(`copying the custom session configuration file from ${config} to ${CACHED_CONFIG_FILE_PATH}`);
			cpSync(config, CACHED_CONFIG_FILE_PATH, { force: true });
		}

		const configFile = Bun.file(CACHED_CONFIG_FILE_PATH);
		const exists = await configFile.exists();
		let content = 'set gfxmode=1920x1080';

		if (exists) {
			log.debug(
				`a session configuration file already exists at ${CACHED_CONFIG_FILE_PATH}. Updating its contents`,
			);
			content = await configFile.text();
		}

		if (resolution) content = changeResolution(content, resolution);

		const fileInRoot = readdirSync(themeDir, { encoding: 'utf-8' });

		for (const file of fileInRoot) {
			if (file.endsWith('.pf2')) {
				log.debug(`preloading font ${file} in the session configuration file`);
				content += `\nloadfont ($theme_disk)/${file}`;
			}
		}

		await configFile.write(content);

		blockDevices.push({
			driver: 'vvfat',
			nodeName: 'session_disk',
			directory: CACHE_SESSION_DIR_PATH,
			readOnly: true,
		});

		stdoutWrite('launching QEMU...');

		await runQemu({
			image: imagePath,
			devices: blockDevices,
		});
	} finally {
		// log.trace('removing temporary files used by the command');
		// rmSync(CACHE_SESSION_DIR_PATH, { recursive: true, force: true });
	}
}
