/* ============================================================
 * Simon SceneLink · Roche 插件实验版
 * 版本：0.1.0
 * 说明：独立插件 ID；当前仅注册 App。聊天消息监听/回传需宿主提供对应 API。
 * 说明：纯原生 JS，无构建、无依赖，通过 window.RochePlugin.register 注册
 * ============================================================ */

(function () {
  'use strict';

  var PLUGIN_ID = 'simon-scene-link';
  var PLUGIN_NAME = 'Simon SceneLink（聊天生图实验版）';
  var VERSION = '0.1.0';
  var ROOT_CLASS = 'roche-plugin-simon-scene-link';
  var STORE_KEY = 'state';

  var APP_STUDIO = PLUGIN_ID + '-studio';
  var APP_GALLERY = PLUGIN_ID + '-gallery';
  var APP_MEMORY = PLUGIN_ID + '-memory';

  var GROUPS = ['面部', '发型', '体型', '服装', '面罩', '纹身', '全身', '其他'];

  var CSS = `
.${ROOT_CLASS}{
  position:relative;
  display:flex;
  flex-direction:column;
  width:100%;
  height:100%;
  min-width:0;
  min-height:0;
  overflow:hidden;
  background:transparent;
  color:#1c1c1e;
  font-family:-apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif;
  font-size:15px;
  line-height:1.55;
  -webkit-tap-highlight-color:transparent;
}
.${ROOT_CLASS} *{box-sizing:border-box}
.${ROOT_CLASS} .sx-header{
  flex:0 0 auto;
  display:flex;
  align-items:center;
  gap:12px;
  padding:14px 16px 10px;
}
.${ROOT_CLASS} .sx-title{flex:1;min-width:0}
.${ROOT_CLASS} .sx-title h1{margin:0;font-size:19px;font-weight:650;letter-spacing:.2px}
.${ROOT_CLASS} .sx-title p{margin:2px 0 0;font-size:12px;color:#8a8a93;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${ROOT_CLASS} .sx-icon{
  flex:0 0 auto;
  width:34px;height:34px;
  border:0;border-radius:17px;
  background:rgba(0,0,0,.05);
  color:inherit;font-size:15px;
  display:flex;align-items:center;justify-content:center;
  cursor:pointer;
}
.${ROOT_CLASS} .sx-icon:active{background:rgba(0,0,0,.1)}
.${ROOT_CLASS} .sx-body{
  flex:1 1 auto;
  min-height:0;
  overflow-y:auto;
  -webkit-overflow-scrolling:touch;
  padding:4px 16px 20px;
  display:flex;
  flex-direction:column;
  gap:18px;
}
.${ROOT_CLASS} .sx-footer{
  flex:0 0 auto;
  display:flex;
  gap:10px;
  padding:10px 16px calc(14px + env(safe-area-inset-bottom));
  border-top:1px solid rgba(0,0,0,.06);
}
.${ROOT_CLASS} .sx-block{display:flex;flex-direction:column;gap:8px}
.${ROOT_CLASS} .sx-block-head{
  display:flex;align-items:center;justify-content:space-between;gap:10px;
  font-size:12px;font-weight:600;color:#6b6b72;letter-spacing:.3px;
}
.${ROOT_CLASS} .sx-textbtn{
  border:0;background:transparent;color:#1c1c1e;font-size:12px;font-weight:600;
  padding:4px 0;cursor:pointer;
}
.${ROOT_CLASS} .sx-textbtn[disabled]{color:#b9b9c0}
.${ROOT_CLASS} textarea,
.${ROOT_CLASS} input[type="text"],
.${ROOT_CLASS} select{
  width:100%;
  border:1px solid rgba(0,0,0,.1);
  border-radius:12px;
  padding:10px 12px;
  font:inherit;
  font-size:14px;
  line-height:1.5;
  color:inherit;
  background:rgba(255,255,255,.62);
  outline:none;
  -webkit-appearance:none;
  appearance:none;
}
.${ROOT_CLASS} textarea{min-height:78px;resize:vertical}
.${ROOT_CLASS} textarea:focus,
.${ROOT_CLASS} input[type="text"]:focus,
.${ROOT_CLASS} select:focus{border-color:rgba(0,0,0,.3);background:#fff}
.${ROOT_CLASS} select{background-image:none}
.${ROOT_CLASS} .sx-hint{margin:0;font-size:12px;color:#8a8a93;line-height:1.5}
.${ROOT_CLASS} .sx-primary{
  flex:1;
  border:0;border-radius:14px;
  padding:13px 16px;
  background:#1c1c1e;color:#fff;
  font-size:15px;font-weight:600;letter-spacing:.5px;
  cursor:pointer;
}
.${ROOT_CLASS} .sx-primary[disabled]{opacity:.4}
.${ROOT_CLASS} .sx-ghost{
  flex:0 0 auto;
  border:1px solid rgba(0,0,0,.14);
  background:transparent;color:inherit;
  border-radius:14px;padding:13px 14px;
  font-size:14px;cursor:pointer;
}
.${ROOT_CLASS} .sx-ghost[disabled]{opacity:.4}
.${ROOT_CLASS} .sx-chipbar{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px;scrollbar-width:none}
.${ROOT_CLASS} .sx-chipbar::-webkit-scrollbar{display:none}
.${ROOT_CLASS} .sx-chip{
  flex:0 0 auto;
  border:1px solid rgba(0,0,0,.1);
  background:transparent;color:#6b6b72;
  border-radius:999px;padding:6px 12px;
  font-size:12px;cursor:pointer;
}
.${ROOT_CLASS} .sx-chip.is-on{background:#1c1c1e;color:#fff;border-color:#1c1c1e}
.${ROOT_CLASS} .sx-row{
  display:flex;align-items:center;gap:10px;
  width:100%;
  border:0;background:transparent;color:inherit;
  padding:10px 0;text-align:left;cursor:pointer;
}
.${ROOT_CLASS} .sx-row + .sx-row{border-top:1px solid rgba(0,0,0,.06)}
.${ROOT_CLASS} .sx-avatar{
  width:36px;height:36px;border-radius:18px;
  background:rgba(0,0,0,.08);
  display:flex;align-items:center;justify-content:center;
  font-size:14px;font-weight:600;color:#6b6b72;
  overflow:hidden;flex:0 0 auto;
}
.${ROOT_CLASS} .sx-avatar img{width:100%;height:100%;object-fit:cover}
.${ROOT_CLASS} .sx-row-main{flex:1;min-width:0}
.${ROOT_CLASS} .sx-row-main strong{display:block;font-size:15px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${ROOT_CLASS} .sx-row-main span{display:block;font-size:12px;color:#8a8a93;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.${ROOT_CLASS} .sx-badge{
  flex:0 0 auto;font-size:11px;padding:3px 8px;border-radius:999px;
  background:rgba(0,0,0,.06);color:#6b6b72;
}
.${ROOT_CLASS} .sx-badge.is-on{background:#1c1c1e;color:#fff}
.${ROOT_CLASS} .sx-shot{width:100%;display:block;border-radius:16px;background:rgba(0,0,0,.05)}
.${ROOT_CLASS} .sx-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.${ROOT_CLASS} .sx-mini{
  border:1px solid rgba(0,0,0,.12);background:transparent;color:inherit;
  border-radius:10px;padding:7px 11px;font-size:12px;cursor:pointer;
}
.${ROOT_CLASS} .sx-history{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.${ROOT_CLASS} .sx-history .sx-thumb{flex:0 0 88px;width:88px}
.${ROOT_CLASS} .sx-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}
.${ROOT_CLASS} .sx-thumb{
  position:relative;padding-top:100%;
  border:0;border-radius:10px;overflow:hidden;
  background:rgba(0,0,0,.06);cursor:pointer;
}
.${ROOT_CLASS} .sx-thumb img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.${ROOT_CLASS} .sx-thumb em{
  position:absolute;left:6px;bottom:6px;
  font-style:normal;font-size:10px;padding:2px 6px;border-radius:8px;
  background:rgba(0,0,0,.55);color:#fff;
}
.${ROOT_CLASS} .sx-thumb i{
  position:absolute;right:6px;top:6px;
  width:8px;height:8px;border-radius:4px;background:#f0c14b;
  box-shadow:0 0 0 2px rgba(255,255,255,.85);
}
.${ROOT_CLASS} .sx-mask{
  position:absolute;inset:0;z-index:40;
  background:rgba(0,0,0,0);
  display:flex;align-items:flex-end;
  transition:background .18s ease;
}
.${ROOT_CLASS} .sx-mask.is-open{background:rgba(0,0,0,.34)}
.${ROOT_CLASS} .sx-sheet{
  width:100%;max-height:84%;
  display:flex;flex-direction:column;
  background:#fff;border-radius:20px 20px 0 0;
  transform:translateY(100%);
  transition:transform .2s ease;
  box-shadow:0 -14px 44px rgba(0,0,0,.2);
}
.${ROOT_CLASS} .sx-mask.is-open .sx-sheet{transform:translateY(0)}
.${ROOT_CLASS} .sx-sheet-head{
  flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;
  padding:16px 18px 10px;font-size:15px;font-weight:650;
}
.${ROOT_CLASS} .sx-sheet-head button{
  border:0;background:transparent;color:#8a8a93;font-size:13px;cursor:pointer;
}
.${ROOT_CLASS} .sx-sheet-body{
  flex:1 1 auto;min-height:0;overflow-y:auto;
  padding:0 18px calc(18px + env(safe-area-inset-bottom));
  display:flex;flex-direction:column;gap:12px;
}
.${ROOT_CLASS} .sx-pick{display:flex;flex-direction:column}
.${ROOT_CLASS} .sx-pick .sx-row + .sx-row{border-top:1px solid rgba(0,0,0,.06)}
.${ROOT_CLASS} .sx-refimg{width:100%;border-radius:12px;display:block}
.${ROOT_CLASS} .sx-anchor-images{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.${ROOT_CLASS} .sx-anchor-image{width:76px;height:76px;object-fit:cover;border-radius:10px;border:1px solid rgba(0,0,0,.08)}
.${ROOT_CLASS} .sx-image-pick{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
.${ROOT_CLASS} .sx-image-pick button{border:2px solid transparent;padding:0;border-radius:10px;overflow:hidden;background:transparent;position:relative}
.${ROOT_CLASS} .sx-image-pick button.is-selected{border-color:#3978d5}
.${ROOT_CLASS} .sx-image-pick img{display:block;width:100%;aspect-ratio:1;object-fit:cover}
.${ROOT_CLASS} .sx-image-pick small{display:block;font-size:10px;padding:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${ROOT_CLASS} .sx-note{
  font-size:12px;color:#8a8a93;line-height:1.6;
  padding:10px 12px;border-radius:12px;background:rgba(0,0,0,.03);
}
.${ROOT_CLASS} .sx-danger{color:#b94d42}
.${ROOT_CLASS} .sx-preview{
  margin:0;white-space:pre-wrap;word-break:break-word;
  font-size:12px;color:#6b6b72;line-height:1.6;
}
.${ROOT_CLASS} .sx-split{display:flex;gap:8px}
.${ROOT_CLASS} .sx-split > *{flex:1}
.${ROOT_CLASS} .sx-empty{
  padding:28px 0;text-align:center;font-size:13px;color:#a1a1aa;
}
`;

  /* ---------------- 数据 ---------------- */

  function blankState() {
    return {
      version: VERSION,
      lock: {
        characterId: '',
        characterName: '',
        characterHandle: '',
        enabled: true,
        sceneLimit: 12
      },
      appearance: {
        summary: '',
        style: '',
        negative: '',
        prefix: '',
        suffix: ''
      },
      anchors: [
        { id: uid('a'), group: '面部', title: '面部特征', text: '', enabled: true, hint: '例：冷白皮，眉骨略高，左眉尾一道浅疤，薄唇' },
        { id: uid('a'), group: '发型', title: '发型与发色', text: '', enabled: true, hint: '例：黑色短发，额前碎发，发尾微翘' },
        { id: uid('a'), group: '体型', title: '体型与身高', text: '', enabled: true, hint: '例：185cm，肩宽腰窄，手背青筋明显' },
        { id: uid('a'), group: '服装', title: '常穿服装', text: '', enabled: true, hint: '例：黑色高领毛衣，深灰长风衣，右腕旧皮表' },
        { id: uid('a'), group: '面罩', title: '面罩 / 口罩', text: '', enabled: true, hint: '例：黑色半脸面罩，遮住鼻梁以下，只露眼睛' },
        { id: uid('a'), group: '纹身', title: '纹身与疤痕', text: '', enabled: true, hint: '例：左前臂内侧细线纹身，右手虎口旧烫伤' },
        { id: uid('a'), group: '其他', title: '饰品与随身物', text: '', enabled: true, hint: '例：银色细链，黑色打火机' }
      ],
      refs: [],
      history: [],
      lastShot: null,
      draft: { scene: '', manual: '', avoid: '' },
      options: { saveHistory: true, historyLimit: 12 }
    };
  }

  function normalizeState(raw) {
    var base = blankState();
    if (!raw || typeof raw !== 'object') return base;
    if (raw.lock) base.lock = assign(base.lock, raw.lock);
    if (raw.appearance) base.appearance = assign(base.appearance, raw.appearance);
    if (raw.draft) base.draft = assign(base.draft, raw.draft);
    if (raw.options) base.options = assign(base.options, raw.options);
    if (Array.isArray(raw.anchors)) {
      base.anchors = raw.anchors.map(function (anchor) {
        anchor = anchor || {};
        if (!Array.isArray(anchor.imageRefIds)) anchor.imageRefIds = [];
        if (anchor.enabled === undefined) anchor.enabled = true;
        return anchor;
      });
    }
    if (Array.isArray(raw.refs)) base.refs = raw.refs;
    if (Array.isArray(raw.history)) base.history = raw.history;
    if (raw.lastShot && typeof raw.lastShot === 'object') base.lastShot = raw.lastShot;
    return base;
  }

  async function loadState(roche) {
    var core = null;
    var media = null;
    try {
      core = await roche.storage.get('core');
    } catch (e) {
      core = null;
    }
    try {
      media = await roche.storage.get('media');
    } catch (e) {
      media = null;
    }
    var raw = {};
    if (core && typeof core === 'object') raw = assign(raw, core);
    if (media && typeof media === 'object') raw = assign(raw, media);
    return normalizeState(raw);
  }

  // 文字类改动只写 core，避免每次都重写图片
  async function saveCore(roche, state) {
    try {
      await roche.storage.set('core', {
        version: VERSION,
        lock: state.lock,
        appearance: state.appearance,
        anchors: state.anchors,
        draft: state.draft,
        options: state.options,
        updatedAt: Date.now()
      });
    } catch (e) {
      roche.ui.toast('保存失败：' + errText(e));
    }
  }

  async function saveState(roche, state) {
    await saveCore(roche, state);
    try {
      await roche.storage.set('media', {
        refs: state.refs,
        history: state.history,
        lastShot: state.lastShot,
        updatedAt: Date.now()
      });
    } catch (e) {
      roche.ui.toast('保存图片失败：' + errText(e));
    }
  }

  /* ---------------- 工具 ---------------- */

  function assign(target, source) {
    Object.keys(source || {}).forEach(function (k) {
      target[k] = source[k];
    });
    return target;
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function errText(e) {
    if (!e) return '未知错误';
    return String(e.message || e);
  }

  function fmtTime(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    var p = function (n) { return n < 10 ? '0' + n : String(n); };
    return p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function sizeLabel(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(0) + ' KB';
    return (n / 1024 / 1024).toFixed(1) + ' MB';
  }

  function storageSize(state) {
    try {
      return JSON.stringify(state).length;
    } catch (e) {
      return 0;
    }
  }

  function chatText(res) {
    if (!res) return '';
    if (typeof res === 'string') return res;
    if (typeof res.text === 'string') return res.text;
    return '';
  }

  function parseJSONLoose(text) {
    if (!text) return null;
    var t = String(text).trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
    var a = t.indexOf('{');
    var b = t.lastIndexOf('}');
    if (a < 0 || b <= a) return null;
    try {
      return JSON.parse(t.slice(a, b + 1));
    } catch (e) {
      return null;
    }
  }

  function charName(c) {
    if (!c) return '';
    return c.handle || c.name || '未命名';
  }

  function charRealName(c) {
    if (!c) return '';
    return c.name || c.handle || '';
  }

  /* ---------------- 外观与提示词 ---------------- */

  function composeAppearance(state) {
    var bits = [];
    var summary = String(state.appearance.summary || '').trim();
    if (summary) bits.push(summary);
    (state.anchors || []).forEach(function (a) {
      if (!a || a.enabled === false) return;
      var text = String(a.text || '').trim();
      if (text) bits.push(text);
    });
    return bits.join('，');
  }

  function composeFinal(state, payload) {
    var parts = [];
    if (state.lock.enabled) {
      var look = composeAppearance(state);
      if (look) parts.push('严格保持同一角色的固定外观，不要自行重新设计人物：' + look);
    }
    if (payload && payload.scene) parts.push('场景：' + String(payload.scene).trim());
    if (payload && payload.manual) parts.push('画面内容：' + String(payload.manual).trim());
    // 默认强制真人摄影质感；appearance.style 只能补充，不能覆盖真人写实基调。
    parts.push('Photorealistic live-action cinematic photography, realistic adult human, natural human anatomy and proportions, natural skin texture and visible pores, realistic eyes, authentic photographic lighting, lifelike detailed photograph.');
    if (state.appearance.style) parts.push('补充风格（不得改变真人写实属性）：' + String(state.appearance.style).trim());
    var avoid = [
      'anime', 'chibi', 'cartoon', 'manga', 'illustration', 'comic art', '3D render',
      'CGI', 'doll-like face', 'plastic skin', 'oversized head', 'exaggerated eyes',
      'unrealistic anatomy', 'childlike proportions'
    ];
    if (state.appearance.negative) avoid.push(String(state.appearance.negative).trim());
    if (payload && payload.avoid) avoid.push(String(payload.avoid).trim());
    parts.push('Negative prompt: ' + avoid.filter(Boolean).join(', '));
    var body = parts.filter(Boolean).join('。');
    var prefix = String(state.appearance.prefix || '').trim();
    var suffix = String(state.appearance.suffix || '').trim();
    return [prefix, body, suffix].filter(Boolean).join('。');
  }

  /* ---------------- 角色与聊天 ---------------- */

  async function getCharacters(roche) {
    try {
      var list = await roche.character.list();
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  async function getCharacter(roche, id) {
    if (!id) return null;
    try {
      return await roche.character.get(id);
    } catch (e) {
      return null;
    }
  }

  async function resolveLocked(roche, state) {
    if (!state.lock.characterId) return null;
    return await getCharacter(roche, state.lock.characterId);
  }

  async function recentMessages(roche, conversationId, limit) {
    if (!conversationId) return [];
    try {
      var list = await roche.memory.getShortTerm({ conversationId: conversationId, limit: limit || 12 });
      if (!Array.isArray(list)) return [];
      return list.slice().sort(function (a, b) {
        return (a.timestamp || 0) - (b.timestamp || 0);
      });
    } catch (e) {
      return [];
    }
  }

  function transcriptOf(messages, maxChars) {
    var lines = [];
    (messages || []).forEach(function (m) {
      var who = m.isMe ? '我' : (m.senderHandle || m.senderName || '对方');
      var text = String(m.text || '').replace(/\s+/g, ' ').trim();
      if (!text) return;
      lines.push(who + '：' + text.slice(0, 400));
    });
    var joined = lines.join('\n');
    var limit = maxChars || 6000;
    return joined.length > limit ? joined.slice(joined.length - limit) : joined;
  }

  function fallbackScene(messages) {
    var list = (messages || []).slice().reverse();
    for (var i = 0; i < list.length; i += 1) {
      var m = list[i];
      var text = String(m.text || '').replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
      if (text.length > 8 && m.isMe !== true) {
        return '剧情片段：' + text.slice(0, 120);
      }
    }
    return '';
  }

  async function analyzeScene(roche, messages, knownName) {
    var transcript = transcriptOf(messages, 6000);
    if (!transcript) throw new Error('这个会话还没有可读的聊天记录');
    var sys = '你是电影分镜师，负责把一段聊天剧情压缩成一张图能画出来的画面。只输出 JSON，不要解释，不要代码块标记。';
    var user = '请从下面的聊天记录里，抽取“最适合画成一张图”的这一刻，用中文填写这个 JSON：\n' +
      '{"人物":"","场景":"","时间光线":"","动作姿态":"","表情情绪":"","服装状态":"","镜头":"","氛围":"","不要出现":""}\n' +
      '要求：人物用聊天里的称呼；场景写具体地点与陈设；时间光线写白天或夜晚、光源从哪来；镜头写景别与角度；氛围写两到四个形容词；“不要出现”写两到四个应该避免的元素。\n\n' +
      '聊天记录：\n' + transcript;
    var res = await roche.ai.chat({
      messages: [
        { role: 'system', content: sys },
        { role: 'user', content: user }
      ],
      temperature: 0.6
    });
    var obj = parseJSONLoose(chatText(res));
    if (!obj) throw new Error('模型没有返回可解析的场景');
    var merged = {};
    Object.keys(obj).forEach(function (k) {
      merged[String(k).trim()] = obj[k];
    });
    var order = ['人物', '场景', '时间光线', '动作姿态', '表情情绪', '服装状态', '镜头', '氛围'];
    var parts = [];
    var known = String(knownName || '').trim();
    order.forEach(function (k) {
      var value = merged[k] ? String(merged[k]).trim() : '';
      if (!value) return;
      if (k === '人物' && known && (value.indexOf(known) >= 0 || known.indexOf(value) >= 0)) return;
      parts.push(value);
    });
    var scene = parts.join('，');
    if (!scene) throw new Error('场景内容为空');
    return {
      scene: scene,
      avoid: merged['不要出现'] ? String(merged['不要出现']).trim() : ''
    };
  }

  /* ---------------- 挂载与通用 UI ---------------- */

  function mountShell(container) {
    container.replaceChildren();
    var style = document.createElement('style');
    style.setAttribute('data-plugin-style', PLUGIN_ID);
    style.textContent = CSS;
    container.appendChild(style);
    var root = document.createElement('div');
    root.className = ROOT_CLASS;
    container.appendChild(root);
    return root;
  }

  function q(root, sel) {
    return root.querySelector(sel);
  }

  function openSheet(root, title, buildBody) {
    var mask = document.createElement('div');
    mask.className = 'sx-mask';
    var sheet = document.createElement('div');
    sheet.className = 'sx-sheet';
    sheet.innerHTML = '<div class="sx-sheet-head"><strong>' + esc(title) + '</strong><button type="button" data-sheet-close>关闭</button></div>';
    var body = document.createElement('div');
    body.className = 'sx-sheet-body';
    sheet.appendChild(body);
    mask.appendChild(sheet);
    root.appendChild(mask);

    function close() {
      mask.classList.remove('is-open');
      setTimeout(function () {
        if (mask.parentNode) mask.parentNode.removeChild(mask);
      }, 200);
    }

    mask.addEventListener('click', function (e) {
      if (e.target === mask) close();
    });
    q(mask, '[data-sheet-close]').addEventListener('click', close);
    buildBody(body, close);
    requestAnimationFrame(function () {
      mask.classList.add('is-open');
    });
    return { close: close, body: body, sheet: sheet };
  }

  function avatarHtml(char) {
    var url = char && char.avatar ? String(char.avatar) : '';
    if (url) return '<span class="sx-avatar"><img src="' + esc(url) + '" alt=""></span>';
    var name = charName(char);
    return '<span class="sx-avatar">' + esc(name.slice(0, 1) || '?') + '</span>';
  }

  async function copyText(roche, text) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        roche.ui.toast('已复制');
        return;
      }
    } catch (e) {
      // 继续走兜底
    }
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      roche.ui.toast('已复制');
    } catch (e2) {
      roche.ui.toast('复制失败，请长按选择');
    }
    document.body.removeChild(ta);
  }

  function downloadImage(title, dataUrl) {
    var a = document.createElement('a');
    a.href = dataUrl;
    a.download = (title || 'simon-scene-link') + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  /* ---------------- 生图台 ---------------- */

  async function mountStudio(container, roche) {
    var root = mountShell(container);
    var state = await loadState(roche);
    var char = await resolveLocked(roche, state);

    root.innerHTML = [
      '<header class="sx-header">',
      '  <button type="button" class="sx-icon" data-act="back" aria-label="返回">&#8592;</button>',
      '  <div class="sx-title"><h1>Simon SceneLink</h1><p id="sx-char-line">未锁定角色</p></div>',
      '  <button type="button" class="sx-icon" data-act="pick-char" aria-label="选择角色">&#9671;</button>',
      '</header>',
      '<div class="sx-body">',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>剧情场景</span><button type="button" class="sx-textbtn" data-act="read-chat">读取最近剧情</button></div>',
      '    <textarea id="sx-scene" placeholder="先点右上角锁定角色，再点“读取最近剧情”，或直接手写场景"></textarea>',
      '    <div class="sx-split">',
      '      <button type="button" class="sx-ghost" data-act="analyze">AI 理解场景</button>',
      '      <span class="sx-hint" id="sx-scene-hint">读最近 12 条</span>',
      '    </div>',
      '  </div>',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>这一镜要画什么</span><span class="sx-hint" id="sx-manual-count">0 字</span></div>',
      '    <textarea id="sx-manual" placeholder="例：他靠在窗边回头，手里捏着没点的烟，雨声很大"></textarea>',
      '  </div>',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>外观锁定</span><button type="button" class="sx-textbtn" data-act="toggle-lock" id="sx-lock-btn">已开启</button></div>',
      '    <p class="sx-hint" id="sx-anchor-summary">尚未填写外观记忆</p>',
      '  </div>',
      '  <div class="sx-block" id="sx-result"></div>',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>最近生成</span><button type="button" class="sx-textbtn" data-act="clear-history">清空</button></div>',
      '    <div class="sx-history" id="sx-history"></div>',
      '  </div>',
      '  <details class="sx-block">',
      '    <summary class="sx-hint" style="cursor:pointer">查看最终提示词</summary>',
      '    <pre class="sx-preview" id="sx-preview"></pre>',
      '  </details>',
      '  <p class="sx-hint">提示：已绑定参考图会随生成请求尝试作为图像输入提交；Roche 是否识别该图片参数取决于宿主接口。默认启用真人写实约束，排除 Q 版、动漫、插画与 3D 风格。</p>',
      '</div>',
      '<div class="sx-footer">',
      '  <button type="button" class="sx-ghost" data-act="continue">接着上一镜</button>',
      '  <button type="button" class="sx-primary" data-act="generate">生成这一张</button>',
      '</div>'
    ].join('');

    var sceneEl = q(root, '#sx-scene');
    var manualEl = q(root, '#sx-manual');
    sceneEl.value = state.draft.scene || '';
    manualEl.value = state.draft.manual || '';

    refreshHeader();
    refreshAnchors();
    renderResult();
    renderHistory();
    updatePreview();

    function refreshHeader() {
      var line = q(root, '#sx-char-line');
      if (char) {
        line.textContent = (state.lock.enabled ? '锁定：' : '已暂停锁定：') + charName(char);
      } else {
        line.textContent = '未锁定角色 · 点右上角选择';
      }
      var btn = q(root, '#sx-lock-btn');
      btn.textContent = state.lock.enabled ? '已开启' : '已关闭';
      btn.style.color = state.lock.enabled ? '' : '#b94d42';
    }

    function refreshAnchors() {
      var enabled = (state.anchors || []).filter(function (a) {
        return a && a.enabled !== false && (String(a.text || '').trim() || (Array.isArray(a.imageRefIds) && a.imageRefIds.length));
      });
      var total = (state.anchors || []).length;
      var look = composeAppearance(state);
      var refs = [];
      if (state.lock.enabled) {
        (state.anchors || []).forEach(function (a) {
          if (!a || a.enabled === false) return;
          (a.imageRefIds || []).forEach(function (id) {
            var ref = (state.refs || []).find(function (r) { return r && r.id === id && r.image; });
            if (ref && refs.indexOf(ref.image) < 0) refs.push(ref.image);
          });
        });
      }
      var hasSummary = String(state.appearance.summary || '').trim().length > 0;
      var hasAny = hasSummary || enabled.length > 0;
      var text = hasAny
        ? '外观记忆已读取：' + (hasSummary ? '总述已填写；' : '') + '启用特征 ' + enabled.length + '/' + total + ' 条；绑定参考图 ' + refs.length + ' 张；文字 ' + look.length + ' 字。'
        : '尚未填写外观记忆，去“外观记忆”里填写总述或固定特征。';
      q(root, '#sx-anchor-summary').textContent = text;
    }

    function updatePreview() {
      var prompt = composeFinal(state, {
        scene: sceneEl.value,
        manual: manualEl.value,
        avoid: state.draft.avoid
      });
      q(root, '#sx-preview').textContent = prompt || '（提示词还是空的）';
      q(root, '#sx-manual-count').textContent = String(manualEl.value.length) + ' 字';
    }

    function renderResult() {
      var box = q(root, '#sx-result');
      var shot = state.lastShot;
      if (!shot || !shot.image) {
        box.innerHTML = '<div class="sx-empty">还没有生成。锁定角色 → 读剧情 → 生成这一张</div>';
        return;
      }
      box.innerHTML = [
        '<img class="sx-shot" src="' + shot.image + '" alt="生成结果">',
        '<p class="sx-hint">' + esc(fmtTime(shot.at)) + ' · ' + esc(String(shot.prompt || '').slice(0, 80)) + '…</p>',
        '<div class="sx-actions">',
        '  <button type="button" class="sx-mini" data-act="save-ref">存进参考图库</button>',
        '  <button type="button" class="sx-mini" data-act="download">保存图片</button>',
        '  <button type="button" class="sx-mini" data-act="copy-prompt">复制提示词</button>',
        '  <button type="button" class="sx-mini" data-act="again">原样再来一张</button>',
        '</div>'
      ].join('');
    }

    function renderHistory() {
      var wrap = q(root, '#sx-history');
      var list = state.history || [];
      if (!list.length) {
        wrap.innerHTML = '<p class="sx-hint">生成过的图会留在这里，最多保留 ' + (state.options.historyLimit || 12) + ' 张。</p>';
        return;
      }
      wrap.innerHTML = list.map(function (item, index) {
        return '<button type="button" class="sx-thumb" data-act="open-shot" data-index="' + index + '">' +
          '<img src="' + item.image + '" alt="">' +
          '</button>';
      }).join('');
    }

    async function doGenerate(payload) {
      var btn = q(root, '[data-act="generate"]');
      var ghost = q(root, '[data-act="continue"]');
      if (!char) {
        roche.ui.toast('先锁定一个角色');
        return;
      }
      if (!state.lock.enabled) {
        roche.ui.toast('外观锁定已关闭，这一张不会带外观');
      }
      var prompt = composeFinal(state, payload);
      if (!prompt) {
        roche.ui.toast('提示词是空的');
        return;
      }
      btn.disabled = true;
      ghost.disabled = true;
      var oldLabel = btn.textContent;
      btn.textContent = '生成中…';
      try {
        // 外观记忆中绑定的参考图：按 anchor 顺序去重后取出图库原图 data URL。
        var referenceImages = [];
        if (state.lock.enabled) {
          (state.anchors || []).forEach(function (anchor) {
            if (!anchor || anchor.enabled === false) return;
            (anchor.imageRefIds || []).forEach(function (refId) {
              var ref = (state.refs || []).filter(function (item) { return item.id === refId; })[0];
              if (ref && ref.image && referenceImages.indexOf(ref.image) === -1) referenceImages.push(ref.image);
            });
          });
        }
        var imageRequest = {
          prompt: prompt,
          conversationId: char.conversationId || undefined
        };
        // 尝试将已绑定参考图作为 data URL 数组提交。Roche 是否识别 images 字段需以宿主接口为准。
        if (referenceImages.length) imageRequest.images = referenceImages;
        var res = await roche.ai.generateImage(imageRequest);
        var image = typeof res === 'string' ? res : (res && (res.url || res.image)) || '';
        if (!image) throw new Error('没有返回图片，去 Settings → 图像生成 检查配置');
        var shot = {
          id: uid('shot'),
          image: image,
          prompt: prompt,
          scene: payload.scene || '',
          manual: payload.manual || '',
          avoid: payload.avoid || '',
          at: Date.now(),
          characterId: state.lock.characterId,
          characterName: charName(char)
        };
        state.lastShot = shot;
        if (state.options.saveHistory !== false) {
          state.history = [shot].concat(state.history || []);
          var limit = Math.max(1, Number(state.options.historyLimit) || 12);
          if (state.history.length > limit) state.history = state.history.slice(0, limit);
        }
        await saveState(roche, state);
        renderResult();
        renderHistory();
        roche.ui.toast('生成完成');
      } catch (e) {
        roche.ui.toast('生成失败：' + errText(e));
      } finally {
        btn.disabled = false;
        ghost.disabled = false;
        btn.textContent = oldLabel;
      }
    }

    root.addEventListener('input', function (e) {
      if (e.target === sceneEl) {
        state.draft.scene = sceneEl.value;
        scheduleSave();
        updatePreview();
      } else if (e.target === manualEl) {
        state.draft.manual = manualEl.value;
        scheduleSave();
        updatePreview();
      }
    });

    var saveTimer = null;
    function scheduleSave() {
      if (saveTimer) clearTimeout(saveTimer);
      saveTimer = setTimeout(function () {
        saveTimer = null;
        saveCore(roche, state);
      }, 600);
    }

    root.addEventListener('click', async function (e) {
      var target = e.target.closest('[data-act]');
      if (!target || !root.contains(target)) return;
      var act = target.getAttribute('data-act');

      if (act === 'back') {
        roche.ui.closeApp();
        return;
      }

      if (act === 'pick-char') {
        await openCharacterPicker();
        return;
      }

      if (act === 'toggle-lock') {
        state.lock.enabled = !state.lock.enabled;
        await saveState(roche, state);
        refreshHeader();
        updatePreview();
        roche.ui.toast(state.lock.enabled ? '外观锁定已开启' : '外观锁定已关闭');
        return;
      }

      if (act === 'read-chat') {
        if (!char || !char.conversationId) {
          roche.ui.toast('这个角色还没有单聊会话');
          return;
        }
        var messages = await recentMessages(roche, char.conversationId, state.lock.sceneLimit || 12);
        if (!messages.length) {
          roche.ui.toast('没读到聊天记录');
          return;
        }
        var fallback = fallbackScene(messages);
        if (fallback) {
          sceneEl.value = fallback;
          state.draft.scene = fallback;
          state.draft.avoid = '';
          await saveCore(roche, state);
          updatePreview();
          roche.ui.toast('已带入最近 ' + messages.length + ' 条里的剧情');
        } else {
          roche.ui.toast('记录太短，读不出场景');
        }
        return;
      }

      if (act === 'analyze') {
        if (!char || !char.conversationId) {
          roche.ui.toast('这个角色还没有单聊会话');
          return;
        }
        var btn = target;
        btn.disabled = true;
        var label = btn.textContent;
        btn.textContent = '理解中…';
        try {
          var msgs = await recentMessages(roche, char.conversationId, state.lock.sceneLimit || 12);
          var result = await analyzeScene(roche, msgs, char ? charName(char) : '');
          sceneEl.value = result.scene;
          state.draft.scene = result.scene;
          state.draft.avoid = result.avoid || '';
          await saveState(roche, state);
          updatePreview();
          roche.ui.toast('场景已填好，可以改');
        } catch (err) {
          var fb = fallbackScene(await recentMessages(roche, char.conversationId, state.lock.sceneLimit || 12));
          if (fb) {
            sceneEl.value = fb;
            state.draft.scene = fb;
            await saveState(roche, state);
            updatePreview();
            roche.ui.toast('AI 没解析成功，已用剧情兜底');
          } else {
            roche.ui.toast('理解失败：' + errText(err));
          }
        } finally {
          btn.disabled = false;
          btn.textContent = label;
        }
        return;
      }

      if (act === 'generate') {
        await doGenerate({
          scene: sceneEl.value,
          manual: manualEl.value,
          avoid: state.draft.avoid
        });
        return;
      }

      if (act === 'continue') {
        openContinueSheet();
        return;
      }

      if (act === 'save-ref') {
        if (!state.lastShot) return;
        var refs = state.refs || [];
        refs.unshift({
          id: uid('ref'),
          name: '生成图 ' + fmtTime(state.lastShot.at),
          group: '全身',
          note: '由生图台生成，可作为外观对照',
          image: state.lastShot.image,
          primary: refs.length === 0,
          createdAt: Date.now()
        });
        state.refs = refs;
        await saveState(roche, state);
        roche.ui.toast('已存进参考图库');
        return;
      }

      if (act === 'download') {
        if (state.lastShot) downloadImage('simon-' + state.lastShot.id, state.lastShot.image);
        return;
      }

      if (act === 'copy-prompt') {
        if (state.lastShot) await copyText(roche, state.lastShot.prompt || '');
        return;
      }

      if (act === 'again') {
        if (!state.lastShot) return;
        await doGenerate({
          scene: state.lastShot.scene || '',
          manual: state.lastShot.manual || '',
          avoid: state.lastShot.avoid || ''
        });
        return;
      }

      if (act === 'clear-history') {
        var ok = await roche.ui.confirm({ title: '清空历史', message: '只清空历史缩略图，不影响参考图库。继续？' });
        if (!ok) return;
        state.history = [];
        await saveState(roche, state);
        renderHistory();
        return;
      }

      if (act === 'open-shot') {
        var index = Number(target.getAttribute('data-index'));
        var item = (state.history || [])[index];
        if (!item) return;
        openSheet(root, '这一张', function (body, close) {
          body.innerHTML = [
            '<img class="sx-refimg" src="' + item.image + '" alt="">',
            '<p class="sx-hint">' + esc(fmtTime(item.at)) + '</p>',
            '<pre class="sx-preview">' + esc(item.prompt || '') + '</pre>',
            '<div class="sx-split">',
            '  <button type="button" class="sx-ghost" data-shot="download">保存图片</button>',
            '  <button type="button" class="sx-primary" data-shot="reuse">用这条再来</button>',
            '</div>'
          ].join('');
          q(body, '[data-shot="download"]').addEventListener('click', function () {
            downloadImage('simon-' + item.id, item.image);
          });
          q(body, '[data-shot="reuse"]').addEventListener('click', async function () {
            close();
            await doGenerate({ scene: item.scene || '', manual: item.manual || '', avoid: item.avoid || '' });
          });
        });
        return;
      }
    });

    function openContinueSheet() {
      if (!state.lastShot) {
        roche.ui.toast('先有上一张');
        return;
      }
      var last = state.lastShot;
      openSheet(root, '接着上一镜', function (body, close) {
        body.innerHTML = [
          '<p class="sx-hint">上一镜：' + esc(String(last.prompt || '').slice(0, 120)) + '…</p>',
          '<div class="sx-block"><span class="sx-hint">延续方式</span>',
          '  <div class="sx-chipbar" id="sx-mode">',
          '    <button type="button" class="sx-chip is-on" data-mode="same">同一场景下一镜</button>',
          '    <button type="button" class="sx-chip" data-mode="new">同一人物换场景</button>',
          '  </div>',
          '</div>',
          '<div class="sx-block"><span class="sx-hint">接下来发生什么（可留空）</span>',
          '  <textarea id="sx-next" placeholder="例：他把烟按在窗台上，转身看向门口"></textarea>',
          '</div>',
          '<button type="button" class="sx-primary" id="sx-continue-go">生成下一镜</button>'
        ].join('');
        var mode = 'same';
        var chips = body.querySelectorAll('#sx-mode .sx-chip');
        chips.forEach(function (chip) {
          chip.addEventListener('click', function () {
            mode = chip.getAttribute('data-mode');
            chips.forEach(function (c) { c.classList.remove('is-on'); });
            chip.classList.add('is-on');
          });
        });
        q(body, '#sx-continue-go').addEventListener('click', async function () {
          var next = q(body, '#sx-next').value.trim();
          close();
          var scene = mode === 'same' ? (last.scene || '') : '';
          var manual = '延续上一张：' + (
            next || (mode === 'same'
              ? '同一人物、同一服装、同一场景，换一个机位和角度'
              : '同一人物、同一服装，换到新的场景')
          );
          await doGenerate({ scene: scene, manual: manual, avoid: last.avoid || '' });
        });
      });
    }

    async function openCharacterPicker() {
      var chars = await getCharacters(roche);
      openSheet(root, '选择锁定角色', function (body, close) {
        if (!chars.length) {
          body.innerHTML = '<p class="sx-hint">没读到角色。先在 Roche 里建一个角色。</p>';
          return;
        }
        var wrap = document.createElement('div');
        wrap.className = 'sx-pick';
        chars.forEach(function (c) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sx-row';
          var isOn = c.id === state.lock.characterId;
          btn.innerHTML = avatarHtml(c) +
            '<span class="sx-row-main"><strong>' + esc(charName(c)) + '</strong><span>' +
            esc(c.bio || c.name || '') + '</span></span>' +
            '<span class="sx-badge' + (isOn ? ' is-on' : '') + '">' + (isOn ? '已锁定' : '选择') + '</span>';
          btn.addEventListener('click', async function () {
            state.lock.characterId = c.id;
            state.lock.characterName = c.name || '';
            state.lock.characterHandle = c.handle || '';
            char = await getCharacter(roche, c.id);
            await saveState(roche, state);
            refreshHeader();
            close();
            roche.ui.toast('已锁定 ' + charName(c));
          });
          wrap.appendChild(btn);
        });
        body.appendChild(wrap);
        if (state.lock.characterId) {
          var un = document.createElement('button');
          un.type = 'button';
          un.className = 'sx-mini sx-danger';
          un.textContent = '解除锁定';
          un.style.alignSelf = 'flex-start';
          un.addEventListener('click', async function () {
            state.lock.characterId = '';
            state.lock.characterName = '';
            state.lock.characterHandle = '';
            char = null;
            await saveState(roche, state);
            refreshHeader();
            close();
          });
          body.appendChild(un);
        }
      });
    }
  }

  /* ---------------- 参考图库 ---------------- */

  function compressImage(file, maxSide, quality) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var w = img.width;
          var h = img.height;
          var scale = Math.min(1, (maxSide || 1280) / Math.max(w, h));
          var width = Math.max(1, Math.round(w * scale));
          var height = Math.max(1, Math.round(h * scale));
          var canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          try {
            resolve(canvas.toDataURL('image/jpeg', quality || 0.85));
          } catch (e) {
            reject(e);
          }
        };
        img.onerror = function () { reject(new Error('图片解析失败')); };
        img.src = String(reader.result || '');
      };
      reader.onerror = function () { reject(new Error('读取文件失败')); };
      reader.readAsDataURL(file);
    });
  }

  async function mountGallery(container, roche) {
    var root = mountShell(container);
    var state = await loadState(roche);
    var filter = '全部';
    var uploadGroup = '面部';

    root.innerHTML = [
      '<header class="sx-header">',
      '  <button type="button" class="sx-icon" data-act="back" aria-label="返回">&#8592;</button>',
      '  <div class="sx-title"><h1>参考图库</h1><p id="sx-count">0 张</p></div>',
      '  <button type="button" class="sx-icon" data-act="upload" aria-label="上传">+</button>',
      '</header>',
      '<div class="sx-body">',
      '  <div class="sx-chipbar" id="sx-groups"></div>',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>上传到分类</span><span class="sx-hint" id="sx-upload-group">面部</span></div>',
      '    <div class="sx-chipbar" id="sx-upload-groups"></div>',
      '  </div>',
      '  <div id="sx-grid-wrap"></div>',
      '  <p class="sx-note">参考图可在“外观记忆”中绑定到面部、面罩等固定特征；绑定后会随生图请求一起提交（是否被当前 Roche 生图接口识别，取决于宿主支持的图片参数）。</p>',
      '</div>',
      '<input type="file" accept="image/*" multiple id="sx-file" style="display:none">'
    ].join('');

    renderGroups();
    renderUploadGroups();
    renderGrid();

    function renderGroups() {
      var bar = q(root, '#sx-groups');
      var list = ['全部'].concat(GROUPS);
      bar.innerHTML = list.map(function (g) {
        return '<button type="button" class="sx-chip' + (g === filter ? ' is-on' : '') + '" data-filter="' + esc(g) + '">' + esc(g) + '</button>';
      }).join('');
      bar.querySelectorAll('[data-filter]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          filter = chip.getAttribute('data-filter');
          renderGroups();
          renderGrid();
        });
      });
    }

    function renderUploadGroups() {
      var bar = q(root, '#sx-upload-groups');
      bar.innerHTML = GROUPS.map(function (g) {
        return '<button type="button" class="sx-chip' + (g === uploadGroup ? ' is-on' : '') + '" data-upgroup="' + esc(g) + '">' + esc(g) + '</button>';
      }).join('');
      bar.querySelectorAll('[data-upgroup]').forEach(function (chip) {
        chip.addEventListener('click', function () {
          uploadGroup = chip.getAttribute('data-upgroup');
          q(root, '#sx-upload-group').textContent = uploadGroup;
          renderUploadGroups();
        });
      });
    }

    function renderGrid() {
      var wrap = q(root, '#sx-grid-wrap');
      var refs = (state.refs || []).slice().reverse();
      if (filter !== '全部') {
        refs = refs.filter(function (r) { return r.group === filter; });
      }
      q(root, '#sx-count').textContent = (state.refs || []).length + ' 张 · 筛选 ' + filter;
      if (!refs.length) {
        wrap.innerHTML = '<div class="sx-empty">还没有参考图。点右上角 + 上传。</div>';
        return;
      }
      wrap.innerHTML = '<div class="sx-grid">' + refs.map(function (r) {
        return '<button type="button" class="sx-thumb" data-ref="' + esc(r.id) + '">' +
          '<img src="' + r.image + '" alt="">' +
          (r.primary ? '<i></i>' : '') +
          '<em>' + esc(r.group || '其他') + '</em>' +
          '</button>';
      }).join('') + '</div>';
      wrap.querySelectorAll('[data-ref]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openRef(btn.getAttribute('data-ref'));
        });
      });
    }

    async function addFiles(files) {
      var list = Array.prototype.slice.call(files || []);
      if (!list.length) return;
      roche.ui.toast('正在处理 ' + list.length + ' 张图…');
      var added = 0;
      for (var i = 0; i < list.length; i += 1) {
        try {
          var dataUrl = await compressImage(list[i], 1280, 0.85);
          state.refs = state.refs || [];
          state.refs.push({
            id: uid('ref'),
            name: (list[i].name || '参考图').replace(/\.[^.]+$/, '').slice(0, 30),
            group: uploadGroup,
            note: '',
            image: dataUrl,
            primary: (state.refs || []).length === 0,
            createdAt: Date.now()
          });
          added += 1;
        } catch (e) {
          // 单张失败继续
        }
      }
      await saveState(roche, state);
      renderGrid();
      roche.ui.toast(added ? '已加入 ' + added + ' 张' : '没有加入成功');
    }

    function openRef(id) {
      var ref = (state.refs || []).filter(function (r) { return r.id === id; })[0];
      if (!ref) return;
      openSheet(root, '参考图', function (body, close) {
        body.innerHTML = [
          '<img class="sx-refimg" src="' + ref.image + '" alt="">',
          '<label class="sx-block"><span class="sx-hint">名称</span><input type="text" id="sx-ref-name" value="' + esc(ref.name || '') + '"></label>',
          '<label class="sx-block"><span class="sx-hint">分类</span><select id="sx-ref-group">' +
          GROUPS.map(function (g) { return '<option value="' + esc(g) + '"' + (g === ref.group ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') +
          '</select></label>',
          '<label class="sx-block"><span class="sx-hint">外观描述（写给人看的备注，也可以直接抄进外观记忆）</span><textarea id="sx-ref-note" placeholder="例：正脸，冷白皮，左眉尾浅疤，黑色短发">' + esc(ref.note || '') + '</textarea></label>',
          '<div class="sx-actions">',
          '  <button type="button" class="sx-mini" id="sx-ref-primary">' + (ref.primary ? '已是主参考' : '设为主参考') + '</button>',
          '  <button type="button" class="sx-mini" id="sx-ref-save">保存</button>',
          '  <button type="button" class="sx-mini" id="sx-ref-down">保存图片</button>',
          '  <button type="button" class="sx-mini sx-danger" id="sx-ref-del">删除</button>',
          '</div>',
          '<p class="sx-note">主参考用于标记标准图。需要参与生图时，请到“外观记忆”对应特征中绑定这张图。</p>'
        ].join('');
        q(body, '#sx-ref-save').addEventListener('click', async function () {
          ref.name = q(body, '#sx-ref-name').value.trim() || ref.name;
          ref.group = q(body, '#sx-ref-group').value;
          ref.note = q(body, '#sx-ref-note').value.trim();
          await saveState(roche, state);
          renderGrid();
          close();
          roche.ui.toast('已保存');
        });
        q(body, '#sx-ref-primary').addEventListener('click', async function () {
          (state.refs || []).forEach(function (r) { r.primary = false; });
          ref.primary = true;
          await saveState(roche, state);
          renderGrid();
          close();
          roche.ui.toast('已设为主参考');
        });
        q(body, '#sx-ref-down').addEventListener('click', function () {
          downloadImage(ref.name || 'reference', ref.image);
        });
        q(body, '#sx-ref-del').addEventListener('click', async function () {
          var ok = await roche.ui.confirm({ title: '删除参考图', message: '删掉后就找不回来了，继续？' });
          if (!ok) return;
          state.refs = (state.refs || []).filter(function (r) { return r.id !== ref.id; });
          if (!state.refs.some(function (r) { return r.primary; }) && state.refs.length) state.refs[0].primary = true;
          await saveState(roche, state);
          renderGrid();
          close();
          roche.ui.toast('已删除');
        });
      });
    }

    root.addEventListener('click', function (e) {
      var target = e.target.closest('[data-act]');
      if (!target) return;
      var act = target.getAttribute('data-act');
      if (act === 'back') roche.ui.closeApp();
      if (act === 'upload') q(root, '#sx-file').click();
    });

    q(root, '#sx-file').addEventListener('change', function (e) {
      addFiles(e.target.files);
      e.target.value = '';
    });
  }

  /* ---------------- 外观记忆 ---------------- */

  async function mountMemory(container, roche) {
    var root = mountShell(container);
    var state = await loadState(roche);
    var char = await resolveLocked(roche, state);

    root.innerHTML = [
      '<header class="sx-header">',
      '  <button type="button" class="sx-icon" data-act="back" aria-label="返回">&#8592;</button>',
      '  <div class="sx-title"><h1>外观记忆</h1><p id="sx-mem-sub">固定特征会拼进每一张图</p></div>',
      '  <button type="button" class="sx-icon" data-act="add" aria-label="添加">+</button>',
      '</header>',
      '<div class="sx-body">',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>一句话总述</span><span class="sx-hint">最先拼进去</span></div>',
      '    <textarea id="sx-summary" placeholder="例：Simon，28 岁男性，冷白皮，左眉尾一道浅疤，眼神偏冷"></textarea>',
      '  </div>',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>固定特征</span><span class="sx-hint" id="sx-anchor-count"></span></div>',
      '    <div id="sx-anchors"></div>',
      '  </div>',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>风格与排除</span></div>',
      '    <label class="sx-block"><span class="sx-hint">画风词</span><textarea id="sx-style" placeholder="例：电影感写实，85mm 人像，柔和侧光，胶片颗粒"></textarea></label>',
      '    <label class="sx-block"><span class="sx-hint">不想要的东西</span><textarea id="sx-negative" placeholder="例：多余的手指，糊掉的脸，文字水印"></textarea></label>',
      '    <label class="sx-block"><span class="sx-hint">固定前缀（高级，可留空）</span><input type="text" id="sx-prefix" placeholder="例：single character, high detail"></label>',
      '    <label class="sx-block"><span class="sx-hint">固定后缀（高级，可留空）</span><input type="text" id="sx-suffix" placeholder="例：best quality"></label>',
      '  </div>',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>生图日志</span></div>',
      '    <label class="sx-block"><span class="sx-hint">历史上限（张）</span><input type="text" id="sx-limit" inputmode="numeric" placeholder="12"></label>',
      '  </div>',
      '  <div class="sx-block">',
      '    <div class="sx-block-head"><span>数据</span><span class="sx-hint" id="sx-size"></span></div>',
      '    <div class="sx-actions">',
      '      <button type="button" class="sx-mini" data-act="main-memory">写入 Roche 主记忆</button>',
      '      <button type="button" class="sx-mini" data-act="export">导出数据</button>',
      '      <button type="button" class="sx-mini" data-act="import">导入数据</button>',
      '      <button type="button" class="sx-mini sx-danger" data-act="reset">清空插件数据</button>',
      '    </div>',
      '    <p class="sx-note">写入主记忆后，即使卸载插件，这条记忆也不会自动删除。</p>',
      '  </div>',
      '</div>'
    ].join('');

    q(root, '#sx-summary').value = state.appearance.summary || '';
    q(root, '#sx-style').value = state.appearance.style || '';
    q(root, '#sx-negative').value = state.appearance.negative || '';
    q(root, '#sx-prefix').value = state.appearance.prefix || '';
    q(root, '#sx-suffix').value = state.appearance.suffix || '';
    q(root, '#sx-limit').value = String(state.options.historyLimit || 12);

    renderAnchors();
    updateMeta();

    function updateMeta() {
      var enabled = (state.anchors || []).filter(function (a) { return a.enabled !== false; }).length;
      q(root, '#sx-anchor-count').textContent = enabled + ' 条启用 / 共 ' + (state.anchors || []).length + ' 条';
      q(root, '#sx-size').textContent = '占用约 ' + sizeLabel(storageSize(state));
      var sub = q(root, '#sx-mem-sub');
      sub.textContent = char ? '当前角色：' + charName(char) : '未锁定角色（仍可先写好设定）';
    }

    function renderAnchors() {
      var wrap = q(root, '#sx-anchors');
      var list = state.anchors || [];
      if (!list.length) {
        wrap.innerHTML = '<div class="sx-empty">还没有固定特征。点右上角 + 添加。</div>';
        return;
      }
      wrap.innerHTML = list.map(function (a) {
        var filled = String(a.text || '').trim();
        var imageCount = (a.imageRefIds || []).filter(function (id) { return (state.refs || []).some(function (r) { return r.id === id; }); }).length;
        return '<button type="button" class="sx-row" data-anchor="' + esc(a.id) + '">' +
          '<span class="sx-badge">' + esc(a.group || '其他') + '</span>' +
          '<span class="sx-row-main"><strong>' + esc(a.title || '未命名') + '</strong><span>' +
          esc(filled || '未填写文字') + (imageCount ? ' · ' + imageCount + ' 张参考图' : ' · 未绑定图片') + '</span></span>' +
          '<span class="sx-badge' + (a.enabled !== false ? ' is-on' : '') + '">' + (a.enabled !== false ? '开' : '关') + '</span>' +
          '</button>';
      }).join('');
      wrap.querySelectorAll('[data-anchor]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          openAnchor(btn.getAttribute('data-anchor'));
        });
      });
      updateMeta();
    }

    function openAnchor(id) {
      var anchor = (state.anchors || []).filter(function (a) { return a.id === id; })[0];
      if (!anchor) return;
      openAnchorEditor(anchor, false);
    }

    function openAnchorEditor(anchor, isNew) {
      anchor.imageRefIds = Array.isArray(anchor.imageRefIds) ? anchor.imageRefIds : [];
      openSheet(root, isNew ? '添加固定特征' : '固定特征', function (body, close) {
        body.innerHTML = [
          '<label class="sx-block"><span class="sx-hint">标题</span><input type="text" id="sx-a-title" value="' + esc(anchor.title || '') + '" placeholder="例：面罩"></label>',
          '<label class="sx-block"><span class="sx-hint">分类</span><select id="sx-a-group">' +
          GROUPS.map(function (g) { return '<option value="' + esc(g) + '"' + (g === anchor.group ? ' selected' : '') + '>' + esc(g) + '</option>'; }).join('') +
          '</select></label>',
          '<label class="sx-block"><span class="sx-hint">外观描述（会拼进提示词）</span><textarea id="sx-a-text" placeholder="' + esc(anchor.hint || '') + '">' + esc(anchor.text || '') + '</textarea></label>',
          '<div class="sx-block"><span class="sx-hint">绑定参考图片（图片会与这条固定特征一起参与生图）</span>',
          '  <div class="sx-anchor-images" id="sx-a-selected"></div>',
          '  <div class="sx-split"><button type="button" class="sx-ghost" id="sx-a-upload">上传新图片</button><button type="button" class="sx-ghost" id="sx-a-pick">从参考图库选择</button></div>',
          '  <input type="file" accept="image/*" id="sx-a-file" style="display:none">',
          '  <div id="sx-a-gallery" style="display:none"><p class="sx-hint">点选图片可绑定/取消绑定</p><div class="sx-image-pick" id="sx-a-gallery-grid"></div></div>',
          '</div>',
          '<label class="sx-block" style="flex-direction:row;align-items:center;gap:10px">',
          '  <input type="checkbox" id="sx-a-enabled" ' + (anchor.enabled !== false ? 'checked' : '') + ' style="width:18px;height:18px">',
          '  <span class="sx-hint">参与每一张图的外观锁定</span>',
          '</label>',
          '<div class="sx-split">',
          isNew ? '' : '  <button type="button" class="sx-ghost" id="sx-a-del">删除</button>',
          '  <button type="button" class="sx-primary" id="sx-a-save">保存</button>',
          '</div>'
        ].join('');

        function selectedRefs() {
          return (anchor.imageRefIds || []).map(function (id) {
            return (state.refs || []).filter(function (r) { return r.id === id; })[0];
          }).filter(Boolean);
        }
        function renderSelected() {
          var items = selectedRefs();
          q(body, '#sx-a-selected').innerHTML = items.length ? items.map(function (r) {
            return '<div style="position:relative"><img class="sx-anchor-image" src="' + r.image + '" alt="' + esc(r.name || '参考图') + '"><button type="button" data-unbind="' + esc(r.id) + '" style="display:block;width:100%;border:0;background:transparent;font-size:11px;color:#b94d42">移除</button></div>';
          }).join('') : '<span class="sx-hint">尚未绑定图片</span>';
          body.querySelectorAll('[data-unbind]').forEach(function (b) {
            b.addEventListener('click', function () {
              var id = b.getAttribute('data-unbind');
              anchor.imageRefIds = anchor.imageRefIds.filter(function (x) { return x !== id; });
              renderSelected(); renderGalleryPicker();
            });
          });
        }
        function renderGalleryPicker() {
          var grid = q(body, '#sx-a-gallery-grid');
          var refs = state.refs || [];
          grid.innerHTML = refs.length ? refs.map(function (r) {
            var on = anchor.imageRefIds.indexOf(r.id) >= 0;
            return '<button type="button" class="' + (on ? 'is-selected' : '') + '" data-pick-ref="' + esc(r.id) + '"><img src="' + r.image + '" alt=""><small>' + esc(r.name || r.group || '参考图') + (on ? ' ✓' : '') + '</small></button>';
          }).join('') : '<p class="sx-hint">图库还没有图片，可以先点“上传新图片”。</p>';
          grid.querySelectorAll('[data-pick-ref]').forEach(function (b) {
            b.addEventListener('click', function () {
              var id = b.getAttribute('data-pick-ref');
              if (anchor.imageRefIds.indexOf(id) >= 0) anchor.imageRefIds = anchor.imageRefIds.filter(function (x) { return x !== id; });
              else anchor.imageRefIds.push(id);
              renderSelected(); renderGalleryPicker();
            });
          });
        }
        renderSelected();
        q(body, '#sx-a-upload').addEventListener('click', function () { q(body, '#sx-a-file').click(); });
        q(body, '#sx-a-file').addEventListener('change', async function (e) {
          var file = e.target.files && e.target.files[0];
          if (!file) return;
          try {
            var dataUrl = await compressImage(file, 1280, 0.85);
            state.refs = state.refs || [];
            var ref = { id: uid('ref'), name: (file.name || '外观参考图').replace(/\.[^.]+$/, '').slice(0, 30), group: anchor.group || '其他', note: '', image: dataUrl, primary: false, createdAt: Date.now() };
            state.refs.push(ref);
            anchor.imageRefIds.push(ref.id);
            renderSelected(); renderGalleryPicker();
            roche.ui.toast('图片已加入图库并绑定到这条特征');
          } catch (err) { roche.ui.toast('图片处理失败：' + errText(err)); }
          e.target.value = '';
        });
        q(body, '#sx-a-pick').addEventListener('click', function () {
          var panel = q(body, '#sx-a-gallery');
          panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
          renderGalleryPicker();
        });
        q(body, '#sx-a-save').addEventListener('click', async function () {
          anchor.title = q(body, '#sx-a-title').value.trim() || '未命名';
          anchor.group = q(body, '#sx-a-group').value;
          anchor.text = q(body, '#sx-a-text').value.trim();
          anchor.enabled = q(body, '#sx-a-enabled').checked;
          anchor.imageRefIds = Array.from(new Set(anchor.imageRefIds)).filter(function (id) { return (state.refs || []).some(function (r) { return r.id === id; }); });
          if (isNew) { state.anchors = state.anchors || []; state.anchors.push(anchor); }
          await saveState(roche, state);
          renderAnchors(); close(); roche.ui.toast('已保存');
        });
        var del = q(body, '#sx-a-del');
        if (del) del.addEventListener('click', async function () {
          var ok = await roche.ui.confirm({ title: '删除这条特征', message: '删掉后不再参与外观锁定。继续？' });
          if (!ok) return;
          state.anchors = (state.anchors || []).filter(function (a) { return a.id !== anchor.id; });
          await saveState(roche, state); renderAnchors(); close();
        });
      });
    }

    function openNewAnchor() {
      openAnchorEditor({ id: uid('a'), group: '其他', title: '', text: '', enabled: true, hint: '', imageRefIds: [] }, true);
    }

    var timer = null;
    function bindField(el, key) {
      el.addEventListener('input', function () {
        state.appearance[key] = el.value;
        if (timer) clearTimeout(timer);
        timer = setTimeout(function () {
          saveCore(roche, state);
          updateMeta();
        }, 600);
      });
    }

    bindField(q(root, '#sx-summary'), 'summary');
    bindField(q(root, '#sx-style'), 'style');
    bindField(q(root, '#sx-negative'), 'negative');
    bindField(q(root, '#sx-prefix'), 'prefix');
    bindField(q(root, '#sx-suffix'), 'suffix');

    q(root, '#sx-limit').addEventListener('input', function (e) {
      var n = parseInt(e.target.value, 10);
      state.options.historyLimit = isNaN(n) ? 12 : Math.min(40, Math.max(1, n));
      saveState(roche, state);
    });

    root.addEventListener('click', async function (e) {
      var target = e.target.closest('[data-act]');
      if (!target) return;
      var act = target.getAttribute('data-act');

      if (act === 'back') {
        roche.ui.closeApp();
        return;
      }
      if (act === 'add') {
        openNewAnchor();
        return;
      }
      if (act === 'main-memory') {
        await writeMainMemory();
        return;
      }
      if (act === 'export') {
        openSheet(root, '导出数据', function (body, close) {
          body.innerHTML = '<p class="sx-hint">复制下面整段文本，换手机或备份时用。</p>' +
            '<textarea id="sx-export" style="min-height:220px">' + esc(JSON.stringify(state)) + '</textarea>' +
            '<button type="button" class="sx-primary" id="sx-copy">复制</button>';
          q(body, '#sx-copy').addEventListener('click', function () {
            copyText(roche, q(body, '#sx-export').value);
          });
        });
        return;
      }
      if (act === 'import') {
        openSheet(root, '导入数据', function (body, close) {
          body.innerHTML = '<p class="sx-hint">粘贴之前导出的整段文本，会覆盖当前所有设定。</p>' +
            '<textarea id="sx-import" style="min-height:220px" placeholder="粘贴 JSON"></textarea>' +
            '<button type="button" class="sx-primary" id="sx-do-import">导入并覆盖</button>';
          q(body, '#sx-do-import').addEventListener('click', async function () {
            var text = q(body, '#sx-import').value.trim();
            if (!text) return;
            var parsed = parseJSONLoose(text);
            if (!parsed) {
              roche.ui.toast('不是有效的数据');
              return;
            }
            var ok = await roche.ui.confirm({ title: '覆盖数据', message: '当前设定会被替换掉，继续？' });
            if (!ok) return;
            state = normalizeState(parsed);
            await saveState(roche, state);
            close();
            roche.ui.toast('导入完成，重新打开一次生效');
          });
        });
        return;
      }
      if (act === 'reset') {
        var ok = await roche.ui.confirm({ title: '清空插件数据', message: '所有参考图、外观记忆、历史都会删掉，不可恢复。继续？' });
        if (!ok) return;
        try {
          await roche.storage.delete('core');
          await roche.storage.delete('media');
          await roche.storage.delete(STORE_KEY);
        } catch (err) {
          // 忽略
        }
        state = blankState();
        await saveState(roche, state);
        roche.ui.toast('已清空，重新打开生效');
        return;
      }
    });

    async function writeMainMemory() {
      char = await resolveLocked(roche, state);
      if (!char || !char.conversationId) {
        roche.ui.toast('先锁定一个带单聊的角色');
        return;
      }
      var text = composeAppearance(state);
      if (!text) {
        roche.ui.toast('外观记忆还是空的');
        return;
      }
      var ok = await roche.ui.confirm({
        title: '写入 Roche 主记忆',
        message: '会写入一条“固定外观”事实记忆到这个角色的会话。卸载插件不会删除它。继续？'
      });
      if (!ok) return;
      try {
        await roche.memory.write({
          conversationId: char.conversationId,
          summaryText: '固定外观：' + text,
          who: [charRealName(char) || charName(char)],
          action: '固定外观',
          when: '长期',
          where: '角色设定',
          source: 'plugin'
        });
        roche.ui.toast('已写入主记忆');
      } catch (err) {
        roche.ui.toast('写入失败：' + errText(err));
      }
    }
  }

  /* ---------------- 注册 ---------------- */

  window.RochePlugin.register({
    id: PLUGIN_ID,
    name: PLUGIN_NAME,
    version: VERSION,
    apps: [
      {
        id: APP_STUDIO,
        name: 'SceneLink 生图测试',
        icon: 'image',
        iconImage: '',
        async mount(container, roche) {
          await mountStudio(container, roche);
        },
        async unmount(container) {
          container.replaceChildren();
        }
      },
      {
        id: APP_GALLERY,
        name: '参考图库',
        icon: 'photo_library',
        iconImage: '',
        async mount(container, roche) {
          await mountGallery(container, roche);
        },
        async unmount(container) {
          container.replaceChildren();
        }
      },
      {
        id: APP_MEMORY,
        name: '外观记忆',
        icon: 'settings',
        iconImage: '',
        async mount(container, roche) {
          await mountMemory(container, roche);
        },
        async unmount(container) {
          container.replaceChildren();
        }
      }
    ]
  });
})();