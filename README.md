# Mac-style Screenshots for GNOME

A small GNOME Shell extension that adds two Mac-like screenshot shortcuts.

| Shortcut | Result |
|---|---|
| Ctrl + Super + 4 | Select an area and save it as a PNG on the Desktop |
| Ctrl + Super + Shift + 4 | Select an area and copy it to the clipboard only |

Press Esc to cancel a selection. Super is the Windows key, or Cmd on a Mac keyboard.

Requires GNOME Shell 50. Tested on Ubuntu 26.04 (Wayland).

## Install

Run these from the folder containing this README:

```bash
gnome-extensions pack --force .
gnome-extensions install --force mac-screenshot@local.shell-extension.zip
```

Log out and back in, then enable it:

```bash
gnome-extensions enable mac-screenshot@local
```

If it doesn't start, check that user extensions are turned on in the Extensions app.

## Free up Ctrl + Super + 4

GNOME and Ubuntu's dock use this shortcut to open a new window of the 4th dock app. To free it:

```bash
gsettings set org.gnome.shell.keybindings open-new-window-application-4 "[]"
gsettings set org.gnome.shell.extensions.dash-to-dock app-ctrl-hotkey-4 "[]"
```

The second command is only needed with Ubuntu Dock or Dash to Dock. To undo either one, use `gsettings reset` with the same schema and key, without the `"[]"`.

## License

Copyright (C) 2026 thelearningspace. Licensed under the GNU General Public License, version 2 or (at your option) any later version (GPL-2.0-or-later). See [LICENSE](LICENSE).
