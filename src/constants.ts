import { join } from 'node:path';
import envPaths from 'env-paths';

// The env-paths package is used to resolve OS-specific paths.
// Although only Linux is currently supported, defining these constants
// this way from the start will minimize future refactoring when adding
// support for other operating systems.

export const APP_NAME = 'grubtheme';
export const APP_PATHS = envPaths(APP_NAME, {
	suffix: '',
});

export const DATA_DIR = APP_PATHS.data;
export const TEMP_DIR = APP_PATHS.temp;
// export const CONFIG_DIR = APP_PATHS.config;
export const CACHE_DIR = APP_PATHS.cache;
export const LOG_DIR = APP_PATHS.log;

export const TEMP_ISO_FOLDER = join(TEMP_DIR, 'iso');
export const DEFAULT_ISO_PATH = join(DATA_DIR, 'grubtheme-preview.iso');

export const SESSION_FOLDER_PATH = join(CACHE_DIR, 'session-dir');
export const SESSION_FILE_PATH = join(SESSION_FOLDER_PATH, 'session.cfg');

export const DEFAULT_SERIAL_OUTPUT_PATH = join(TEMP_DIR, 'qemu-serial.log');
