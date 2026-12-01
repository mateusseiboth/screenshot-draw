import {Extension} from 'resource:///org/gnome/shell/extensions/extension.js';

// Só é carregada pelo dev/headless/start.sh, na sessão de teste isolada.
export default class DevTools extends Extension {
    enable() {
        global.context.unsafe_mode = true;
    }

    disable() {
        global.context.unsafe_mode = false;
    }
}
