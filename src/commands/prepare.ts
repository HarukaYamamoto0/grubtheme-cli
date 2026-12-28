import { program } from 'commander';
import { copyFileSync, cpSync, mkdirSync, rmSync } from 'node:fs';
import { DATA_DIR, DEFAULT_ISO_PATH, TEMP_DIR, TEMP_ISO_FOLDER } from '../constants';
import { join } from 'node:path';
import { createGrubConfigFile } from '../helpers/grub-config-file';
import { Logger } from '../structures/Logger';
import { normalizeOptionPath } from '../helpers/normalizeOptionPath';
import { stdoutWrite } from '../helpers/iolog';
import { grubMkrescueCommand, runMkRescue } from '../core/runners/runMkRescue';
import { extractGrubModules } from '../helpers/extractGrubModules';
import { runScriptCheck } from '../core/runners/runScriptCheck';
import { formatMissingMkRescue } from '../diagnostics/missing-mkrescue';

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

	if (!grubMkrescueCommand) {
		log.error(formatMissingMkRescue());
		process.exit(1);
	}

	const sourceDir = normalizeOptionPath(TEMP_ISO_FOLDER, options.source);
	const outputFile = normalizeOptionPath(DEFAULT_ISO_PATH, options.output);

	log.debug(`source directory: ${sourceDir}`);
	log.debug(`output path: ${outputFile}`);

	const tmpConfigFilePath = join(sourceDir, 'boot', 'grub', 'grub.cfg');
	const tmpIsoFilePath = join(TEMP_DIR, 'grub-preview-tmp.iso');

	try {
		if (sourceDir === TEMP_ISO_FOLDER) {
			log.debug(`writing the configuration file to ${tmpConfigFilePath}`);
			await createGrubConfigFile({ output: tmpConfigFilePath });
		} else {
			log.debug(`copying the directory from ${sourceDir} to ${TEMP_ISO_FOLDER}`);
			cpSync(sourceDir, TEMP_ISO_FOLDER, { recursive: true, force: true });
		}

		const grubConfigFile = Bun.file(tmpConfigFilePath);

		log.trace(`validating the configuration file path`);
		if (!(await grubConfigFile.exists())) {
			log.error(`invalid configuration file path. Falling back to the default configuration...`);
			await createGrubConfigFile({ output: tmpConfigFilePath });
		}

		log.trace('checking config file syntax');
		await runScriptCheck(tmpConfigFilePath);

		log.trace('preloading modules');
		const grubConfigContent = await grubConfigFile.text();
		const modules = extractGrubModules(grubConfigContent);
		log.debug(`modules successfully loaded: ${modules.join(', ')}`);

		log.trace(`creating the ISO image in ${tmpIsoFilePath}`);
		await runMkRescue(sourceDir, tmpIsoFilePath, modules);

		log.trace(`creating the data directory (${DATA_DIR}) if it does not exist...`);
		mkdirSync(DATA_DIR, { recursive: true });

		log.trace(`copying the ISO image from ${tmpIsoFilePath} to ${outputFile}`);
		copyFileSync(tmpIsoFilePath, outputFile);

		log.info(`iso image successfully written to ${outputFile}`);
		stdoutWrite(`iso image successfully written to ${outputFile}`);
	} finally {
		log.trace('removing temporary files used by the command');
		rmSync(TEMP_ISO_FOLDER, { recursive: true });
		rmSync(tmpIsoFilePath, { recursive: true });
	}
}
