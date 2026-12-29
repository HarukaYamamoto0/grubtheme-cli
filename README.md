![grubtheme-cli](./.github/assets/banner.svg)

![NPM Version](https://img.shields.io/npm/v/grubtheme?style=flat&logo=npm&label=npm)
![NPM Downloads](https://img.shields.io/npm/dm/grubtheme?style=flat&logo=npm&label=npm%20downloads)
![GitHub Issues](https://img.shields.io/github/issues-raw/HarukaYamamoto0/grubtheme-cli?style=flat&logo=github&label=issues&color=green)
![License](https://img.shields.io/github/license/HarukaYamamoto0/grubtheme-cli?style=flat&label=license)
![GitHub Release](https://img.shields.io/github/v/release/HarukaYamamoto0/grubtheme-cli?style=flat&logo=github&label=release)
![GitHub Downloads](https://img.shields.io/github/downloads/HarukaYamamoto0/grubtheme-cli/total?style=flat&logo=github&label=github%20downloads)

![Bun](https://img.shields.io/badge/runtime-Bun-FBF0DF?style=flat&logo=bun)
![Platform](https://img.shields.io/badge/platform-Linux%20%7C%20Windows-blue?style=flat)
![QEMU](https://img.shields.io/badge/powered%20by-QEMU-FF6600?style=flat&logo=qemu)

> Preview GRUB2 themes using GRUB's own rendering engine, without rebooting your computer.

Rather than emulating or reimplementing GRUB's graphical interface, `grubtheme` launches a minimal QEMU virtual machine
that boots directly into GRUB itself. This allows you to test themes using GRUB's actual rendering engine without
booting a full operating system or modifying the bootloader installed on your host machine.

* [Features](#features)
* [Installation](#installation)
    * [System Dependencies](#system-dependencies)
        * [Windows](#windows)
            * [Hardware Acceleration (Recommended)](#hardware-acceleration-recommended)
            * [ISO Image](#iso-image)
        * [macOS](#macos)
* [Quick Start](#quick-start)
    * [1. Prepare the ISO image](#1-prepare-the-iso-image)
    * [2. Preview a theme](#2-preview-a-theme)
* [Help Command](#help-command)
* [How It Works](#how-it-works)
* [Known Issues](#known-issues)
    * [`unaligned pointer`](#unaligned-pointer)
    * [QEMU crashes when using TCG on Windows](#qemu-crashes-when-using-tcg-on-windows)
* [Contributing](#contributing)
* [License](#license)

## Features

- Preview GRUB2 themes without rebooting your computer.
- Test themes at different screen resolutions.
- Use GRUB's actual rendering engine rather than a custom implementation.
- Preview themes without requiring additional CLI-specific configuration files.
- Automatically load PF2 fonts from the theme directory.
- Run previews without root privileges, loop devices, or mounted disk images.

## Installation

There are two distributions available:

- An npm package published as [grubtheme](https://www.npmjs.com/package/grubtheme), which requires [Bun](https://bun.sh)
  at runtime.
- A standalone compiled binary, available through
  [GitHub Releases](https://github.com/HarukaYamamoto0/grubtheme-cli/releases), with the Bun runtime embedded.

To install the npm package globally:

```shell
bun add -g grubtheme
```

Alternatively, you can install it using npm:

```shell
npm install -g grubtheme
```

Bun is still required at runtime when installing the package through npm.

### System Dependencies

Both distributions rely on external system utilities. On Debian-based distributions, including Ubuntu and Linux Mint,
install QEMU to preview themes:

```shell
sudo apt install qemu-system-x86 qemu-system-gui
```

To generate the bootable ISO image locally, also install:

```shell
sudo apt install grub-common grub-pc-bin xorriso
```

| Package           | Purpose                                                                     |
|-------------------|-----------------------------------------------------------------------------|
| `qemu-system-x86` | Provides the QEMU system emulator for x86 systems.                          |
| `qemu-system-gui` | Provides graphical display backends for QEMU.                               |
| `grub-common`     | Provides GRUB utilities, including `grub-mkrescue` and `grub-script-check`. |
| `grub-pc-bin`     | Provides GRUB boot images and modules for legacy BIOS systems.              |
| `xorriso`         | Creates the bootable ISO image through `grub-mkrescue`.                     |

The `preview` command only requires the QEMU packages when a compatible ISO image is already available.
The remaining packages are used by the `prepare` command to build the ISO image.
If `grub-script-check` is available, it can also be used to validate GRUB configuration syntax during previews.

#### Windows

Download and install QEMU using one of the Windows installers listed on the
[official QEMU website](https://www.qemu.org/download/).

Make sure the QEMU installation directory, typically `C:\Program Files\qemu`, is included in your `PATH`.
See [Adding QEMU to PATH on Windows](https://github.com/HarukaYamamoto0/grubtheme-cli/wiki/Adding-QEMU-to-PATH-on-Windows)
for instructions.

##### Hardware Acceleration (Recommended)

For better performance, it is recommended to enable the **Windows Hypervisor Platform (WHP)**,
which allows QEMU to use hardware acceleration through its WHPX backend.

For installation and verification instructions,
see [Enabling WHPX](https://github.com/HarukaYamamoto0/grubtheme-cli/wiki/Enabling-WHPX).

##### ISO Image

The `prepare` command requires `grub-mkrescue`, which is not normally available on Windows.

Instead, download a prebuilt ISO image from [GitHub Releases](https://github.com/HarukaYamamoto0/grubtheme-cli/releases)
and specify its path when running the `preview` command using the `--iso` option.

For detailed instructions,
see [Using a Prebuilt ISO Image on Windows](https://github.com/HarukaYamamoto0/grubtheme-cli/wiki/Using-a-Prebuilt-ISO-Image-on-Windows).

#### macOS

> [!NOTE]
> macOS support is experimental and provided on a best-effort basis. Linux and Windows are the primary supported platforms.

On macOS, the required system dependencies can be installed using [Homebrew](https://brew.sh/):

```shell
brew install qemu i686-elf-grub xorriso
```

The `i686-elf-grub` package provides the GRUB utilities required to generate a bootable ISO image. The CLI automatically
detects their prefixed executable names.

Once the dependencies are installed, you can generate an ISO image using:

```shell
grubtheme prepare
```

## Quick Start

### 1. Prepare the ISO image

Before launching your first preview, generate a bootable ISO image:

```shell
grubtheme prepare
```

On Linux, the default output path is:

```text
~/.local/share/grubtheme/grubtheme-preview.iso
```

This step only needs to be performed once for normal use. The generated ISO can be reused when previewing different
themes or changing the screen resolution. You may need to rebuild it after updating the CLI if its boot environment
has changed.

Alternatively, download a prebuilt ISO image from the
[GitHub Releases](https://github.com/HarukaYamamoto0/grubtheme-cli/releases) page.

### 2. Preview a theme

Pass the path to a directory containing a GRUB theme. The `theme.txt` file must be located at the root of that
directory:

```text
Stardew-Valley/
├── theme.txt
├── background.png
├── font.pf2
└── icons/
```

```shell
grubtheme preview ~/Downloads/Stardew-Valley
```

To test the theme at a different resolution:

```shell
grubtheme preview ~/Downloads/Stardew-Valley --resolution 1280x720
```

To use a custom or prebuilt ISO image instead of the default one:

```shell
grubtheme preview ./Stardew-Valley --iso ./grubtheme-preview.iso
```

The selected theme is rendered in GRUB's graphical boot menu inside the virtual machine. The menu contains sample
operating system entries for testing purposes; it does not boot operating systems installed on your host machine.

## Help Command

Run `grubtheme --help` to display the available commands and options:

```text
Usage: grubtheme [options] [command]

A CLI tool that allows for previewing GRUB themes, using QEMU as a base

Options:
  -V, --version             output the version number
  -h, --help                display help for command

Commands:
  preview [options] <path>  use QEMU to boot a minimal VM in order to test a GRUB theme
  prepare [options]         create a bootable ISO image from an existing directory using grub-mkrescue
  help [command]            display help for command
```

To display the options available for an individual command:

```shell
grubtheme preview --help
grubtheme prepare --help
```

## How It Works

The preview environment consists of three independent inputs:

1. A **bootable ISO** containing GRUB and its bootstrap configuration, generated with `grub-mkrescue` or downloaded from
   a release.
2. A **theme disk**, which exposes the selected theme directory as a read-only virtual FAT filesystem using QEMU's
   `vvfat` block driver.
3. A **session disk**, which exposes a generated `session.cfg` containing settings specific to the current preview,
   such as the requested video resolution and font-loading commands.

Both virtual FAT disks are presented to the virtual machine as VirtIO block devices. GRUB reads the session
configuration, locates the theme, and renders it using its own graphical interface. This separation allows the theme
and session settings to change without rebuilding the ISO.

Close the preview before modifying the directories exposed to QEMU. The virtual FAT driver is not designed for live
synchronization, and modifying files on the host while the guest is accessing them can cause unexpected behavior.

For a more detailed explanation of the architecture, see [how-it-works.md](./how-it-works.md).

## Known Issues

### `unaligned pointer`

```text
unaligned pointer 0x50e00028
Aborted. Press any key to exit.
```

This error has been observed while GRUB was loading certain PF2 font files, including fonts named `Heiti` and `Xiangsu`
distributed with some themes. An incompatible or corrupted font is a possible cause, although the exact cause has not
been confirmed.

If you encounter this error, try temporarily removing or replacing the suspected font and run the preview again with
verbose logging and serial output enabled:

```shell
grubtheme preview ./my-theme --verbose --serial ./grub-debug.log
```

### QEMU crashes when using TCG on Windows

Certain Windows builds of QEMU may crash during startup when using the TCG accelerator with Control Flow Guard (CFG)
enabled.

This issue has been reproduced with QEMU 11.2.0.

See [QEMU crashes when using TCG on Windows](https://github.com/HarukaYamamoto0/grubtheme-cli/wiki/QEMU-crashes-when-using-TCG-on-Windows)
for troubleshooting instructions.

## Contributing

Contributions are always welcome!

The `development` branch is where new features and bug fixes are developed. If you are interested in contributing,
several TODO comments throughout the codebase identify small tasks that may serve as a starting point.

Even if the project appears inactive from time to time, feel free to open an issue or submit a pull request.
I'll review them whenever I can.

## License

This project is licensed under the MIT License. See [LICENSE](./LICENSE) for details.
