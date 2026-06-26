Place a `taskforge.ico` file in this folder before building the installer.

How to make one quickly:
- Take any square PNG of the TaskForge logo (256x256 or larger).
- Convert it to a multi-resolution .ico at https://www.icoconverter.com/
  (or use ImageMagick: `magick logo.png -define icon:auto-resize=16,32,48,64,128,256 taskforge.ico`).
- Save as `taskforge.ico` here.

If this file is missing, Inno Setup will compile but use its default icon.
