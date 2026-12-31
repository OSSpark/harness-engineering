/* Beyond the Model — Presentation Controller (Zero external deps, works on file://) */
(function () {
  const stage = document.getElementById("stage");
  const slides = Array.from(document.querySelectorAll(".slide"));
  const total = slides.length;
  const progressBar = document.getElementById("progress-bar");
  const hudCount = document.getElementById("hud-count");

  let current = 0; // 0-indexed
  let stepIndex = 0;

  /* 1. Responsive 1920x1080 scaling */
  function fitStage() {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const scale = Math.min(vw / 1920, vh / 1080);
    stage.style.transform = `scale(${scale})`;
  }
  window.addEventListener("resize", fitStage);
  fitStage();

  /* 2. Inject SVG visuals & brick icons */
  document.querySelectorAll("[data-brick-icon]").forEach((el) => {
    el.innerHTML = window.DECK_VISUALS.brickIcon(el.getAttribute("data-brick-icon"));
  });
  document.querySelectorAll("[data-visual]").forEach((el) => {
    const name = el.getAttribute("data-visual");
    const arg = el.getAttribute("data-visual-arg");
    if (typeof window.DECK_VISUALS[name] === "function") {
      el.innerHTML = window.DECK_VISUALS[name](arg);
    }
  });

  /* 3. Progressive step reveal helper */
  function maxStepOf(slide) {
    let max = 0;
    slide.querySelectorAll("[data-step]").forEach((el) => {
      const s = Number(el.getAttribute("data-step")) || 0;
      if (s > max) max = s;
    });
    return max;
  }

  function applySteps(slide, upto) {
    slide.querySelectorAll("[data-step]").forEach((el) => {
      const s = Number(el.getAttribute("data-step")) || 0;
      el.classList.toggle("revealed", s <= upto);
    });
  }

  /* 4. Media pause on slide leave */
  function pauseAllMedia() {
    const v = document.getElementById("extend-video");
    if (v && !v.paused) v.pause();
    const playBtn = document.getElementById("ext-play");
    if (playBtn) playBtn.textContent = "播放短片";
    if (window.__replayPause) window.__replayPause();
  }

  /* 5. Go to slide */
  function goTo(idx, revealAll = false) {
    const nextIdx = Math.max(0, Math.min(total - 1, idx));
    if (nextIdx !== current) pauseAllMedia();
    slides.forEach((s, i) => s.classList.toggle("active", i === nextIdx));
    current = nextIdx;
    const s = slides[current];
    const maxS = maxStepOf(s);
    stepIndex = revealAll ? maxS : (maxS > 0 ? 1 : 0);
    applySteps(s, stepIndex);
    updateUI();
    // Persist location hash without polluting history endlessly
    if (history.replaceState) {
      history.replaceState(null, "", `#${current + 1}`);
    }
  }

  function next() {
    const s = slides[current];
    const maxS = maxStepOf(s);
    if (stepIndex < maxS) {
      stepIndex++;
      applySteps(s, stepIndex);
      return;
    }
    if (current < total - 1) goTo(current + 1, false);
  }

  function prev() {
    const s = slides[current];
    if (stepIndex > 1) {
      stepIndex--;
      applySteps(s, stepIndex);
      return;
    }
    if (current > 0) goTo(current - 1, true);
  }

  function resetCurrent() {
    const s = slides[current];
    const maxS = maxStepOf(s);
    stepIndex = maxS > 0 ? 1 : 0;
    applySteps(s, stepIndex);
    if (current === 8 && window.__extendReset) window.__extendReset();
    if (current === 20 && window.__replayReset) window.__replayReset();
    if (current === 11 && window.__studioHotspot) window.__studioHotspot(0);
    if (current === 13 && window.__flowerStep) window.__flowerStep(0);
  }

  function updateUI() {
    const pct = ((current + 1) / total) * 100;
    progressBar.style.width = `${pct}%`;
    hudCount.textContent = `${String(current + 1).padStart(2, "0")} / ${total}`;
    renderNotes();
    updateOverviewActive();
  }

  /* 6. Overlays: Overview / Notes / Appendix */
  const ovOverlay = document.getElementById("overview-overlay");
  const ovGrid = document.getElementById("overview-grid");
  const notesDrawer = document.getElementById("notes-drawer");
  const appxOverlay = document.getElementById("appendix-overlay");
  const appxTabs = document.getElementById("appendix-tabs");
  const appxContent = document.getElementById("appendix-content");

  function buildOverview() {
    ovGrid.innerHTML = "";
    slides.forEach((s, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "ov-card";
      const eye = s.querySelector(".eyebrow")?.textContent?.trim() || "";
      const title = s.querySelector("h1.slide-title")?.textContent?.trim() || `Slide ${i + 1}`;
      card.innerHTML = `<div class="ov-meta"><span>${String(i + 1).padStart(2, "0")}</span><span>${eye}</span></div><div class="ov-title">${title}</div>`;
      card.onclick = () => {
        goTo(i, true);
        ovOverlay.hidden = true;
      };
      ovGrid.appendChild(card);
    });
  }
  function updateOverviewActive() {
    Array.from(ovGrid.children).forEach((c, i) => c.classList.toggle("current", i === current));
  }

  function renderNotes() {
    const note = (window.DECK_DATA?.notes || [])[current];
    if (!note) return;
    document.getElementById("nd-title").textContent = `第 ${note.slide} 页 · 讲者备注`;
    document.getElementById("nd-duration").textContent = `建议时长：${note.duration}`;
    document.getElementById("nd-core").textContent = note.coreMessage;
    document.getElementById("nd-script").textContent = note.script;
    document.getElementById("nd-cues").textContent = note.clickCues;
    document.getElementById("nd-transition").textContent = note.transition;
  }

  function buildAppendix() {
    const list = window.DECK_DATA?.appendix || [];
    appxTabs.innerHTML = "";
    list.forEach((item, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn" + (i === 0 ? " active" : "");
      b.textContent = item.title;
      b.onclick = () => showAppendixTab(i);
      appxTabs.appendChild(b);
    });
    if (list.length) showAppendixTab(0);
  }
  function showAppendixTab(i) {
    const list = window.DECK_DATA?.appendix || [];
    const item = list[i];
    if (!item) return;
    Array.from(appxTabs.children).forEach((b, j) => b.classList.toggle("active", j === i));
    appxContent.innerHTML = `<h3 style="margin:0 0 6px;font-size:26px;color:#F1F5F9;">${item.title}</h3><p style="margin:0 0 18px;font-size:15px;color:#94A3B8;">${item.subtitle}</p>${item.html}`;
  }

  function toggleOverlay(el) { el.hidden = !el.hidden; }
  function closeAllOverlays() {
    ovOverlay.hidden = true;
    notesDrawer.hidden = true;
    appxOverlay.hidden = true;
    if (document.activeElement && typeof document.activeElement.blur === "function") {
      document.activeElement.blur();
    }
  }

  /* 7. Fullscreen toggle */
  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  /* 8. Wire HUD & overlay buttons */
  document.getElementById("hud-prev").onclick = prev;
  document.getElementById("hud-next").onclick = next;
  document.getElementById("hud-ov").onclick = () => toggleOverlay(ovOverlay);
  document.getElementById("hud-notes").onclick = () => toggleOverlay(notesDrawer);
  document.getElementById("hud-appx").onclick = () => toggleOverlay(appxOverlay);
  document.getElementById("hud-fs").onclick = toggleFullscreen;
  document.getElementById("ov-close").onclick = () => (ovOverlay.hidden = true);
  document.getElementById("nd-close").onclick = () => (notesDrawer.hidden = true);
  document.getElementById("appx-close").onclick = () => (appxOverlay.hidden = true);

  document.querySelectorAll("[data-open-appendix]").forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      appxOverlay.hidden = false;
      const idx = Number(b.getAttribute("data-open-appendix"));
      if (!Number.isNaN(idx)) showAppendixTab(idx);
    };
  });
  document.querySelectorAll("[data-open-notes]").forEach((b) => {
    b.onclick = (e) => { e.stopPropagation(); notesDrawer.hidden = false; };
  });
  document.querySelectorAll("[data-goto]").forEach((b) => {
    b.onclick = (e) => {
      e.stopPropagation();
      goTo(Number(b.getAttribute("data-goto")) - 1, false);
    };
  });

  /* 9. Interactive keyboard (isolated from interactive widgets) */
  document.addEventListener("keydown", (e) => {
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "Escape") {
      if (!ovOverlay.hidden || !notesDrawer.hidden || !appxOverlay.hidden) {
        e.preventDefault();
        closeAllOverlays();
      }
      return;
    }
    if (e.key === "o" || e.key === "O") {
      e.preventDefault();
      toggleOverlay(ovOverlay);
      return;
    }
    if (e.key === "n" || e.key === "N") {
      e.preventDefault();
      toggleOverlay(notesDrawer);
      return;
    }
    if (e.key === "a" || e.key === "A") {
      e.preventDefault();
      toggleOverlay(appxOverlay);
      return;
    }
    if (e.key === "f" || e.key === "F") {
      e.preventDefault();
      toggleFullscreen();
      return;
    }
    if (e.target?.closest?.(".no-deck-keys")) return;
    if (!appxOverlay.hidden || !ovOverlay.hidden) return;
    if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
      e.preventDefault();
      prev();
    } else if (e.key === "Home") {
      e.preventDefault();
      goTo(0, false);
    } else if (e.key === "End") {
      e.preventDefault();
      goTo(total - 1, true);
    } else if (e.key === "r" || e.key === "R") {
      resetCurrent();
    }
  });

  /* 10. Slide 9: Extend growth video + 8-frame stepper */
  (function initExtendPlayer() {
    const batches = window.DECK_DATA?.replay?.extendBatches || [];
    const video = document.getElementById("extend-video");
    const frameImg = document.getElementById("extend-frame");
    const playBtn = document.getElementById("ext-play");
    const modeBtn = document.getElementById("ext-mode");
    const resetBtn = document.getElementById("ext-reset");
    const bar = document.getElementById("ext-batches");
    const cap = document.getElementById("ext-caption");
    const meta = document.getElementById("ext-meta");
    if (!video || !batches.length) return;

    let frameMode = false;
    let activeIdx = 0;

    function showMode(useFrames) {
      frameMode = useFrames;
      if (frameMode) {
        video.pause();
        playBtn.textContent = "播放短片";
        video.style.display = "none";
        frameImg.style.display = "block";
        modeBtn.textContent = "切回连续短片";
        showBatch(activeIdx);
      } else {
        video.style.display = "block";
        frameImg.style.display = "none";
        modeBtn.textContent = "切换关键帧步进";
        cap.textContent = "Extend 连续生长短片（基于真实导出快照录制，无声）";
        meta.textContent = "1,122 件 · 7 批成功 · 1 批碰撞拒收";
      }
    }

    function showBatch(i) {
      activeIdx = Math.max(0, Math.min(batches.length - 1, i));
      const b = batches[activeIdx];
      frameImg.src = b.img;
      cap.textContent = `#${b.seq} · ${b.label}（${b.delta ? "+" + b.delta : "±0"} → 累计 ${b.total} 件）`;
      cap.className = "media-cap" + (b.status === "warn" ? " warn" : "");
      meta.textContent = b.desc;
      Array.from(bar.children).forEach((el, j) => {
        el.classList.toggle("active", j === activeIdx);
        el.setAttribute("aria-pressed", String(j === activeIdx));
      });
    }

    batches.forEach((b, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn" + (b.status === "warn" ? " amber" : "");
      btn.style.fontSize = "17px";
      btn.style.padding = "8px 13px";
      btn.textContent = `${b.total}${b.status === "warn" ? " ⚠" : ""}`;
      btn.title = b.label;
      btn.onclick = (e) => {
        e.stopPropagation();
        if (!frameMode) showMode(true);
        showBatch(i);
      };
      bar.appendChild(btn);
    });

    playBtn.onclick = (e) => {
      e.stopPropagation();
      if (frameMode) showMode(false);
      if (video.paused) {
        if (video.ended) video.currentTime = 0;
        video.play().catch(() => showMode(true));
        playBtn.textContent = "暂停短片";
      } else {
        video.pause();
        playBtn.textContent = "播放短片";
      }
    };
    video.onended = () => { playBtn.textContent = "重播短片"; };
    video.onerror = () => showMode(true);
    modeBtn.onclick = (e) => { e.stopPropagation(); showMode(!frameMode); };
    resetBtn.onclick = (e) => {
      e.stopPropagation();
      video.pause();
      video.currentTime = 0;
      playBtn.textContent = "播放短片";
      showBatch(0);
    };
    window.__extendReset = () => { resetBtn.click(); };
    showBatch(0);
    showMode(false);
  })();

  /* 11. Slide 12: Studio hotspot focus */
  (function initStudioHotspots() {
    const btns = Array.from(document.querySelectorAll("[data-hotspot-btn]"));
    const rings = Array.from(document.querySelectorAll("[data-hotspot-ring]"));
    const note = document.getElementById("studio-hotspot-note");
    const texts = [
      "全景视图：左侧 1,122 件三维别墅、右上真实 AI 对话与调用记录、底部操作日志。",
      "① 三维工作区：直接鼠标点选积木，选中件 ID 会随下一条消息发给 Codex。",
      "② 右侧工具记录：brick_render (#2) 与 brick_validate (#3) 为真实只读对话结果，可展开参数。",
      "③ 底部操作日志：左侧 #序号 与右侧工具记录一一对应（查询和失败请求也会计数）。"
    ];
    function setSpot(i) {
      btns.forEach((b, j) => b.classList.toggle("active", j === i));
      rings.forEach((r) => r.classList.toggle("on", Number(r.getAttribute("data-hotspot-ring")) === i));
      if (note) note.textContent = texts[i] || texts[0];
    }
    btns.forEach((b, i) => {
      b.onclick = (e) => { e.stopPropagation(); setSpot(i); };
    });
    window.__studioHotspot = setSpot;
    setSpot(0);
  })();

  /* 12. Slide 14: Flower 3-step deterministic recolor demo */
  (function initFlower() {
    const img = document.getElementById("flower-img");
    const cap = document.getElementById("flower-cap");
    const btns = Array.from(document.querySelectorAll("[data-flower-btn]"));
    const codeEl = document.getElementById("flower-code");
    const states = [
      {
        src: "assets/embed-flower-sel.png",
        cap: "① 选中红花（亮粉色透视高亮 · id=flower_1972）",
        cls: "media-cap",
        code: `<span class="c">// 发送时宿主按 ID 重查当前场景并附入消息</span>\n{\n  <span class="k">"id"</span>: <span class="s">"flower_1972"</span>, <span class="k">"type"</span>: <span class="s">"1x1"</span>,\n  <span class="k">"color"</span>: <span class="s">"red"</span>, <span class="k">"x"</span>: <span class="n">2</span>, <span class="k">"y"</span>: <span class="n">2</span>, <span class="k">"z"</span>: <span class="n">30</span>\n}`
      },
      {
        src: "assets/embed-flower-sel.png",
        cap: "② 同一批次原子提交：先 remove 再原位 place",
        cls: "media-cap warn",
        code: `<span class="c">// brick_batch（单批原子回滚，不会出现中间缺块）</span>\n{\n  <span class="k">"lines"</span>: [\n    <span class="s">"remove flower_1972"</span>,\n    <span class="s">"place flower_1972 1x1 purple 2 2 30 0"</span>\n  ]\n}`
      },
      {
        src: "assets/embed-flower-purp.png",
        cap: "③ 换色完成（确定性工具实测 · 仍为 1,122 件，delta=0）",
        cls: "media-cap ok",
        code: `<span class="c">// 逐件比对结果（独立验证，Studio 当前不自动执行）</span>\n<span class="k">count</span>: <span class="n">1122</span>   <span class="k">delta</span>: <span class="n">0</span>   <span class="k">errors</span>: <span class="n">0</span>\n<span class="k">changed</span>: [<span class="s">"flower_1972"</span>]  <span class="c">// 其余 1,121 件完全一致</span>`
      }
    ];
    function setStep(i) {
      const st = states[i] || states[0];
      if (img) img.src = st.src;
      if (cap) { cap.textContent = st.cap; cap.className = st.cls; }
      if (codeEl) codeEl.innerHTML = st.code;
      btns.forEach((b, j) => b.classList.toggle("active", j === i));
    }
    btns.forEach((b, i) => {
      b.onclick = (e) => { e.stopPropagation(); setStep(i); };
    });
    window.__flowerStep = setStep;
    setStep(0);
  })();

  /* 13. Slide 21: Stage 3 Interactive Replay + Counterfactual Branches */
  (function initReplay() {
    const data = window.DECK_DATA?.replay;
    if (!data || !data.runs?.length) return;
    const runs = data.runs;
    const frames = {
      missing: "assets/p2-missing.png",
      fixed: "assets/p2-fixed.png",
      shifted: "assets/p2-shifted.png",
    };
    const sceneLabel = {
      missing: "缺柱起点（几何失败）",
      fixed: "齐平安装 · Z=12（几何通过，偏离图纸）",
      shifted: "内退一格 · Z=11（符合图纸 v2）",
    };
    const trackLabel = {
      model: "模型自检",
      harness: "系统验收",
      turn: "回合结束",
    };

    const tabBtns = Array.from(document.querySelectorAll("[data-replay-tab]"));
    const noteEl = document.getElementById("rp-note");
    const imgEl = document.getElementById("rp-img");
    const sceneEl = document.getElementById("rp-scene");
    const headEl = document.getElementById("rp-head");
    const detailEl = document.getElementById("rp-detail");
    const listEl = document.getElementById("rp-list");
    const durEl = document.getElementById("rp-dur");
    const posEl = document.getElementById("rp-pos");
    const seekEl = document.getElementById("rp-seek");
    const playBtn = document.getElementById("rp-play");
    const prevBtn = document.getElementById("rp-prev");
    const nextBtn = document.getElementById("rp-next");
    const cfBtn = document.getElementById("rp-cf-btn");
    const cfBox = document.getElementById("rp-cf-box");
    const cfOff = document.getElementById("rp-cf-off");
    const cfOn = document.getElementById("rp-cf-on");
    const cfBack = document.getElementById("rp-cf-back");
    const cfOut = document.getElementById("rp-cf-out");

    let runIdx = 0;
    let idx = 0;
    let timer = null;

    function pause() {
      if (timer) clearInterval(timer);
      timer = null;
      playBtn.textContent = "自动播放";
    }
    window.__replayPause = pause;

    function setCFBranch(on) {
      cfOff.setAttribute("aria-pressed", String(!on));
      cfOff.classList.toggle("active", !on);
      cfOn.setAttribute("aria-pressed", String(on));
      cfOn.classList.toggle("active", on);
      cfOut.textContent = on
        ? "【开启强制验收 · 推演】系统停止检查失败 → 拦截结束 → agent.steer 把同一份差异送回当前回合。注：后续模型能否修好并不保证。"
        : "【关闭强制验收 · 推演】系统停止检查失败 → 记录 accepted=false → 允许回合直接结束，业务交付未通过。";
    }

    function show(i) {
      const r = runs[runIdx];
      idx = Math.max(0, Math.min(r.events.length - 1, i));
      const e = r.events[idx];
      imgEl.src = frames[e.state];
      sceneEl.textContent = sceneLabel[e.state];
      sceneEl.className = "media-cap " + (e.state === "shifted" ? "ok" : "warn");
      headEl.textContent = `+${e.time}s · ${e.title}`;
      headEl.style.color = e.tone === "ok" ? "#6EE7B7" : e.tone === "warn" ? "#FCD34D" : "#67E8F9";
      detailEl.textContent = e.detail;
      seekEl.value = String(idx);
      posEl.textContent = `${idx + 1} / ${r.events.length}`;
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx === r.events.length - 1;
      if (idx === r.events.length - 1) pause();

      Array.from(listEl.children).forEach((btn, j) => {
        btn.classList.toggle("here", j === idx);
        btn.classList.toggle("future", j > idx);
        btn.classList.toggle("warn", j <= idx && r.events[j].tone === "warn");
        btn.classList.toggle("ok", j <= idx && r.events[j].tone === "ok");
      });
      const node = listEl.children[idx];
      if (node) {
        node.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
    }

    function selectRun(n) {
      pause();
      cfBox.hidden = true;
      runIdx = n;
      const r = runs[n];
      tabBtns.forEach((b, j) => b.classList.toggle("active", j === n));
      noteEl.textContent = r.note;
      durEl.textContent = `实测总时长 ${r.duration}s · 系统续跑 ${r.steers} 次`;
      cfBtn.hidden = n !== 0;
      seekEl.max = String(r.events.length - 1);
      listEl.innerHTML = "";
      r.events.forEach((ev, j) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "replay-item";
        b.innerHTML = `<span class="track-pill track-${ev.track}">${trackLabel[ev.track]}</span><span class="ri-title">${ev.title}</span><span class="ri-time">+${ev.time}s</span>`;
        b.onclick = (e) => {
          e.stopPropagation();
          pause();
          cfBox.hidden = true;
          show(j);
        };
        listEl.appendChild(b);
      });
      show(0);
    }

    tabBtns.forEach((b, i) => b.onclick = (e) => { e.stopPropagation(); selectRun(i); });
    prevBtn.onclick = (e) => { e.stopPropagation(); pause(); cfBox.hidden = true; show(idx - 1); };
    nextBtn.onclick = (e) => { e.stopPropagation(); pause(); cfBox.hidden = true; show(idx + 1); };
    seekEl.oninput = (e) => { e.stopPropagation(); pause(); cfBox.hidden = true; show(Number(e.target.value)); };
    playBtn.onclick = (e) => {
      e.stopPropagation();
      cfBox.hidden = true;
      if (timer) return pause();
      if (idx >= runs[runIdx].events.length - 1) show(0);
      playBtn.textContent = "暂停回放";
      timer = setInterval(() => show(idx + 1), 1600);
    };
    cfBtn.onclick = (e) => {
      e.stopPropagation();
      pause();
      const wrongIdx = runs[0].events.findIndex((x) => x.isFirstWrong);
      show(wrongIdx >= 0 ? wrongIdx : 4);
      cfBox.hidden = false;
      setCFBranch(false);
    };
    cfOff.onclick = (e) => { e.stopPropagation(); setCFBranch(false); };
    cfOn.onclick = (e) => { e.stopPropagation(); setCFBranch(true); };
    cfBack.onclick = (e) => {
      e.stopPropagation();
      cfBox.hidden = true;
      const wrongIdx = runs[0].events.findIndex((x) => x.isFirstWrong);
      show(Math.min(runs[0].events.length - 1, (wrongIdx >= 0 ? wrongIdx : 4) + 1));
    };

    window.__replayReset = () => selectRun(0);
    selectRun(0);
  })();

  /* 14. Populate Slide 22 tables dynamically from verified JSON */
  (function initResultsTables() {
    const data = window.DECK_DATA?.replay;
    if (!data) return;
    const oldTb = document.getElementById("tbl-old-runs");
    const openTb = document.getElementById("tbl-open-runs");
    if (oldTb) {
      oldTb.innerHTML = data.oldSummary.map(r => `
        <tr class="${r.accepted ? "ok" : "warn"}">
          <td>#${r.order}</td>
          <td>${r.mode === "开" ? "开启" : "关闭"}</td>
          <td>${r.mode === "开" ? "Z=12 → 反馈 1 次 → Z=11" : "Z=12（未修）"}</td>
          <td style="text-align:right;font-family:var(--font-mono)">${r.steers}</td>
          <td style="text-align:right;font-family:var(--font-mono)">${r.seconds}s</td>
          <td><strong>${r.accepted ? "✓ 通过" : "✗ 失败"}</strong></td>
        </tr>`).join("");
    }
    if (openTb) {
      openTb.innerHTML = data.openSummary.map(r => `
        <tr class="ok">
          <td>#${r.order}</td>
          <td>${r.mode === "开" ? "开启" : "关闭"}</td>
          <td>${r.selfChecks}</td>
          <td style="text-align:right;font-family:var(--font-mono)">${r.requests}</td>
          <td style="text-align:right;font-family:var(--font-mono)">${r.seconds}s</td>
          <td><strong>✓ 通过（续跑 ${r.steers}）</strong></td>
        </tr>`).join("");
    }
  })();

  /* 15. Boot */
  buildOverview();
  buildAppendix();
  window.addEventListener("hashchange", () => {
    const h = Number(location.hash.replace("#", ""));
    if (h >= 1 && h <= total && h - 1 !== current) goTo(h - 1, false);
  });
  const hashNum = Number(location.hash.replace("#", ""));
  goTo(hashNum >= 1 && hashNum <= total ? hashNum - 1 : 0, false);
})();
