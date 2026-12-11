#!/bin/zsh
set -euo pipefail

ROOT="${0:A:h}"
[[ "$(uname -s)" == Darwin ]] || { print -u2 '当前安装入口仅支持 macOS。'; exit 1; }
command -v git >/dev/null || { print -u2 '请先安装 Git。'; exit 1; }
command -v node >/dev/null || { print -u2 '请先安装 Node.js 22 或更高版本。'; exit 1; }
node -e 'if (Number(process.versions.node.split(".")[0]) < 22) { console.error("需要 Node.js 22 或更高版本"); process.exit(1); }'

ENGINE_REPOSITORY="$(node -p 'require(process.argv[1]).repository' "$ROOT/engine.lock.json")"
ENGINE_COMMIT="$(node -p 'require(process.argv[1]).commit' "$ROOT/engine.lock.json")"
mkdir -p "$ROOT/.build"
BUILD_ROOT="$(mktemp -d "$ROOT/.build/install.XXXXXX")"
ENGINE="$BUILD_ROOT/engine"

print -- '拉取固定版本的 HeiGe 引擎…'
git init -q "$ENGINE"
git -C "$ENGINE" remote add origin "$ENGINE_REPOSITORY"
git -C "$ENGINE" fetch --depth 1 origin "$ENGINE_COMMIT"
git -C "$ENGINE" checkout --detach FETCH_HEAD
git -C "$ENGINE" update-index --refresh
git -C "$ENGINE" apply --check --index "$ROOT/patches/heige-gundam-support.patch"
git -C "$ENGINE" apply --index "$ROOT/patches/heige-gundam-support.patch"

HEIGE_SKIP_APPLY=1 /bin/zsh "$ENGINE/scripts/install.command"

THEME_ROOT="$HOME/Library/Application Support/HeiGeCodexSkinStudio/themes"
STATE_ROOT="$HOME/Library/Application Support/HeiGeCodexSkinStudio"
mkdir -p "$THEME_ROOT"
for THEME in gundam-00-raiser gundam-freedom; do
  if [[ -d "$THEME_ROOT/$THEME" ]]; then
    # 更新同名主题前保留用户可能调整过的文件。
    BACKUP="$STATE_ROOT/theme-backups/$THEME-$(date +%Y%m%dT%H%M%S)"
    mkdir -p "${BACKUP:h}"
    ditto "$THEME_ROOT/$THEME" "$BACKUP"
    print -- "原同名主题已备份：$BACKUP"
  fi
  ditto "$ROOT/themes/$THEME" "$THEME_ROOT/$THEME"
done
print -- '00 与自由主题已安装，正在调用稳定入口应用 00…'
"$HOME/.codex/heige-codex-skin-studio/scripts/apply.command" gundam-00-raiser
print -- '完成。后续可在顶部「主题」菜单切换；常驻由你自行开启。'
