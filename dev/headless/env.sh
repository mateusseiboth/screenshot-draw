# Sessão isolada para o shell headless: D-Bus, dconf, dados e socket Wayland próprios,
# para nunca tocar no desktop real.
SD_REPO=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)
SD_HOME=${SD_HEADLESS_DIR:-${XDG_CACHE_HOME:-$HOME/.cache}/sd-headless}
# O caminho do socket Wayland tem limite de 108 bytes: o runtime dir precisa ser curto.
# No devkit a janela aparece no compositor da sessão real: o runtime dir é o dela (Wayland
# do host e PipeWire), e só o socket do shell aninhado tem nome próprio.
SD_HOST_RUNTIME=${SD_HOST_RUNTIME:-${XDG_RUNTIME_DIR:-/tmp}}
SD_HOST_WAYLAND=${SD_HOST_WAYLAND:-${WAYLAND_DISPLAY:-wayland-0}}
SD_RUNTIME=${SD_RUNTIME:-$SD_HOST_RUNTIME/sdh}
[ -z "$SD_DEVKIT" ] || SD_RUNTIME=$SD_HOST_RUNTIME
export SD_HEADLESS_DIR=$SD_HOME SD_RUNTIME SD_HOST_RUNTIME SD_HOST_WAYLAND

export XDG_DATA_HOME=$SD_HOME/data XDG_CONFIG_HOME=$SD_HOME/config XDG_CACHE_HOME=$SD_HOME/cache
export XDG_RUNTIME_DIR=$SD_RUNTIME WAYLAND_DISPLAY=sd-wl-0
[ -z "$SD_DEVKIT" ] || export WAYLAND_DISPLAY=$SD_HOST_WAYLAND
export HOME=$SD_HOME/home
unset DISPLAY
[ ! -f "$SD_HOME/bus" ] || export DBUS_SESSION_BUS_ADDRESS=$(cat "$SD_HOME/bus")
