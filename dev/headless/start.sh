#!/bin/bash
# Sobe (ou reinicia) um GNOME Shell headless com o dist/ da extensão. JS via ./eval.sh,
# imagem da tela via ./shot.sh. Rode `bun run build` antes.
set -e
source "$(dirname "$0")/env.sh"
"$(dirname "$0")/stop.sh"

UUID=screenshot-draw@mateusseiboth.github.io
mkdir -p "$XDG_DATA_HOME/gnome-shell/extensions" "$XDG_CONFIG_HOME" "$XDG_CACHE_HOME" "$SD_RUNTIME" "$HOME"
chmod 700 "$SD_RUNTIME"
ln -sfn "$SD_REPO/dist" "$XDG_DATA_HOME/gnome-shell/extensions/$UUID"
ln -sfn "$SD_REPO/dev/headless/devtools" "$XDG_DATA_HOME/gnome-shell/extensions/sd-devtools@local"

dbus-daemon --session --fork --print-address=3 --print-pid=4 3>"$SD_HOME/bus" 4>"$SD_HOME/bus.pid"
export DBUS_SESSION_BUS_ADDRESS=$(cat "$SD_HOME/bus")

gsettings set org.gnome.shell disable-user-extensions false
gsettings set org.gnome.shell enabled-extensions "['sd-devtools@local','$UUID']"
gsettings set org.gnome.shell welcome-dialog-last-shown-version '999'

DISPLAY_ARGS=(--headless --virtual-monitor 1280x800)
[ -z "$SD_DEVKIT" ] || DISPLAY_ARGS=(--devkit)

gnome-shell "${DISPLAY_ARGS[@]}" --wayland --no-x11 \
    --wayland-display sd-wl-0 >"$SD_HOME/shell.log" 2>&1 &
echo $! >"$SD_HOME/shell.pid"

isShellReady() {
    gdbus call --session --dest org.gnome.Shell --object-path /org/gnome/Shell \
        --method org.gnome.Shell.Eval 'global.context.unsafe_mode' 2>/dev/null | grep -q true
}

for attempt in $(seq 60); do
    isShellReady && break
    if ! kill -0 "$(cat "$SD_HOME/shell.pid")" 2>/dev/null || [ "$attempt" = 60 ]; then
        tail -20 "$SD_HOME/shell.log" >&2
        exit 1
    fi
    sleep 0.5
done

"$(dirname "$0")/eval.sh" "Main.extensionManager.lookup('$UUID').state"
echo "Shell no ar. Log: $SD_HOME/shell.log"
