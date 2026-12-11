# Codex Gundam Themes

![00 Raiser Trans-Am](docs/media/gundam-00-transam.gif)

给 macOS Codex Desktop 的高达主题合集，基于 [HeiGe Codex Skin Studio](https://github.com/HeiGeAi/heige-codex-skin-studio)。包含 **00 高达 · 双炉同步** 与 **自由高达 · 苍翼展开**，每个主题以独立目录维护。

[下载最新版本](https://github.com/javaboomBird/codex-gundam-themes/releases/latest) · [安装步骤](#安装)

## 实际页面展示

### 00 高达 · 浅色首页

![00 高达浅色首页：四卡、输入区与 Trans-Am 体积光](docs/media/gundam-00-home-light.png)

项目维护者提供的实际页面截图，展示浅色首页、两行两列任务卡、输入区，以及机体周围的 Trans-Am 光场。上方 GIF 为独立动效演示，这里展示主题在页面里的整体效果。

## 主题目录

| 主题 | 目录 | 状态 |
| --- | --- | --- |
| 00 高达 · 双炉同步 | [`themes/gundam-00-raiser/`](themes/gundam-00-raiser/) | 已发布 |
| 自由高达 · 苍翼展开 | [`themes/gundam-freedom/`](themes/gundam-freedom/) | 新增 |

每个主题保留自己的素材、来源与使用说明。源码安装入口同时安装两个主题，默认应用 00 高达；可在「我的主题」中切换自由高达。已有的 `v0.1.1` 发布包仅包含 00。

00 主题包含双太阳炉粒子、驾驶舱 Trans-Am 起动特写、红／粉白体积流光、深浅模式，以及两行两列的任务卡。任务卡只填入建议，不自动发送。

自由主题采用经典 **ZGMF-X10A**：蓝白装甲、蓝黑双翼和金色 V 字天线，沿用 00 的四卡、驾驶舱输入区及深浅模式。悬空全武装姿态保留右手前举步枪、左臂实体盾和一伸一屈的腿部，随后五门武器分别充能、向前齐射并消散。按官方资料校准为 **肩背炮红×2、腰炮黄×2、步枪绿×1**，WebGL2 体积光包含白热光芯、对应颜色的光壳、冲击环、流动粒子和余辉。来源与动画时间点见[原作参考记录](docs/FREEDOM-REFERENCE.md)。

### 自由高达预览

![自由高达双翼齐射动效](docs/media/gundam-freedom-motion.gif)

![自由高达浅色首页预览](docs/media/gundam-freedom-home-light.png)

![自由高达深色首页与双翼光束预览](docs/media/gundam-freedom-home-dark.png)

[打开自由主题独立预览](preview/freedom-preview.html)，按「待机 → SEED 爆种 → 双翼展开 → 驾驶舱多目标锁定 → 充能 → 全炮齐射 → 消散」演出，每 19 秒循环。首轮约 0.5 秒开始种子下坠，约 3 秒展开双翼、约 4.3 秒切入锁定仪表、约 8 秒进入齐射；首页与聊天页共用同一时序。点击顶部「播放齐射」可从爆种阶段重播，也可切换深浅色、页面或暂停动效。隐藏窗口或启用系统「减少动态效果」时停绘，待机、爆种和锁定阶段不持续绘制 GPU 光束。预览自包含，使用 HeiGe 同一装饰与渲染函数；任务卡会填入当前预览输入框。页面里的聊天为示例内容。上方 GIF 为独立预览的动效采样，实时演出以交互预览为准。

![SEED 叶片与白化碎裂局部预览](docs/media/gundam-freedom-seed.gif)

![驾驶舱多目标锁定局部预览](docs/media/gundam-freedom-lockon.gif)

## 完整动态预览

首屏 GIF 可直接查看 00 Raiser 的 Trans-Am 动效。需要播放完整过程或定格检查时，可下载 [高级独立预览](preview/energy-preview.html)，用支持 WebGL2 的 Chrome、Edge 等浏览器打开。HTML 文件自包含，使用同一渲染器，可查看粒子、喷发、交叉光场和消散阶段，**不是客户端录像或原片片段**。

- 待机 30% → 活跃 50% → 驾驶舱起动 → Trans-Am 100%，循环约 26.4 秒。
- 爆发阶段使用 GPU 三维体积光，包含密度扰动、白热核心、红粉光雾和粒子尾迹。
- 动效只在 4 秒爆发阶段绘制，约 30 FPS 上限；隐藏窗口或启用“减少动态效果”时停绘。
- 普通窗口及独立聊天窗口均可注入；原生字体、代码主题和外观配色随主题切换，退出时恢复进入前的偏好。

## 安装

当前支持 **macOS、Node.js 22+、Git、WebGL2**。本机验证的客户端为 Codex Desktop `26.1201.41126`；其他版本、Windows 和 Linux 尚未验收。客户端更新可能需要适配。

```bash
git clone https://github.com/javaboomBird/codex-gundam-themes.git
cd codex-gundam-themes
./install.command
```

安装器会拉取 `engine.lock.json` 固定的上游提交，应用本仓库补丁，然后使用上游官方安装入口安装引擎、00 和自由主题。已有同名主题会先备份；其他主题保留。安装最后应用 00，**不会自动替你开启皮肤常驻**。

安装过程中如果上游稳定入口要求正常重启客户端，请先保存工作并按提示操作。不要用 `kill -9` 强杀客户端。

之后在 Codex 顶部「主题 → 我的主题 → 00 高达 · 双炉同步」切换。需要下次启动继续使用时，再手动开启「皮肤常驻」。

选择「主题 → 我的主题 → 自由高达 · 苍翼展开」即可应用自由主题。

不修改 `app.asar`、官方 App 文件或签名。注入通过本机回环地址的 CDP 与设置服务完成，不需要 API Key，也不向外转发聊天或设置。

### 已经有兼容引擎

GPU 动效和原生设置同步需要本仓库的适配补丁；只复制 CSS 到未适配的旧引擎，不能得到完整效果。推荐仍运行上述安装器。

如果引擎已经包含本仓库补丁，只需复制主题：

```bash
mkdir -p "$HOME/Library/Application Support/HeiGeCodexSkinStudio/themes"
ditto themes/gundam-00-raiser "$HOME/Library/Application Support/HeiGeCodexSkinStudio/themes/gundam-00-raiser"
"$HOME/.codex/heige-codex-skin-studio/scripts/apply.command" gundam-00-raiser
```

安装并应用自由主题：

```bash
ditto themes/gundam-freedom "$HOME/Library/Application Support/HeiGeCodexSkinStudio/themes/gundam-freedom"
"$HOME/.codex/heige-codex-skin-studio/scripts/apply.command" gundam-freedom
```

## 恢复与停用

切回其他主题或原生 Codex，进入高达主题前的原生偏好会恢复，成功恢复的备份会保留归档。

```bash
"$HOME/.codex/heige-codex-skin-studio/scripts/restore.command"
```

不再使用时，先在菜单关闭「皮肤常驻」，再恢复原生。仅删除 00 主题可在「我的主题」中操作；不要为卸载主题而删除原生偏好备份。完整引擎的管理方式请参考上游手册。

原生偏好备份存放于本机 HeiGe 数据目录，**不属于本仓库，也不要上传**。

## 源码与构建

- `src/theme.css`：可读的主题样式，`SCOPE` 在构建时替换为主题选择器。
- `src/freedom.css`：自由高达的独立样式与双翼光束动效。
- `src/freedom-motion.mjs`：可信引擎的自由演出生命周期，管理爆种、翼展、多目标锁定、充能、齐射、暂停和清理。
- `src/freedom-renderer.mjs`：自由五炮的 WebGL2 体积光渲染器；与预览和引擎补丁使用相同源码。
- `themes/gundam-00-raiser/assets/`：已生成的 WebP 与自制 Haro SVG；生成提示词见 `GENERATION.json`。
- `themes/gundam-freedom/assets/`：自由高达主立绘、背景和四卡；提示词见同目录主题的 `GENERATION.json`。
- `themes/gundam-freedom/assets/hero-fullburst-v2.webp`：按官方资料校准的悬空全武装姿态，左右翼片独立展开，五个炮口与渲染器逐一对齐。
- `themes/gundam-freedom/assets/seed.svg`、`seed-lit.svg`、`seed-rays.svg`：按参考画面重新绘制的种子平涂、乳黄受光层与细射线场。
- `patches/heige-gundam-support.patch`：完整引擎差异，包括 `createGnEnergyRenderer`、设置服务、窗口分类及相应测试。
- `src/preview.template.html`：独立效果预览模板。
- `src/freedom-preview.template.html`：自由主题整体预览模板，构建为 `preview/freedom-preview.html`。
- `docs/media/gundam-00-transam.gif`：README 首屏自动播放的 00 主题动效演示。
- `engine.lock.json`：补丁基准，上游版本 `5.5.18`、提交 `275384c6c7b3388959760a85decd5f46b37247d8`。

重新生成主题 CSS（不需要原始生成图片、cwebp 或图片服务）：

```bash
python3 scripts/build-theme.py
```

重新生成预览时，传入已应用补丁的引擎目录：

```bash
node scripts/build-preview.mjs /path/to/patched-heige-engine
```

开发引擎时，可在该引擎目录执行 `npm ci`、针对性测试及 `node scripts/sync-derived.mjs`。桌面安装仅复制运行资源，不需要重打包 `.skill`。

## 生成首屏 GIF

```bash
node scripts/build-gif-recorder.mjs
python3 -m http.server 8768 --bind 127.0.0.1
```

用 Chrome 或 Edge 打开 `http://127.0.0.1:8768/.build/gif-recorder.html`，点击「导出4秒预览」，下载自己的渲染录制文件后运行：

```bash
scripts/encode-gif.sh /path/to/gundam-00-readme.webm
```

输出为 `docs/media/gundam-00-transam.gif`。当前首屏图为 800×450、约16帧/秒、约5MB的循环预览；首帧从交叉光场开始。录制只包含本项目生成的画面，不录制桌面、聊天或参考视频。

## 验证范围

本机短时爆发采样约 29.7 次绘制/秒；已检查停绘、正常阶段恢复、双窗口和资源清理。完整范围见 [验证记录](docs/VALIDATION.md)。没有进行长时间温度／功耗或其他 GPU 机型测试，不宣称与参考片逐帧、像素或镜头完全一致。

## 支持项目

如果你喜欢这些高达主题，欢迎自愿打赏，支持后续机体和动效迭代。主题保持免费使用，打赏不附带额外功能或素材授权。

<table>
  <tr><th>支付宝</th><th>微信支付</th></tr>
  <tr>
    <td valign="top"><a href="docs/donations/alipay.png"><img src="docs/donations/alipay.png" width="300" alt="支付宝收款码"></a></td>
    <td valign="top"><a href="docs/donations/wechat-pay.jpg"><img src="docs/donations/wechat-pay.jpg" width="300" alt="微信支付收款码"></a></td>
  </tr>
</table>

点击图片可查看原图、放大二维码。收款码由项目维护者提供，仅在此展示，不包含在主题安装包中。

## 授权与来源

**代码和文档为 MIT；素材、演示 GIF 及其嵌入素材不在 MIT 的覆盖范围内。** 本合集中的主题是 AI 辅助制作的非官方同人内容，以免费、个人、非商业用途提供；这不表示取得高达角色设计或商标授权。详见 [素材说明](ASSET-NOTICE.md) 与 [第三方署名](THIRD_PARTY_NOTICES.md)。

本仓库没有打包 RX-78-2 原版画面、其他角色预设、原片、用户配置、聊天、令牌或原生偏好备份。权利人可在 [Issues](https://github.com/javaboomBird/codex-gundam-themes/issues) 联系维护者。

---

An unofficial Gundam theme collection for macOS Codex, powered by HeiGe Codex Skin Studio. Includes 00 Raiser with GPU volumetric Trans-Am effects and Freedom Gundam with blue wing glow, beam effects and reversible native appearance sync. Code and documentation: MIT. Fan artwork, demo GIFs and embedded assets: personal, non-commercial use; character and trademark rights remain with their respective owners.
