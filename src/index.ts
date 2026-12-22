#!/usr/bin/env bun

import { Command } from 'commander';
import packageJson from '../package.json';
import { previewCommand } from './commands/preview';
import { prepareCommand } from './commands/prepare';
import { createFolders } from './helpers/createFolders';
import { CACHE_DIR, DATA_DIR, LOG_DIR, TEMP_DIR } from './constants';

const program = new Command();

program.name(packageJson.name).description(packageJson.description).version(packageJson.version);

program.addCommand(previewCommand);
program.addCommand(prepareCommand);

const epipe = (error: NodeJS.ErrnoException): void => {
	if (error.code === 'EPIPE') process.exit(0);
	throw error;
};

process.stdout.on('error', epipe);
process.stderr.on('error', epipe);

// some commands expect these folders to exist
createFolders([DATA_DIR, TEMP_DIR, CACHE_DIR, LOG_DIR]);

program.parse();
