# How It Works

Most of the heavy lifting is handled by QEMU and GRUB itself. The CLI acts as an orchestration layer, responsible for
preparing the boot environment, exposing the required files to the virtual machine, and launching the preview.

Rather than implementing a custom theme renderer, the CLI runs an actual instance of GRUB inside a lightweight QEMU
virtual machine. This allows themes to be rendered by the bootloader itself without modifying the host's boot
configuration or requiring a reboot.

![Architecture of the GRUB theme preview environment](./.github/assets/grubtheme-architecture.svg)

## Preparing the Boot Image

QEMU supports booting from ISO images attached as virtual optical media. The CLI uses the [
`grub-mkrescue`](https://www.gnu.org/software/grub/manual/grub/html_node/Invoking-grub_002dmkrescue.html) utility to
generate a bootable ISO containing GRUB and a custom `grub.cfg` file.

The ISO acts as a reusable boot environment. It contains the logic required to initialize the preview rather than the
theme assets or session-specific preferences.

When QEMU starts, the virtual machine firmware boots from the ISO, GRUB initializes, and its configuration script is
executed.

Since the only purpose of the virtual machine is to render a GRUB theme, no operating system needs to be installed or
booted.

## Exposing Host Directories to GRUB

To make external files available to GRUB, the CLI relies on
QEMU's [Virtual FAT disk images (VVFAT)](https://www.qemu.org/docs/master/system/images.html#virtual-fat-disk-images)
support.

VVFAT allows QEMU to expose an ordinary host directory as a virtual block device containing a FAT filesystem. From
GRUB's perspective, it behaves like a conventional disk.

This eliminates the need to manually create disk images, format partitions, mount filesystems, or copy files into them.

The CLI exposes two directories as read-only virtual disks:

| Virtual disk | Source                  | Purpose                                               |
|--------------|-------------------------|-------------------------------------------------------|
| Theme disk   | User-provided directory | Contains the theme definition and its assets.         |
| Session disk | CLI-generated directory | Contains preview preferences and initialization data. |

The ISO provides the bootloader and its initialization logic, while the virtual disks provide the data consumed at
runtime.

### The Theme Disk

The theme disk represents the directory supplied by the user.

During initialization, the custom `grub.cfg` searches the available devices for the expected theme file and resolves its
location.

Once the theme is located, GRUB can access its definition and associated assets, such as images and fonts, directly
through the virtual FAT filesystem.

This allows different themes to be previewed without rebuilding or modifying the bootable ISO.

### The Session Disk

The session disk is dynamically generated and managed by the CLI. Its primary purpose is to provide session-specific
configuration to GRUB, including user preferences such as the requested display resolution.

The CLI also performs custom font discovery on the host system before launching the virtual machine, preparing the
information GRUB needs to load those fonts.

Performing filesystem discovery on the host reduces the amount of work required inside GRUB's comparatively limited
scripting environment and keeps the initialization script simpler.

The session directory is considered an internal implementation detail and should not be modified manually.

## Initializing the Preview

Once the virtual machine starts, the custom `grub.cfg` is responsible for:

1. Locating the theme and session disks.
2. Loading the session configuration.
3. Loading the required fonts.
4. Applying the requested graphics settings.
5. Loading the theme definition.
6. Displaying the GRUB graphical menu.

The resulting preview is rendered by GRUB itself, not by the CLI or a separate theme-rendering engine.

## Why This Architecture?

Separating the boot environment from the theme and session data provides several advantages:

- **Reusability:** the same bootable ISO can be used across multiple preview sessions.
- **No privileged disk operations:** there is no need to create loop devices or mount filesystems during preview
  preparation.
- **Native rendering:** themes are rendered by GRUB itself rather than an independent implementation.
- **Reduced overhead:** no guest operating system is required.
- **Separation of concerns:** session-specific configuration remains independent of the boot environment.
- **Read-only access:** the guest cannot modify the host directories through the exposed virtual disks.

Because VVFAT is not a live filesystem synchronization mechanism, modifying the backing directories while the virtual
machine is accessing them should be avoided.

## Further Reading

- [QEMU - Virtual FAT disk images](https://www.qemu.org/docs/master/system/images.html#virtual-fat-disk-images)
- [QEMU - Block drivers reference](https://www.qemu.org/docs/master/system/qemu-block-drivers.html)
- [GNU GRUB - Making a GRUB bootable CD-ROM](https://www.gnu.org/software/grub/manual/grub/html_node/Making-a-GRUB-bootable-CD_002dROM.html)
- [GNU GRUB - Invoking grub-mkrescue](https://www.gnu.org/software/grub/manual/grub/html_node/Invoking-grub_002dmkrescue.html)
- [GNU GRUB - Shell-like scripting](https://www.gnu.org/software/grub/manual/grub/html_node/Shell_002dlike-scripting.html)
- [GNU GRUB - Theme file format](https://www.gnu.org/software/grub/manual/grub/html_node/Theme-file-format.html)