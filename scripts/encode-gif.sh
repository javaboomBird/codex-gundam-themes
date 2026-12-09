#!/bin/sh
set -eu
if [ "$#" -ne 1 ]; then
  echo '用法：scripts/encode-gif.sh <录制的gundam-00-readme.webm>' >&2
  exit 64
fi
ROOT=$(CDPATH= cd -- "$(dirname -- "$0")/.." && pwd)
mkdir -p "$ROOT/docs/media"
ffmpeg -hide_banner -loglevel error -y -i "$1" \
  -filter_complex 'fps=16,scale=800:450:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full:max_colors=192:reserve_transparent=0[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle' \
  -loop 0 "$ROOT/docs/media/gundam-00-transam.gif"
