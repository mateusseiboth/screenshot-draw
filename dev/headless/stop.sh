#!/bin/bash
source "$(dirname "$0")/env.sh"
for name in shell bus; do
    pidfile="$SD_HOME/$name.pid"
    [ -f "$pidfile" ] || continue
    pid=$(cat "$pidfile")
    kill "$pid" 2>/dev/null
    for _ in $(seq 30); do
        kill -0 "$pid" 2>/dev/null || break
        sleep 0.1
    done
    kill -0 "$pid" 2>/dev/null && kill -KILL "$pid" && sleep 0.5
    rm -f "$pidfile"
done
rm -f "$SD_HOME/bus"
exit 0
