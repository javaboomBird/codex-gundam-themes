#!/usr/bin/env python3
"""从仓库内素材和可读样式重建主题 CSS。"""
import base64
from pathlib import Path
from urllib.parse import quote

root = Path(__file__).resolve().parent.parent
for theme_id, source, prefix in [
    ("gundam-00-raiser", "theme.css", "00"),
    ("gundam-freedom", "freedom.css", "freedom"),
]:
    theme = root / "themes" / theme_id
    scope = f'html[data-heige-codex-skin="{theme_id}"]'
    variables = []
    artwork = {name: name + ".webp" for name in ["hero", "wall", "card-explore", "card-build", "card-review", "card-fix"]}
    if theme_id == "gundam-freedom":
        artwork["hero-fullburst"] = "hero-fullburst-v2.webp"
    for name, filename in artwork.items():
        encoded = base64.b64encode((theme / "assets" / filename).read_bytes()).decode()
        variables.append(f'--{prefix}-{name}:url("data:image/webp;base64,{encoded}");')
    vector_artwork = ["haro", "haro-off"]
    if theme_id == "gundam-freedom":
        vector_artwork.extend(["seed", "seed-lit", "seed-rays"])
    for name in vector_artwork:
        encoded = quote((theme / "assets" / (name + ".svg")).read_text())
        variables.append(f'--{prefix}-{name}:url("data:image/svg+xml,{encoded}");')
    if theme_id == "gundam-00-raiser":
        variables.append(f"--cts-asset-intro:var(--{prefix}-hero);")
    css = scope + "{" + "".join(variables) + "}\n"
    css += (root / "src" / source).read_text().replace("SCOPE", scope)
    (theme / "theme.css").write_text(css)
    print(f"已生成 themes/{theme_id}/theme.css")
