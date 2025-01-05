#!/usr/bin/env bash

# find gif files in `content/` and converts them to webm
if [[ $1 == 'gif2webm' ]]; then
  find content -name '*.gif' | awk '{ printf "ffmpeg -i %s -c vp9 -b:v 0 -crf 40 %s\n", $0, gensub(/.gif/, ".webm", "g", $0) }' | awk '{system($0)}'
elif [[ $1 == 'staticwebm' ]]; then
  webmfiles=$(find content -name '*.webm')
  i=0
  for file in $webmfiles; do
    i=$((i + 1))
    if [[ $i -lt 5 ]]; then
      continue
    fi
    if [[ $(identify "$file" | wc -l) -eq 1 ]]; then
      mv "$file" "${file//.webm/.static.webm}"
    fi
  done
elif [[ $1 == "staticwebm2webp" ]]; then
  staticwebmfiles=$(find content -name '*.static.webm')
  for file in $staticwebmfiles; do
    ffmpeg -i "$file" -c:v libwebp -lossless 1 "${file//.static.webm/.webp}"
  done
fi
