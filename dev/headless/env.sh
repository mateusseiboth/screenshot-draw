# Sessão isolada para o shell headless: D-Bus, dconf, dados e socket Wayland próprios,
# para nunca tocar no desktop real.
SD_REPO=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
SD_HOME=${SD_HEADLESS_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/sd-headless}
# O caminho do socket Wayland tem limite de 108 bytes: o runtime dir precisa ser curto.
SD_RUNTIME=${SD_RUNTIME:-${XDG_RUNTIME_DIR:-/tmp}/sdh}
export SD_HEADLESS_DIR=$SD_HOME SD_RUNTIME

export XDG_DATA_HOME=$SD_HOME/data XDG_CONFIG_HOME=$SD_HOME/config XDG_CACHE_HOME=$SD_HOME/cache
export XDG_RUNTIME_DIR=$SD_RUNTIME WAYLAND_DISPLAY=sd-wl-0
export HOME=$SD_HOME/home
unset DISPLAY
[ ! -f "$SD_HOME/bus" ] || export DBUS_SESSION_BUS_ADDRESS=$(cat "$SD_HOME/bus")
