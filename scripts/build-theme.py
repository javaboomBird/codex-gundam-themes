#!/usr/bin/env python3
"""从仓库内素材和可读样式重建主题 CSS。"""
import base64
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parent.parent
theme = root / "themes/gundam-00-raiser"
scope = 'html[data-heige-codex-skin="gundam-00-raiser"]'
variables = []
for name in ["hero", "wall", "card-explore", "card-build", "card-review", "card-fix"]:
    encoded = base64.b64encode((theme / "assets" / (name + ".webp")).read_bytes()).decode()
    variables.append(f'--00-{name}:url("data:image/webp;base64,{encoded}");')
for name in ["haro", "haro-off"]:
    encoded = quote((theme / "assets" / (name + ".svg")).read_text())
    variables.append(f'--00-{name}:url("data:image/svg+xml,{encoded}");')
css = scope + "{" + "".join(variables) + "--cts-asset-intro:var(--00-hero);}\n"
css += (root / "src/theme.css").read_text().replace("SCOPE", scope)
(theme / "theme.css").write_text(css)
print("已生成 themes/gundam-00-raiser/theme.css")
