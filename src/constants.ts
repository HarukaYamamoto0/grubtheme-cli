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
// export const LOG_DIR = APP_PATHS.log;

export const DEFAULT_ISO_IMAGE_FOLDER = join(TEMP_DIR, 'iso');
export const DEFAULT_ISO_FILENAME = 'grubtheme-preview.iso';
export const DEFAULT_ISO_IMAGE_PATH = join(DATA_DIR, DEFAULT_ISO_FILENAME);

export const CACHE_SESSION_DIR_PATH = join(CACHE_DIR, 'session-dir');
export const CACHED_CONFIG_FILE_PATH = join(CACHE_SESSION_DIR_PATH, 'session.cfg');
