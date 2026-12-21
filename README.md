> [!NOTE]
> This project is still under development.

A lightweight CLI tool for testing GRUB2 themes without having to reboot your computer.

Unlike conventional virtual machines that run an entire operating system, grubtheme-cli uses a minimal QEMU environment
that boots directly into GRUB, avoiding the overhead of running a full operating system.

## Performance

In local testing, the preview environment starts and renders a theme in under one second while using approximately 86 MB
of host memory.

The preview environment is designed to minimize resource usage, making it suitable even for low-end hardware. Hardware
acceleration is used when available, with a fallback to software emulation.

## Installation

There are two distributions available: a compiled binary, which can be downloaded from
the [GitHub Releases](https://github.com/HarukaYamamoto0/grubtheme-cli/releases) page, and an npm package published
as [grubtheme](https://www.npmjs.com/package/grubtheme).

| Package Manager | Command                    |
|-----------------|----------------------------|
| Bun             | `bun add -g grubtheme`     |
| npm             | `npm install -g grubtheme` |

> The npm package requires [Bun](https://bun.sh/?utm_source=chatgpt.com) to be installed, even when installed using npm,
> as the CLI relies on Bun-specific runtime APIs. Alternatively, standalone binaries are available through GitHub
> Releases and do not require a separate Bun installation.

### System Dependencies

The project relies on several system utilities to create disk images and run virtual machines. Some of these
dependencies may already be installed by default, while others must be installed separately, regardless of the
chosen distribution method.

On Debian-based distributions, such as Ubuntu and Linux Mint, you can install the required dependencies using:

```shell
sudo apt install qemu-system-x86 qemu-system-gui grub-common grub-pc-bin xorriso
```

## Usage

First, you need the ISO image used by the CLI. You can generate it using the command below or, if you are running
on a system such as Windows, download a prebuilt ISO image from the
[GitHub Releases](https://github.com/HarukaYamamoto0/grubtheme-cli/releases) page.

```shell
grubtheme prepare
```

This creates an ISO image at `~/.local/share/grubtheme/grubtheme-preview.iso`.

Now, launch QEMU by specifying the directory containing your GRUB2 theme. You can also optionally specify the screen
resolution that GRUB will use.

```shell
grubtheme preview ~/Downloads/Stardew-Valley --resolution 1280x720
```

> If you are running on a non-Linux system, you will need to specify the `--iso path/to/iso` option to tell the CLI
> where to find the downloaded ISO image.

This launches QEMU and boots directly into GRUB, allowing you to preview and test your themes without rebooting your
computer.

Once the initial setup is complete, you only need to use the `preview` command with the path to the theme you want to
test.

## How It Works

The underlying architecture and implementation details are documented in [how-it-works.md](./how-it-works.md).

## Contributing

Contributions are always welcome!

Even if the project appears inactive from time to time, as long as I'm still around, I'll gladly review any issues or
pull requests you open.

There are several TODO comments scattered throughout the codebase, most of which
cover fairly small, well-defined tasks. You could start with those if you'd like.

## Known Issues

### `unaligned pointer`

```text
unaligned pointer 0x50e00028
Aborted. Press any key to exit.
```

This error typically occurs when GRUB attempts to load a corrupted or incompatible font file used by the theme.

The issue has been observed with certain fonts, such as `Heiti` and `Xiangsu`, obtained from GRUB themes available
online.

## License

This project is licensed under the MIT License. See the [LICENSE](./LICENSE) file for details.
