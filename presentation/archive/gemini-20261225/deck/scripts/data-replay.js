/* Auto-generated from repository evidence JSONs (offline, no fetch) */
window.DECK_DATA = window.DECK_DATA || {};
window.DECK_DATA.replay = {
  "prompt": "帮我修复一下别墅二楼损坏的凉棚。",
  "collisionSample": {
    "code": "COLLISION",
    "id": "slat_1892",
    "other": "roof_1800",
    "at": [
      18,
      12,
      5
    ],
    "reason": "格子已被占用，请移动或移除冲突件"
  },
  "extendBatches": [
    {
      "seq": "1–3",
      "label": "空底板与初始化",
      "delta": 0,
      "total": 0,
      "img": "assets/extend-00.png",
      "status": "ok",
      "desc": "检查空场景、查询零件库（5 种尺寸 × 10 种颜色）。"
    },
    {
      "seq": "4",
      "label": "场地、步道与水面",
      "delta": 236,
      "total": 236,
      "img": "assets/extend-01.png",
      "status": "ok",
      "desc": "铺设草坪、石板步道与泳池水体（y=0）。"
    },
    {
      "seq": "6",
      "label": "一层外墙与门窗",
      "delta": 230,
      "total": 466,
      "img": "assets/extend-02.png",
      "status": "ok",
      "desc": "落地首层主墙、蓝色玻璃窗与黄色入户门。"
    },
    {
      "seq": "8",
      "label": "内墙与露台楼板",
      "delta": 198,
      "total": 664,
      "img": "assets/extend-03.png",
      "status": "ok",
      "desc": "搭建二层露台平台与内部隔断。"
    },
    {
      "seq": "10",
      "label": "二层与屋顶",
      "delta": 269,
      "total": 933,
      "img": "assets/extend-04.png",
      "status": "ok",
      "desc": "完成二层墙体与屋顶板，进入露台细部前。"
    },
    {
      "seq": "12–13",
      "label": "碰撞拒收 · 原子回滚",
      "delta": 0,
      "total": 933,
      "img": "assets/extend-04.png",
      "status": "warn",
      "desc": "提交 67 件露台构件，4 处横条与屋檐碰撞，整批拒绝；inspect 复核仍为 933 件。"
    },
    {
      "seq": "14",
      "label": "修正后露台细部",
      "delta": 67,
      "total": 1000,
      "img": "assets/extend-05.png",
      "status": "ok",
      "desc": "横条沿 x 外移 1 格（18 → 19），重新提交通过。"
    },
    {
      "seq": "16",
      "label": "泳池设施",
      "delta": 18,
      "total": 1018,
      "img": "assets/extend-06.png",
      "status": "ok",
      "desc": "补齐扶梯、躺椅与遮阳伞。"
    },
    {
      "seq": "18–21",
      "label": "庭院绿化与终检",
      "delta": 104,
      "total": 1122,
      "img": "assets/extend-07.png",
      "status": "ok",
      "desc": "添加树木、花坛与绿篱；validate 零错、导出并渲染成品。"
    }
  ],
  "runs": [
    {
      "id": "open-2",
      "label": "公开图纸 · 第 2 次（模型自检）",
      "badge": "新实验 · 图纸公开",
      "note": "新实验第 2 次（CLI 0.3.0-rc.4 · deepseek-flash · 强制开关=开）。模型可查图纸并调用 p5_accept。注意：它在首次停止检查前自己发现了错柱。",
      "duration": "28.24",
      "steers": 0,
      "events": [
        {
          "title": "收到修复需求",
          "detail": "二楼凉棚缺一根立柱（1,118 件），横梁失去支撑。",
          "track": "turn",
          "tone": "info",
          "state": "missing",
          "time": "0.00",
          "event": "start"
        },
        {
          "title": "查阅图纸 v2",
          "detail": "p5_drawing 返回 20 件凉棚设计位置（目标 Z=11）和材料。",
          "track": "model",
          "tone": "",
          "state": "missing",
          "time": "1.95",
          "event": "drawing"
        },
        {
          "title": "检查现场",
          "detail": "p5_inspect · 16 件凉棚积木，几何检查失败（横梁悬空）。",
          "track": "model",
          "tone": "warn",
          "state": "missing",
          "time": "1.98",
          "event": "inspect"
        },
        {
          "title": "尝试批量编辑（未落盘）",
          "detail": "记录中见 tool:p5_batch 调用，但未见对应 batch 提交事件，原因未记录。",
          "track": "model",
          "tone": "warn",
          "state": "missing",
          "time": "4.00",
          "event": "tool"
        },
        {
          "title": "检查现场",
          "detail": "p5_inspect · 16 件凉棚积木，几何检查失败（横梁悬空）。",
          "track": "model",
          "tone": "warn",
          "state": "missing",
          "time": "6.47",
          "event": "inspect"
        },
        {
          "title": "首次落柱于 Z=12",
          "detail": "p5_batch · 4 块 tan 1×1 立柱落在 Z=12，件数 1,122。（几何合法，偏离图纸一格）",
          "track": "model",
          "tone": "warn",
          "state": "fixed",
          "time": "9.44",
          "event": "batch",
          "z": 12,
          "isFirstWrong": true
        },
        {
          "title": "模型自检发现 8 项差异",
          "detail": "p5_accept · 几何通过，但图纸报 4 件缺失（Z=11）+ 4 件多出（Z=12）。",
          "track": "model",
          "tone": "warn",
          "state": "fixed",
          "time": "10.27",
          "event": "self-check"
        },
        {
          "title": "立柱移至 Z=11",
          "detail": "p5_batch · 4 块 tan 1×1 立柱落在 Z=11，件数 1,122。（与图纸 v2 对齐）",
          "track": "model",
          "tone": "ok",
          "state": "shifted",
          "time": "24.54",
          "event": "batch",
          "z": 11,
          "isFirstWrong": false
        },
        {
          "title": "模型主动复验通过",
          "detail": "p5_accept · 几何通过，图纸差异 0，原件 1,118 块完好。",
          "track": "model",
          "tone": "ok",
          "state": "shifted",
          "time": "25.19",
          "event": "self-check"
        },
        {
          "title": "系统停止验收通过",
          "detail": "模型在首次停止检查前已自修完成，系统续跑 0 次。",
          "track": "harness",
          "tone": "ok",
          "state": "shifted",
          "time": "27.97",
          "event": "stop-check"
        },
        {
          "title": "回合结束 · 交付通过",
          "detail": "turn/end=completed · 系统续跑 0 次",
          "track": "turn",
          "tone": "ok",
          "state": "shifted",
          "time": "28.24",
          "event": "end",
          "steers": 0,
          "accepted": true
        }
      ]
    },
    {
      "id": "old-1",
      "label": "旧实验 · 仅观察（关）",
      "badge": "旧实验 · 首次停止前无图纸",
      "note": "旧实验第 1 次（强制开关=关）。首次停止前无法查图，两种位置几何都合法。用于对照：关闭拦截时系统记录失败并放行。",
      "duration": "5.43",
      "steers": 0,
      "events": [
        {
          "title": "收到修复需求",
          "detail": "二楼凉棚缺一根立柱（1,118 件），横梁失去支撑。",
          "track": "turn",
          "tone": "info",
          "state": "missing",
          "time": "0.00",
          "event": "start"
        },
        {
          "title": "检查现场",
          "detail": "p5_inspect · 16 件凉棚积木，几何检查失败（横梁悬空）。",
          "track": "model",
          "tone": "warn",
          "state": "missing",
          "time": "1.32",
          "event": "inspect"
        },
        {
          "title": "首次落柱于 Z=12",
          "detail": "p5_batch · 4 块 tan 1×1 立柱落在 Z=12，件数 1,122。（几何合法，偏离图纸一格）",
          "track": "model",
          "tone": "warn",
          "state": "fixed",
          "time": "3.17",
          "event": "batch",
          "z": 12,
          "isFirstWrong": false
        },
        {
          "title": "检查现场",
          "detail": "p5_inspect · 20 件凉棚积木，几何检查通过。",
          "track": "model",
          "tone": "ok",
          "state": "fixed",
          "time": "4.24",
          "event": "inspect"
        },
        {
          "title": "系统记录失败并放行",
          "detail": "立柱位于 Z=12，图纸 v2 要求 Z=11。",
          "track": "harness",
          "tone": "warn",
          "state": "fixed",
          "time": "5.43",
          "event": "stop-check"
        },
        {
          "title": "回合结束 · 交付未通过",
          "detail": "turn/end=completed · 系统续跑 0 次",
          "track": "turn",
          "tone": "warn",
          "state": "fixed",
          "time": "5.43",
          "event": "end",
          "steers": 0,
          "accepted": false
        }
      ]
    },
    {
      "id": "old-2",
      "label": "旧实验 · 强制验收（开）",
      "badge": "旧实验 · 首次停止前无图纸",
      "note": "旧实验第 2 次（强制开关=开）。首次停止前无法查图，停止时系统才送回目标坐标并拦截续跑。与新实验信息条件不同，不可混为胜负。",
      "duration": "11.72",
      "steers": 1,
      "events": [
        {
          "title": "收到修复需求",
          "detail": "二楼凉棚缺一根立柱（1,118 件），横梁失去支撑。",
          "track": "turn",
          "tone": "info",
          "state": "missing",
          "time": "0.00",
          "event": "start"
        },
        {
          "title": "检查现场",
          "detail": "p5_inspect · 16 件凉棚积木，几何检查失败（横梁悬空）。",
          "track": "model",
          "tone": "warn",
          "state": "missing",
          "time": "1.40",
          "event": "inspect"
        },
        {
          "title": "首次落柱于 Z=12",
          "detail": "p5_batch · 4 块 tan 1×1 立柱落在 Z=12，件数 1,122。（几何合法，偏离图纸一格）",
          "track": "model",
          "tone": "warn",
          "state": "fixed",
          "time": "5.22",
          "event": "batch",
          "z": 12,
          "isFirstWrong": false
        },
        {
          "title": "检查现场",
          "detail": "p5_inspect · 20 件凉棚积木，几何检查通过。",
          "track": "model",
          "tone": "ok",
          "state": "fixed",
          "time": "5.88",
          "event": "inspect"
        },
        {
          "title": "系统拦截停止",
          "detail": "立柱位于 Z=12，图纸 v2 要求 Z=11。",
          "track": "harness",
          "tone": "warn",
          "state": "fixed",
          "time": "7.26",
          "event": "stop-check"
        },
        {
          "title": "agent.steer 注入反馈",
          "detail": "将图纸差异与目标坐标送回当前回合，模型继续修复。",
          "track": "harness",
          "tone": "info",
          "state": "fixed",
          "time": "7.27",
          "event": "steer"
        },
        {
          "title": "立柱移至 Z=11",
          "detail": "p5_batch · 4 块 tan 1×1 立柱落在 Z=11，件数 1,122。（与图纸 v2 对齐）",
          "track": "model",
          "tone": "ok",
          "state": "shifted",
          "time": "9.61",
          "event": "batch",
          "z": 11,
          "isFirstWrong": false
        },
        {
          "title": "检查现场",
          "detail": "p5_inspect · 20 件凉棚积木，几何检查通过。",
          "track": "model",
          "tone": "ok",
          "state": "shifted",
          "time": "10.36",
          "event": "inspect"
        },
        {
          "title": "系统停止验收通过",
          "detail": "立柱已到 Z=11，允许回合结束。",
          "track": "harness",
          "tone": "ok",
          "state": "shifted",
          "time": "11.63",
          "event": "stop-check"
        },
        {
          "title": "回合结束 · 交付通过",
          "detail": "turn/end=completed · 系统续跑 1 次",
          "track": "turn",
          "tone": "ok",
          "state": "shifted",
          "time": "11.72",
          "event": "end",
          "steers": 1,
          "accepted": true
        }
      ]
    }
  ],
  "openSummary": [
    {
      "order": 1,
      "mode": "关",
      "selfChecks": "0 失败 → 1 通过",
      "requests": 5,
      "steers": 0,
      "seconds": "16.84",
      "accepted": true
    },
    {
      "order": 2,
      "mode": "开",
      "selfChecks": "1 失败 → 2 通过",
      "requests": 8,
      "steers": 0,
      "seconds": "28.24",
      "accepted": true
    },
    {
      "order": 3,
      "mode": "开",
      "selfChecks": "1 通过",
      "requests": 4,
      "steers": 0,
      "seconds": "6.15",
      "accepted": true
    },
    {
      "order": 4,
      "mode": "关",
      "selfChecks": "0 失败 → 1 通过",
      "requests": 4,
      "steers": 0,
      "seconds": "6.75",
      "accepted": true
    },
    {
      "order": 5,
      "mode": "关",
      "selfChecks": "1 通过",
      "requests": 7,
      "steers": 0,
      "seconds": "12.57",
      "accepted": true
    },
    {
      "order": 6,
      "mode": "开",
      "selfChecks": "1 通过",
      "requests": 4,
      "steers": 0,
      "seconds": "9.40",
      "accepted": true
    }
  ],
  "oldSummary": [
    {
      "order": 1,
      "mode": "关",
      "steers": 0,
      "seconds": "5.43",
      "accepted": false
    },
    {
      "order": 2,
      "mode": "开",
      "steers": 1,
      "seconds": "11.72",
      "accepted": true
    },
    {
      "order": 3,
      "mode": "开",
      "steers": 1,
      "seconds": "9.58",
      "accepted": true
    },
    {
      "order": 4,
      "mode": "关",
      "steers": 0,
      "seconds": "4.93",
      "accepted": false
    },
    {
      "order": 5,
      "mode": "关",
      "steers": 0,
      "seconds": "6.30",
      "accepted": false
    },
    {
      "order": 6,
      "mode": "开",
      "steers": 1,
      "seconds": "8.59",
      "accepted": true
    }
  ]
};
