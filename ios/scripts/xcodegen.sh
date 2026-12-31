#!/bin/bash
# project.yml から Xcode用の プロジェクトを 作る。
# brew だと IntelのMacで 道具を 一から 組み立てて 6分以上 かかるので、配布ずみの ものを 使う（中身が 変わって いないか 確かめてから）。
set -euo pipefail
cd "$(dirname "$0")/.."
D="$(mktemp -d)"; trap 'rm -rf "$D"' EXIT
curl -fsSL --retry 5 --retry-all-errors --max-time 120 -o "$D/x.zip" https://github.com/yonaskolb/XcodeGen/releases/download/2.49.1/xcodegen.zip
echo "85a9fc411a8d0c1679093b9cd56f6cc4d6b360758eb8a0819cc730e10730f63b  $D/x.zip" | shasum -a 256 -c -
unzip -q "$D/x.zip" -d "$D"
"$D/xcodegen/bin/xcodegen" generate
