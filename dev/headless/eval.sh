#!/bin/bash
# Roda JavaScript dentro do shell headless: ./eval.sh 'Main.overview.hide()'
source "$(dirname "$0")/env.sh"
gdbus call --session --dest org.gnome.Shell --object-path /org/gnome/Shell \
    --method org.gnome.Shell.Eval "$1"
