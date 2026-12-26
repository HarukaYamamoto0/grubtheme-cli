import { program } from 'commander';
import { expandPath } from '../helpers/expandPath';
import type { VideoResolution } from '../types';
import { SESSION_FOLDER_PATH, SESSION_FILE_PATH, DEFAULT_ISO_PATH, DEFAULT_SERIAL_OUTPUT_PATH } from '../constants';
import { Logger } from '../structures/Logger';
import { stdoutWrite } from '../helpers/iolog';
import { normalizeOptionPath } from '../helpers/normalizeOptionPath';
import { cpSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { changeResolution } from '../helpers/grub-config-file';
import { runScriptCheck } from '../core/runners/runScriptCheck';
import { homepage } from '../../package.json' with { type: 'json' };
import type { BlockDevice } from '../core/buildQemuCommand';
import { runQemu } from '../core/runners/runQemu';

export const previewCommand = program
	.command('preview')
	.description('use QEMU to boot a minimal VM in order to test a GRUB theme')
	.argument('<path>', 'path to theme')
	.option('-i, --iso <path>', 'path to a prepared disk image ready for use with QEMU')
	.option('-c, --config <config>', 'path to a custom grub.cfg file')
	.option('-r, --resolution <resolution>', 'resolution supported by the QEMU video adapter')
	.option('-s, --serial <path>', 'path to the QEMU serial output file', DEFAULT_SERIAL_OUTPUT_PATH)
	.option('-v, --verbose', 'enable verbose logging', false)
	.action(previewCommandAction);

export interface PreviewOptions {
	iso?: string;
	config?: string;
	resolution?: VideoResolution;
	serial: string;
	verbose: false;
}

export async function previewCommandAction(path: string, options: PreviewOptions): Promise<void> {
	if (!Bun.which('qemu-system-x86_64')) {
		throw new Error('QEMU is not installed');
	}

	const log = new Logger(`command:${previewCommand.name()}`, options.verbose);

	log.trace('normalizing options');
	const themeDir = expandPath(path);
	const imagePath = normalizeOptionPath(DEFAULT_ISO_PATH, options.iso);
	const config = options.config ? expandPath(options.config) : undefined;
	const resolution = options.resolution;
	const serialOutputPath = normalizeOptionPath(DEFAULT_SERIAL_OUTPUT_PATH, options.serial);

	log.debug(`resolved theme dir ${themeDir}`);
	log.debug(`resolved image path ${imagePath}`);
	log.debug(`resolved config ${config}`);
	log.debug(`resolved resolution ${resolution}`);
	log.debug(`resolved serial output path ${serialOutputPath}`);

	try {
		if (!(await Bun.file(imagePath).exists())) {
			log.error(
				`ISO image not found in ${imagePath}\n\n` +
					'help: generate an ISO image using `grubtheme prepare`\n' +
					'help: specify an existing image using `--iso <path>`\n' +
					`note: prebuilt images are available at ${homepage}/releases`,
			);

			process.exit(1);
		}

		log.trace(`creating a session directory at ${SESSION_FOLDER_PATH}`);
		mkdirSync(SESSION_FOLDER_PATH, { recursive: true });

		if (config) {
			log.debug(`copying the custom session configuration file from ${config} to ${SESSION_FILE_PATH}`);
			cpSync(config, SESSION_FILE_PATH, { force: true });
		}

		const configFile = Bun.file(SESSION_FILE_PATH);
		const exists = await configFile.exists();
		let content = 'set gfxmode=1920x1080';

		if (exists) {
			log.debug(`a session configuration file already exists at ${SESSION_FILE_PATH}. Updating its contents`);
			content = await configFile.text();
		}

		if (resolution) {
			log.debug(`setting the resolution to ${resolution}`);
			content = changeResolution(content, resolution);
		}

		log.trace('preloading fonts');
		const fileInRoot = readdirSync(themeDir, { encoding: 'utf-8' });

		for (const file of fileInRoot) {
			if (file.endsWith('.pf2')) {
				log.debug(`preloading font ${file} in the session configuration file`);
				content += `\nloadfont ($theme_disk)/${file}`;
			}
		}

		log.trace(`writing the final configuration file to ${SESSION_FILE_PATH}`);
		await configFile.write(content);

		log.trace('checking session configuration syntax');
		await runScriptCheck(SESSION_FILE_PATH);

		log.trace('creating block devices');
		const blockDevices: BlockDevice[] = [
			{
				driver: 'vvfat',
				nodeName: 'theme_disk',
				directory: themeDir,
				readOnly: true,
			},
		];

		blockDevices.push({
			driver: 'vvfat',
			nodeName: 'session_disk',
			directory: SESSION_FOLDER_PATH,
			readOnly: true,
		});

		log.info('launching QEMU...');
		stdoutWrite('launching QEMU...');

		await runQemu({
			image: imagePath,
			devices: blockDevices,
			serialOutputPath: serialOutputPath,
		});
	} finally {
		log.trace('removing temporary files used by the command');
		rmSync(SESSION_FOLDER_PATH, { recursive: true, force: true });
	}
}
