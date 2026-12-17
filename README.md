> [!NOTE]
> This project is still under development.

A CLI tool that lets you test GRUB2 themes without having to reboot your computer. It uses QEMU to launch an extremely
lightweight virtual machine, optimized to run smoothly even on low-end hardware.

## Installation

There are two distributions available: a compiled binary, which can be downloaded from
the [GitHub Releases](https://github.com/HarukaYamamoto0/grubtheme-cli/releases) page, and a npm package published
as [grubtheme](https://www.npmjs.com/package/grubtheme).

| Package Manager | Command                    |
|-----------------|----------------------------|
| Bun             | `bun add -g grubtheme`     |
| npm             | `npm install -g grubtheme` |

### System Dependencies

The project relies on several system utilities to create disk images and run virtual machines. Some of these
dependencies may already be installed by default, while others must be installed separately, regardless of the
chosen distribution method.

On Debian-based distributions, such as Ubuntu and Linux Mint, you can install the required dependencies using:

```shell
sudo apt install qemu-system-x86 grub-mkrescue xorriso
```

These packages provide the following components:

| Component         | Purpose                      |
|-------------------|------------------------------|
| `qemu-system-x86` | Runs the virtual machine.    |
| `grub-mkrescue`   | Creates bootable ISO images. |
| `xorriso`         | `grub-mkrescue` dependency   |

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
