/**
 * Represents a video resolution setting.
 *
 * Accepts either a resolution string in the form of width by height, using numeric
 * pixel dimensions separated by "x", or the value "auto" to allow the resolution
 * to be selected automatically.
 */
export type VideoResolution = `${number}x${number}` | 'auto';

/**
 * Identifies the virtualization acceleration backend used to run a virtual machine or emulator.
 *
 * The value selects a platform-specific or fallback accelerator, such as hardware-assisted
 * virtualization on supported hosts or software-based translation when hardware acceleration
 * is unavailable.
 */
export type AcceleratorBackend = 'hvf' | 'mshv' | 'kvm' | 'nvmm' | 'tcg' | 'whpx' | 'xen';

/**
 * Identifies the display backend used for rendering and window system integration.
 *
 * Use `default` to allow the runtime to select the most appropriate backend for
 * the current platform and environment. Other values request a specific backend
 * when supported.
 */
export type DisplayBackend =
	'default' | 'none' | 'gtk' | 'sdl' | 'egl-headless' | 'curses' | 'cocoa' | 'spice-app' | 'dbus';

/**
 * Identifies the backend used to create and manage interactive display windows.
 *
 * The value determines which platform or toolkit implementation is selected:
 * - `default` selects the default backend for the current environment.
 * - `gtk` selects the GTK-based backend.
 * - `sdl` selects the SDL-based backend.
 * - `cocoa` selects the Cocoa-based backend on macOS.
 */
export type InteractiveDisplayBackend = 'default' | 'gtk' | 'sdl' | 'cocoa';
