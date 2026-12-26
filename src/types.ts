/**
 * Represents a video resolution setting.
 *
 * Accepts either a resolution string in the form of width by height, using numeric
 * pixel dimensions separated by "x", or the value "auto" to allow the resolution
 * to be selected automatically.
 */
export type VideoResolution = `${number}x${number}` | 'auto';

export type Accelerators = 'hvf' | 'mshv' | 'kvm' | 'nvmm' | 'tcg' | 'whpx' | 'xen';
export type DisplayBackends =
	'default' | 'none' | 'gtk' | 'sdl' | 'egl-headless' | 'curses' | 'cocoa' | 'spice-app' | 'dbus';
