// SPDX-FileCopyrightText: 2026 thelearningspace
// SPDX-License-Identifier: GPL-2.0-or-later

import Gio from 'gi://Gio';
import GLib from 'gi://GLib';
import Meta from 'gi://Meta';
import Shell from 'gi://Shell';
import St from 'gi://St';

import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import {Flashspot, SelectArea} from 'resource:///org/gnome/shell/ui/screenshot.js';

// Selections smaller than this (in either direction) are treated as a stray click.
const MIN_SIZE = 4;

function saveToDesktop(bytes) {
    const dir = GLib.get_user_special_dir(GLib.UserDirectory.DIRECTORY_DESKTOP) ??
        GLib.build_filenamev([GLib.get_home_dir(), 'Desktop']);
    GLib.mkdir_with_parents(dir, 0o755);

    const base = `Screenshot ${GLib.DateTime.new_now_local().format('%Y-%m-%d at %H.%M.%S')}`;
    for (let i = 1; ; i++) {
        const name = i === 1 ? `${base}.png` : `${base} (${i}).png`;
        const file = Gio.File.new_for_path(GLib.build_filenamev([dir, name]));
        try {
            // create() fails rather than overwriting an existing file.
            const stream = file.create(Gio.FileCreateFlags.NONE, null);
            stream.write_bytes(bytes, null);
            stream.close(null);
            return;
        } catch (e) {
            if (!e.matches(Gio.IOErrorEnum, Gio.IOErrorEnum.EXISTS))
                throw e;
        }
    }
}

function copyToClipboard(bytes) {
    St.Clipboard.get_default().set_content(
        St.ClipboardType.CLIPBOARD, 'image/png', bytes);
}

export default class MacScreenshotExtension extends Extension {
    enable() {
        this._selectArea = null;
        this._settings = this.getSettings();
        this._bind('area-to-desktop', saveToDesktop);
        this._bind('area-to-clipboard', copyToClipboard);
    }

    disable() {
        Main.wm.removeKeybinding('area-to-desktop');
        Main.wm.removeKeybinding('area-to-clipboard');
        this._selectArea?._grabHelper.ungrab();
        this._selectArea = null;
        this._settings = null;
    }

    _bind(name, deliver) {
        const action = Main.wm.addKeybinding(
            name, this._settings,
            Meta.KeyBindingFlags.IGNORE_AUTOREPEAT,
            Shell.ActionMode.NORMAL | Shell.ActionMode.OVERVIEW,
            () => this._capture(deliver));
        if (action === Meta.KeyBindingAction.NONE)
            console.warn(`${this.uuid}: the shortcut for ${name} is already in use`);
    }

    async _capture(deliver) {
        if (this._selectArea)
            return;

        try {
            this._selectArea = new SelectArea();
            let area;
            try {
                area = await this._selectArea.selectAsync();
            } finally {
                this._selectArea = null;
            }

            // Null when cancelled with Esc or by disabling the extension.
            if (!area || area.width < MIN_SIZE || area.height < MIN_SIZE)
                return;

            const stream = Gio.MemoryOutputStream.new_resizable();
            const {x, y, width, height} = area;
            await new Shell.Screenshot().screenshot_area(x, y, width, height, stream);
            stream.close(null);
            deliver(stream.steal_as_bytes());

            new Flashspot(area).fire();
            global.display.get_sound_player().play_from_theme(
                'screen-capture', 'Screenshot taken', null);
        } catch (e) {
            console.error(e, `${this.uuid}: screenshot failed`);
            Main.notifyError('Screenshot failed', e.message);
        }
    }
}
