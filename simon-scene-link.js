/* Simon SceneLink 0.2.0
 * Chat-first reference-image generation bridge for Roche.
 * Experimental compatibility build: host chat event names and image-return APIs
 * are not documented in the supplied legacy plugin, so several common bridges
 * are detected at runtime. Unsupported hosts will show a diagnostic toast.
 */
(function () {
  'use strict';
  var ID = 'simon-scene-link';
  var VERSION = '0.2.0';
  var BUSY = false;
  var LAST_EVENT = 0;
  var CHAT_EVENTS = [
    'roche:chat:message', 'roche:message:sent', 'roche:conversation:message',
    'chat:message', 'conversation:message'
  ];

  function textOf(v) { return String(v == null ? '' : v).trim(); }
  function notify(roche, message) {
    try { if (roche && roche.ui && typeof roche.ui.toast === 'function') roche.ui.toast(message); } catch (_) {}
  }
  function isImageRequest(s) {
    return /(生成|画一张|画张|出一张|做一张).{0,18}(图|照片|图片|画面)|\b(generate|make|create|draw).{0,24}\b(image|picture|photo)\b/i.test(s);
  }
  function getMessageText(m) {
    if (typeof m === 'string') return m;
    if (!m || typeof m !== 'object') return '';
    return textOf(m.text || m.content || m.message || m.body || m.prompt);
  }
  function getConversationId(d) {
    return d && (d.conversationId || d.chatId || d.threadId || (d.conversation && d.conversation.id) || (d.chat && d.chat.id));
  }
  function getRoche() { return window.roche || window.Roche || window.__ROCHE__ || null; }

  async function readRecent(roche, conversationId) {
    if (!roche.memory || typeof roche.memory.getShortTerm !== 'function' || !conversationId) return [];
    var rows = await roche.memory.getShortTerm({ conversationId: conversationId, limit: 18 });
    return Array.isArray(rows) ? rows : [];
  }
  function transcript(rows, fallback) {
    var out = (rows || []).map(function (m) {
      var who = m && (m.isMe ? '用户' : (m.senderName || m.senderHandle || '角色'));
      var t = getMessageText(m);
      return t ? who + '：' + t : '';
    }).filter(Boolean).join('\n');
    return (out || fallback || '').slice(-7000);
  }
  async function loadReferenceImages(roche) {
    // These keys match the legacy Simon 生图台's saved media schema.
    // If Roche scopes plugin storage by plugin ID, the legacy images may not be visible here.
    var media = null;
    var core = null;
    try { media = await roche.storage.get('media'); } catch (_) {}
    try { core = await roche.storage.get('core'); } catch (_) {}
    var refs = media && Array.isArray(media.refs) ? media.refs : [];
    var anchors = core && Array.isArray(core.anchors) ? core.anchors : [];
    var enabled = {};
    anchors.forEach(function (a) {
      if (!a || a.enabled === false) return;
      (a.imageRefIds || []).forEach(function (id) { enabled[id] = true; });
    });
    var images = [];
    refs.forEach(function (r) {
      if (r && r.image && enabled[r.id] && images.indexOf(r.image) < 0) images.push(r.image);
    });
    // Fallback: use explicitly marked reference images if no appearance anchors were found.
    if (!images.length) refs.forEach(function (r) {
      if (r && r.image && (r.isReference || r.reference === true) && images.indexOf(r.image) < 0) images.push(r.image);
    });
    return images.slice(0, 6);
  }
  async function makePrompt(roche, rows, userRequest) {
    var history = transcript(rows, userRequest);
    if (roche.ai && typeof roche.ai.chat === 'function') {
      try {
        var result = await roche.ai.chat({
          messages: [
            { role: 'system', content: '你是写实摄影分镜师。根据聊天上下文，把用户的图片请求整理成可直接用于图像生成的中文提示词。保留人物身份、场景、动作、服装、情绪和镜头；不要擅自改变角色外貌。只输出提示词。' },
            { role: 'user', content: '用户的生成要求：' + userRequest + '\n\n最近聊天：\n' + history }
          ], temperature: 0.4
        });
        var answer = typeof result === 'string' ? result : (result && (result.text || result.content || result.message)) || '';
        if (textOf(answer)) return textOf(answer);
      } catch (_) {}
    }
    return '根据以下聊天剧情生成一张自然、真实、具有生活抓拍感的照片。保持人物身份和外观一致。\n用户要求：' + userRequest + '\n聊天上下文：\n' + history;
  }
  async function returnImage(roche, image, conversationId, sourceEvent) {
    var payload = { conversationId: conversationId, image: image, url: image, type: 'image', source: 'plugin', pluginId: ID };
    var candidates = [
      [roche.chat, 'sendMessage'], [roche.chat, 'send'], [roche.message, 'send'],
      [roche.conversation, 'sendMessage'], [roche.conversation, 'send'],
      [roche, 'sendChatMessage'], [roche, 'sendMessage']
    ];
    for (var i = 0; i < candidates.length; i++) {
      var obj = candidates[i][0], fn = candidates[i][1];
      if (obj && typeof obj[fn] === 'function') {
        try { await obj[fn](payload); return true; } catch (_) {}
      }
    }
    // Event bridge for hosts that accept plugin-originated chat events.
    try {
      window.dispatchEvent(new CustomEvent('roche:plugin:send-message', { detail: payload }));
      return true;
    } catch (_) {}
    return false;
  }
  async function handleMessage(detail, roche) {
    if (BUSY || !detail) return;
    var message = detail.message || detail.msg || detail.data || detail;
    var request = getMessageText(message);
    if (!request || !isImageRequest(request)) return;
    if (message && (message.isMe === false || message.role === 'assistant')) return;
    var now = Date.now();
    if (now - LAST_EVENT < 2500) return;
    LAST_EVENT = now;
    var conversationId = getConversationId(detail) || getConversationId(message);
    if (!conversationId) { notify(roche, 'SceneLink：收到生成请求，但事件没有提供会话 ID。'); return; }
    if (!roche || !roche.ai || typeof roche.ai.generateImage !== 'function') {
      notify(roche, 'SceneLink：宿主没有开放 generateImage 接口。'); return;
    }
    BUSY = true;
    try {
      notify(roche, 'SceneLink：正在读取剧情与参考图…');
      var rows = await readRecent(roche, conversationId);
      var prompt = await makePrompt(roche, rows, request);
      var images = await loadReferenceImages(roche);
      var req = { prompt: prompt, conversationId: conversationId };
      if (images.length) req.images = images;
      var result = await roche.ai.generateImage(req);
      var image = typeof result === 'string' ? result : result && (result.url || result.image || result.data || result.imageUrl);
      if (!image) throw new Error('生图接口没有返回可用图片地址');
      var sent = await returnImage(roche, image, conversationId, detail);
      if (sent) notify(roche, 'SceneLink：图片已提交回聊天（请检查聊天记录）。');
      else {
        notify(roche, 'SceneLink：图片已生成，但宿主未开放已识别的聊天回传接口。');
        try { window.dispatchEvent(new CustomEvent('simon-scene-link:image-ready', { detail: { image: image, prompt: prompt, conversationId: conversationId } })); } catch (_) {}
      }
    } catch (e) {
      notify(roche, 'SceneLink 生图失败：' + textOf(e && e.message || e));
    } finally { BUSY = false; }
  }
  function install(roche) {
    if (window.__SIMON_SCENE_LINK_INSTALLED__) return;
    window.__SIMON_SCENE_LINK_INSTALLED__ = true;
    CHAT_EVENTS.forEach(function (name) {
      window.addEventListener(name, function (event) { handleMessage(event && event.detail, roche); });
    });
    // Optional callback registration variants used by plugin hosts.
    try {
      if (roche && roche.chat && typeof roche.chat.onMessage === 'function') roche.chat.onMessage(function (m) { handleMessage(m, roche); });
      else if (roche && typeof roche.onChatMessage === 'function') roche.onChatMessage(function (m) { handleMessage(m, roche); });
    } catch (_) {}
    notify(roche, 'Simon SceneLink 已加载：等待聊天中的图片生成请求。');
  }

  var plugin = {
    id: ID,
    name: 'Simon SceneLink',
    version: VERSION,
    description: '在聊天中根据剧情与已保存参考图发起生图的实验性桥接插件。',
    onload: function (roche) { install(roche || getRoche()); },
    onEnable: function (roche) { install(roche || getRoche()); },
    // Some Roche builds load plugins through register() and invoke activate().
    activate: function (roche) { install(roche || getRoche()); }
  };
  if (window.RochePlugin && typeof window.RochePlugin.register === 'function') {
    window.RochePlugin.register(plugin);
    install(getRoche());
  } else {
    window.addEventListener('roche:ready', function (e) { install((e && e.detail && e.detail.roche) || getRoche()); }, { once: true });
  }
})();
