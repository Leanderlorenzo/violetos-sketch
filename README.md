# Sketch for VioletOS

Draw with your finger, change colors and widths, erase, undo and redo. Four sketchbook slots store compact drawings locally. Each saved drawing must fit in 4 KiB. This edition omits photo tracing and file export.

## Install

Find **Sketch** in the VioletOS Store or [download sketch-aarch64.elf](https://github.com/Leanderlorenzo/violetos-sketch/releases/latest/download/sketch-aarch64.elf) for an AArch64 device. The package ID is `sketch`. Keep the binary intact so the installer can read its capabilities.

## Build

Install Violet Agent on macOS. If needed, set `VIOLET_AGENT_APP` to its .app path. Run the following command from this repository.

```sh
python3 build.py
```

The result is `dist/sketch-aarch64.elf`. No browser or web server is required.

The native adaptation uses the VioletOS SDK and local device storage. It has a smaller feature set than the browser version. See the [original project](https://github.com/Leanderlorenzo/Violet-Games-Leander-Lorenzo/tree/7fd046398623c7f090586a19f7a64ec59065c679/sketch) for the source this edition is based on.
