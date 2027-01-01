#!/usr/bin/env bash
set -euo pipefail
absent(){
  local code=0
  rg -n "$@" || code=$?
  if [ "$code" != 1 ]; then exit 1; fi
}
absent 'pixelateArtworkTo64|pixelSpriteCache|pixelated|lucide-react|linear-gradient|radial-gradient|bg-gradient|backdrop-blur|shadow-(sm|md|lg|xl|2xl)|rounded-(lg|xl|2xl|3xl|full)|\p{Emoji_Presentation}' src index.html
absent -i 'supabase|VITE_SUPABASE|localStorage|sessionStorage|indexedDB' src vite.config.ts .github package.json package-lock.json
absent '분석 완료|데모 결과|포켓팅 참여|DEMO ■|isDemoVector|buildDemoRaw' src
absent 'BUCKET:' src -g '!*Debug*'
test ! -e supabase && test ! -e .env.example
echo 'PASS static audit'
