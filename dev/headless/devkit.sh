#!/bin/bash
# Mesmo shell isolado do start.sh, mas visível: abre numa janela (mutter-devkit) dentro da
# sessão real. D-Bus, dconf e HOME continuam separados.
export SD_DEVKIT=1
exec "$(dirname "$0")/start.sh"
