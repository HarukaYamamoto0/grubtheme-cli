import { program } from 'commander';
import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { DEFAULT_ISO_FILENAME, DEFAULT_ISO_IMAGE_FOLDER, DEFAULT_ISO_IMAGE_PATH, TEMP_DIR } from '../constants';
import { join } from 'node:path';
import { createGrubConfigFile } from '../helpers/grub-config-file';
import { shell } from '../core/shell';
import { Logger } from '../structures/Logger';
import { normalizeOptionPath } from '../helpers/normalizeOptionPath';

export const prepareCommand = program
	.command('prepare')
	.description('create a bootable ISO image from an existing directory using grub-mkrescue')
	.option('-o, --output <path>', 'path where the ISO image will be written')
	.option('-s, --source <path>', 'path to the source directory used by grub-mkrescue')
	.option('-v, --verbose', 'enable verbose logging', false)
	.action(prepareCommandAction);

export interface PrepareOptions {
	output?: string;
	source?: string;
	verbose: boolean;
}

export async function prepareCommandAction(options: PrepareOptions): Promise<void> {
	const log = new Logger(`command:${prepareCommand.name()}`, options.verbose);

	const outputFile = normalizeOptionPath(DEFAULT_ISO_IMAGE_PATH, options.output);
	const sourceDir = normalizeOptionPath(DEFAULT_ISO_IMAGE_FOLDER, options.source);

	const pathToTempGrubFolder = join(sourceDir, 'boot', 'grub');
	const pathToTempGrubCfg = join(pathToTempGrubFolder, 'grub.cfg');
	const pathToTempIso = join(TEMP_DIR, DEFAULT_ISO_FILENAME);

	log.debug(`output path: ${outputFile}`);
	log.debug(`source directory: ${sourceDir}`);

	try {
		if (sourceDir === DEFAULT_ISO_IMAGE_FOLDER) {
			log.trace(`creating the temporary ISO directory structure at ${pathToTempGrubFolder}`);
			mkdirSync(pathToTempGrubFolder, { recursive: true });

			log.trace(`writing the configuration file to ${pathToTempGrubCfg}`);
			await createGrubConfigFile({ output: pathToTempGrubCfg });
		}

		log.trace(`creating the ISO image in ${pathToTempIso}`);
		await shell(['grub-mkrescue', '-o', pathToTempIso, sourceDir]);

		log.trace(`copying the ISO image from ${pathToTempIso} to ${outputFile}`);
		copyFileSync(pathToTempIso, outputFile);
	} finally {
		log.trace('removing temporary files used by the command');
		rmSync(DEFAULT_ISO_IMAGE_FOLDER, { recursive: true });
		rmSync(pathToTempIso, { recursive: true });
	}
}
