#!/bin/bash
# Imagem da tela inteira do shell headless: ./shot.sh /caminho/tela.png
source "$(dirname "$0")/env.sh"
out=$(realpath -m "${1:-$SD_HOME/shot.png}")
gdbus call --session --dest org.gnome.Shell.Screenshot --object-path /org/gnome/Shell/Screenshot \
    --method org.gnome.Shell.Screenshot.Screenshot false false "$out" >/dev/null
echo "$out"
