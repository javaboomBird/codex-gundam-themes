// 可信引擎统一管理翼展与炮击，不从主题素材加载脚本。
export function installFreedomEffects(document, createRenderer) {
  const view = document.defaultView;
  const root = document.documentElement;
  if (view.getComputedStyle(root).getPropertyValue("--heige-freedom-effects").trim() !== "1") return () => {};

  const mainSelector = 'main[data-app-shell-main-surface="default"]';
  const stages = [
    { phase: "standby", duration: 500 },
    { phase: "seed", duration: 2500 },
    { phase: "deploy", duration: 1300 },
    { phase: "lockon", duration: 2500 },
    { phase: "charge", duration: 1200 },
    { phase: "fullburst", duration: 3600 },
    { phase: "cooldown", duration: 1200 },
    { phase: "standby", duration: 6200 },
  ];
  const reducedMotion = view.matchMedia("(prefers-reduced-motion: reduce)");
  const scenes = new Map();
  let stageIndex = 0;
  let remaining = stages[0].duration;
  let timer = null;
  let started = 0;
  let scheduled = 0;
  let disposed = false;
  const isPaused = () => document.hidden || reducedMotion.matches || root.getAttribute("data-freedom-motion") === "paused" || scenes.size === 0;
  const elapsed = () => stages[stageIndex].duration - remaining + (timer === null ? 0 : view.performance.now() - started);
  const paintPhase = (entry) => {
    const time = elapsed();
    entry.scene.dataset.phase = stages[stageIndex].phase;
    entry.scene.style.setProperty("--freedom-phase-offset", -time / 1000 + "s");
    entry.renderer?.setPhase(stages[stageIndex].phase, time);
  };
  const scheduleStage = () => {
    if (disposed || isPaused() || timer !== null) return;
    started = view.performance.now();
    timer = view.setTimeout(() => {
      timer = null;
      stageIndex = (stageIndex + 1) % stages.length;
      remaining = stages[stageIndex].duration;
      for (const entry of scenes.values()) paintPhase(entry);
      scheduleStage();
    }, remaining);
  };
  const synchronizePause = () => {
    const paused = isPaused();
    if (paused && timer !== null) {
      remaining = Math.max(0, remaining - (view.performance.now() - started));
      view.clearTimeout(timer);
      timer = null;
    }
    for (const entry of scenes.values()) {
      entry.scene.toggleAttribute("data-heige-freedom-paused", paused);
      entry.renderer?.setPaused(paused || entry.failed);
    }
    if (!paused) scheduleStage();
  };
  const updateLayout = (entry) => {
    const mainBounds = entry.main.getBoundingClientRect();
    const artBounds = entry.art.getBoundingClientRect();
    entry.renderer?.resize(mainBounds.width, mainBounds.height, artBounds.left - mainBounds.left, artBounds.top - mainBounds.top, artBounds.width, artBounds.height);
  };
  const sizeObserver = new view.ResizeObserver(() => {
    for (const entry of scenes.values()) updateLayout(entry);
  });
  const removeScene = (main, entry) => {
    sizeObserver.unobserve(main);
    sizeObserver.unobserve(entry.art);
    entry.renderer?.dispose();
    entry.scene.remove();
    scenes.delete(main);
  };
  const mountScene = (main) => {
    const scene = document.createElement("div");
    scene.className = "heige-freedom-scene";
    scene.setAttribute("aria-hidden", "true");
    const seed = document.createElement("div");
    seed.className = "heige-seed-cutin";
    seed.setAttribute("aria-hidden", "true");
    const focus = document.createElement("div");
    focus.className = "heige-seed-focus";
    seed.appendChild(focus);
    const drop = document.createElement("div");
    drop.className = "heige-seed-drop";
    for (const part of ["shell-left", "shell-right", "core"]) {
      const layer = document.createElement("div");
      layer.className = "heige-seed-" + part;
      drop.appendChild(layer);
    }
    seed.appendChild(drop);
    const fragments = document.createElement("div");
    fragments.className = "heige-seed-fragments";
    for (const [x, y, rotation, scale] of [[-94, -67, -132, .65], [-56, -96, 35, .5], [4, -104, 86, .7], [64, -88, 142, .55], [102, -35, 210, .75], [97, 40, -56, .6], [55, 92, 110, .68], [-8, 104, -173, .5], [-67, 82, 64, .75], [-104, 16, 155, .6]]) {
      const fragment = document.createElement("i");
      fragment.style.setProperty("--seed-dx", x + "px");
      fragment.style.setProperty("--seed-dy", y + "px");
      fragment.style.setProperty("--seed-rotate", rotation + "deg");
      fragment.style.setProperty("--seed-scale", String(scale));
      fragments.appendChild(fragment);
    }
    seed.appendChild(fragments);
    const flash = document.createElement("div");
    flash.className = "heige-seed-flash";
    seed.appendChild(flash);
    scene.appendChild(seed);
    const cockpit = document.createElement("div");
    cockpit.className = "heige-freedom-cockpit";
    cockpit.setAttribute("aria-hidden", "true");
    // 实体装甲围住分段圆屏，目标与锁定层固定挂载，由统一阶段驱动显隐。
    const rings = '<path d="M-90-181  -78-170M-90-181A202 202 0 0 0-90 181L-78 170M90-181 78-170M90-181A202 202 0 0 1 90 181L78 170M-65-131-53-123M-65-131A146 146 0 0 0-65 131L-53 123M65-131 53-123M65-131A146 146 0 0 1 65 131L53 123M-41-82-28-77M-41-82A92 92 0 0 0-41 82L-28 77M41-82 28-77M41-82A92 92 0 0 1 41 82L28 77"/><path d="M-5-218H5L3-118H-3ZM-3 104H3L7 215H-7Z"/>';
    const points = [[229, 234, -1], [273, 197, -1], [355, 214, 0], [410, 208, -1], [386, 286, 1], [470, 303, 2], [302, 269, -1], [269, 318, -1], [342, 320, -1], [157, 379, -1], [217, 407, -1], [289, 435, -1], [361, 466, -1], [421, 414, -1]];
    cockpit.innerHTML = `<svg class="heige-lock-display" viewBox="0 0 640 560" xmlns="http://www.w3.org/2000/svg">
      <g class="heige-lock-housing" stroke-linejoin="round">
        <path d="M0 234H137L115 294H0ZM503 234H640V294H525Z" fill="#414858" stroke="#666e80" stroke-width="5"/>
        <path d="M0 299H109L87 560H0ZM531 299H640V560H553Z" fill="#252a34" stroke="#4b5262" stroke-width="5"/>
        <path d="M14 322H65L73 339V560H14ZM575 322H626V560H567V339Z" fill="#3c4352" stroke="#515b6d" stroke-width="3"/>
        <path d="M27 365V518M40 365V518M600 365V518M613 365V518M10 433H70M570 433H630" fill="none" stroke="#778293" stroke-width="2" opacity=".6"/>
        <path d="M68 560V267L119 149L175 80H465L521 149L572 267V560Z" fill="#343845" stroke="#6b7385" stroke-width="6"/>
        <path d="M80 560V275L129 160L182 94H458L511 160L560 275V560" fill="none" stroke="#1a1e27" stroke-width="12"/>
        <ellipse cx="320" cy="350" rx="226" ry="242" fill="#303641" stroke="#11161e" stroke-width="12"/>
        <ellipse cx="320" cy="350" rx="215" ry="232" fill="#363c48" stroke="#535c6c" stroke-width="3"/>
        <path d="M119 149L175 80L198 142L149 169L90 277ZM521 149 465 80 442 142 491 169 550 277Z" fill="#464c5d" stroke="#626b7e" stroke-width="4"/>
        <path d="M189 81V15Q189 8 196 8H214Q221 8 221 15V81ZM419 81V15Q419 8 426 8H444Q451 8 451 15V81Z" fill="#292e3a" stroke="#646d7f" stroke-width="4"/>
        <path d="M198 20H212V55H198ZM428 20H442V55H428Z" fill="#b3c0c5"/>
        <circle cx="205" cy="67" r="5" fill="#f4d465"/><circle cx="435" cy="67" r="5" fill="#f4d465"/>
        <path d="M175 80H465L442 145H198Z" fill="#4b5060" stroke="#6b7385" stroke-width="4"/>
        <path d="M234 94H406L381 130H259Z" fill="#3c4251" stroke="#626c7e" stroke-width="3"/>
        <path class="heige-lock-led" d="M310 103H330L340 125H300Z" fill="#e33645"/>
        <rect class="heige-lock-led" x="195" y="80" width="21" height="27" rx="4" fill="#ac2432" stroke="#5f2632" stroke-width="3"/>
        <rect class="heige-lock-led" x="424" y="80" width="21" height="27" rx="4" fill="#ac2432" stroke="#5f2632" stroke-width="3"/>
        <rect x="8" y="246" width="89" height="27" rx="3" fill="#222a34"/><rect x="543" y="246" width="89" height="27" rx="3" fill="#222a34"/>
        <path d="M28 259H84M556 259H612" fill="none" stroke="#58dce4" stroke-width="7" stroke-linecap="round"/>
        <path class="heige-lock-led" d="M8 259H17M623 259H632" fill="none" stroke="#cf3844" stroke-width="7"/>
        <path d="M0 330H26M614 330H640" fill="none" stroke="#c8d96b" stroke-width="6"/>
      </g>
      <g class="heige-lock-rings-green" transform="translate(320 350) scale(1 1.08)" color="#8bc68b" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round">${rings}</g>
      <g class="heige-lock-rings-yellow" transform="translate(320 350) scale(1 1.08)" color="#e6dc86" fill="none" stroke="currentColor" stroke-width="4" stroke-linejoin="round">${rings}</g>
      <g class="heige-lock-sweep" fill="none" stroke="#5bc253" stroke-width="3"><path d="M320 350 122 377M320 350 433 145M320 350 430 556"/><circle cx="320" cy="350" r="20"/></g>
      ${points.map(([x, y, order]) => order < 0
        ? `<circle class="heige-lock-point" cx="${x}" cy="${y}" r="3.6" fill="#edfcff" stroke="#c7eef3" stroke-width="1.5"/>`
        : `<g class="heige-lock-target" transform="translate(${x} ${y})" style="--target-order:${order}"><circle class="heige-lock-point" r="3.6" fill="#edfcff" stroke="#c7eef3" stroke-width="1.5"/><path class="heige-lock-bracket" d="M-12-14Q-20-14-20-5V5Q-20 14-12 14M12-14Q20-14 20-5V5Q20 14 12 14M-26-16Q-31 0-26 16M26-16Q31 0 26 16" fill="none" stroke="#e5444e" stroke-width="3" stroke-linecap="round"/></g>`).join("")}
      <ellipse class="heige-lock-scan-loop" cx="292" cy="285" rx="92" ry="177" transform="rotate(-34 292 285)" fill="none" stroke="#77ce59" stroke-width="3"/>
      <ellipse class="heige-lock-scan-loop" cx="359" cy="375" rx="112" ry="196" transform="rotate(45 359 375)" fill="none" stroke="#77ce59" stroke-width="3"/>
      <circle class="heige-lock-confirm" cx="320" cy="350" r="108" fill="none" stroke="#ffb269" stroke-width="24"/>
    </svg>`;
    scene.appendChild(cockpit);
    const art = document.createElement("div");
    art.className = "heige-freedom-art";
    for (const part of ["wing-left", "wing-right", "body"]) {
      const layer = document.createElement("div");
      layer.className = "heige-freedom-" + part;
      art.appendChild(layer);
    }
    scene.appendChild(art);
    const canvas = document.createElement("canvas");
    canvas.className = "heige-freedom-canvas";
    scene.appendChild(canvas);
    main.prepend(scene);
    const entry = { main, scene, art, renderer: null, failed: false };
    const reportError = (message) => {
      if (entry.failed) return;
      entry.failed = true;
      scene.dataset.renderer = "error";
      const error = document.createElement("span");
      error.className = "heige-freedom-error";
      error.textContent = "自由高达动效加载失败：" + message;
      scene.appendChild(error);
      view.console.error(error.textContent);
      entry.renderer?.setPaused(true);
    };
    try {
      entry.renderer = createRenderer(document, canvas, reportError);
      scene.heigeFreedomRenderer = entry.renderer;
      entry.renderer.setPaused(true);
      entry.renderer.setDark(root.getAttribute("data-theme") === "dark");
    } catch (error) {
      reportError(error.message);
    }
    scenes.set(main, entry);
    sizeObserver.observe(main);
    sizeObserver.observe(art);
    updateLayout(entry);
    paintPhase(entry);
  };
  const annotate = () => {
    if (disposed) return;
    for (const [main, entry] of scenes) {
      if (!main.isConnected || main.closest('[data-app-shell-active-page="false"]')) removeScene(main, entry);
    }
    for (const main of document.querySelectorAll(mainSelector)) {
      if (main.closest('[data-app-shell-active-page="false"]')) continue;
      if (!scenes.has(main)) mountScene(main);
      else updateLayout(scenes.get(main));
    }
    synchronizePause();
  };
  const scheduleAnnotate = () => {
    if (disposed || scheduled) return;
    scheduled = view.requestAnimationFrame(() => {
      scheduled = 0;
      annotate();
    });
  };
  const observer = new view.MutationObserver((records) => {
    const controls = 'main,[data-app-shell-main-surface],[data-codex-composer-root]';
    if (records.some((record) => {
      if (record.type === "attributes") return true;
      const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
      if (target?.closest('.heige-freedom-scene,[data-turn-response],[data-response-annotation-conversation],[data-composer-markdown],[data-heige-theme-stage],#heige-codex-skin-menu,#heige-theme-intro')) return false;
      return [...record.addedNodes, ...record.removedNodes].some((node) => node.nodeType === 1 && (node.matches(controls) || node.querySelector(controls)));
    })) scheduleAnnotate();
  });
  const rootObserver = new view.MutationObserver((records) => {
    if (records.some((record) => record.attributeName === "data-theme")) {
      for (const entry of scenes.values()) entry.renderer?.setDark(root.getAttribute("data-theme") === "dark");
    }
    synchronizePause();
  });
  const onVisibility = () => { synchronizePause(); scheduleAnnotate(); };
  const replay = () => {
    if (reducedMotion.matches) return;
    if (timer !== null) view.clearTimeout(timer);
    timer = null;
    stageIndex = 1;
    remaining = stages[stageIndex].duration;
    for (const entry of scenes.values()) {
      entry.scene.dataset.phase = "standby";
      // 重播只在用户触发时刷新一次样式，恢复爆种与翼展的演出起点。
      entry.art.getBoundingClientRect();
      paintPhase(entry);
    }
    synchronizePause();
  };

  annotate();
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-app-shell-active-page", "data-heige-theme-home", "data-composer-placement"] });
  rootObserver.observe(root, { attributes: true, attributeFilter: ["data-theme", "data-freedom-motion"] });
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener("heige-freedom-replay", replay);
  reducedMotion.addEventListener("change", synchronizePause);
  view.addEventListener("resize", scheduleAnnotate);

  const dispose = () => {
    disposed = true;
    observer.disconnect();
    rootObserver.disconnect();
    sizeObserver.disconnect();
    if (timer !== null) view.clearTimeout(timer);
    if (scheduled) view.cancelAnimationFrame(scheduled);
    timer = null;
    scheduled = 0;
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("heige-freedom-replay", replay);
    reducedMotion.removeEventListener("change", synchronizePause);
    view.removeEventListener("resize", scheduleAnnotate);
    for (const [main, entry] of scenes) removeScene(main, entry);
  };
  dispose.replay = replay;
  dispose.status = () => ({ phase: stages[stageIndex].phase, elapsed: elapsed(), paused: isPaused(), scenes: scenes.size, renderers: [...scenes.values()].map((entry) => entry.renderer?.status() ?? { failed: entry.failed }) });
  return dispose;
}
