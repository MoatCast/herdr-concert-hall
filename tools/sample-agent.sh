#!/bin/sh
# tools/sample-agent.sh <title> <claude-code|codex> <working|blocked|done|idle> [text]
# Looks like an agent to Herdr and runs none. Type a state and Return to change it.
stty -echo; printf '\033[2J\033[H\033]2;%s\007' "$1"; printf '\n%b' "$4"
say(){ printf '\033]7501;state=%s:app=%s\033\\' "$1" "$2"; }
say "$3" "$2"; while read s; do say "$s" "$2"; done
