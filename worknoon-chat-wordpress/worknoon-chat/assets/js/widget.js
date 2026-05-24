(function ($) {
  'use strict';

  if (typeof worknoonChat === 'undefined') return;

  const state = {
    token: null,
    user: null,
    conversationId: null,
    socket: null,
    polling: null,
  };

  const $launcher = $('#worknoon-chat-launcher');
  const $panel = $('#worknoon-chat-panel');
  const $close = $('#worknoon-chat-close');
  const $guest = $('#worknoon-chat-guest');
  const $status = $('#worknoon-chat-status');
  const $messages = $('#worknoon-chat-messages');
  const $input = $('#worknoon-chat-input');
  const $send = $('#worknoon-chat-send');

  function setStatus(text, isError) {
    $status.text(text || '').toggleClass('worknoon-chat-status--error', !!isError);
  }

  function ajax(action, data) {
    return $.post(worknoonChat.ajaxUrl, {
      action,
      nonce: worknoonChat.nonce,
      ...data,
    });
  }

  function buildBackendUrl(path) {
    const apiUrl = worknoonChat.apiUrl.replace(/\/$/, '').replace(/\/api$/, '');
    return apiUrl + '/api/' + path;
  }

  async function backendRequest(method, path, body = null) {
    if (!state.token) {
      throw new Error('Missing auth token');
    }

    const url = buildBackendUrl(path);
    const options = {
      method,
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + state.token,
      },
    };

    if (body !== null) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const data = await response.json().catch(() => null);
    if (!response.ok || !data) {
      const message = data?.message || response.statusText || 'Backend request failed';
      throw new Error(message);
    }

    if (!data.success) {
      throw new Error(data.message || 'API request failed');
    }

    return data;
  }

  function escapeHtml(str) {
    return $('<div>').text(str).html();
  }

  function renderMessages(messages) {
    $messages.empty();
    if (!messages || !messages.length) {
      $messages.append('<p class="worknoon-chat-empty">No messages yet.</p>');
      return;
    }

    const myId = state.user?._id;

    messages.forEach((msg) => {
      const senderId = typeof msg.senderId === 'object' ? msg.senderId._id : msg.senderId;
      const isOwn = senderId === myId;
      const $bubble = $('<div>')
        .addClass('worknoon-chat-bubble')
        .addClass(isOwn ? 'worknoon-chat-bubble--own' : 'worknoon-chat-bubble--other')
        .text(msg.content);
      $messages.append($bubble);
    });

    $messages.scrollTop($messages[0].scrollHeight);
  }

  function connectSocket() {
    if (!window.io || !worknoonChat.socketUrl || !state.token || !state.conversationId) return;

    if (state.socket) {
      state.socket.disconnect();
    }

    state.socket = window.io(worknoonChat.socketUrl, {
      auth: { token: state.token },
      transports: ['websocket', 'polling'],
    });

    state.socket.on('connect', () => {
      state.socket.emit('conversation:join', { conversationId: state.conversationId });
    });

    state.socket.on('message:new', (payload) => {
      if (payload.message?.conversationId === state.conversationId) {
        loadMessages();
      }
    });
  }

  async function loadMessages() {
    try {
      const res = await backendRequest('GET', `conversations/${state.conversationId}/messages?limit=50`);
      renderMessages(res.data.messages);
    } catch (err) {
      console.error('Load messages failed', err);
      throw err;
    }
  }

  function enableChat() {
    $input.prop('disabled', false);
    $send.prop('disabled', false);
    $guest.prop('hidden', true);
  }

  async function ensureConversation() {
    const res = await backendRequest('GET', 'conversations');
    if (res.data.conversations?.length) {
      state.conversationId = res.data.conversations[0]._id;
      return res.data.conversations[0];
    }

    const product = worknoonChat.product || {};
    const response = await fetch(worknoonChat.startUrl, {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'X-WP-Nonce': worknoonChat.nonce,
        'X-Worknoon-Token': state.token,
      },
      body: JSON.stringify({ productId: product.id || '' }),
    });

    const startRes = await response.json();
    if (!response.ok || !startRes.success) {
      throw new Error(startRes.message || 'Could not start chat');
    }

    state.conversationId = startRes.data.conversation._id;
    return startRes.data.conversation;
  }

  function initChat() {
    if (!worknoonChat.configured) {
      setStatus('Chat is not configured. Check WP Admin → Settings → Worknoon Chat.', true);
      return;
    }

    setStatus(worknoonChat.i18n.connecting);

    ensureConversation()
      .then(() => loadMessages())
      .then(() => {
        enableChat();
        setStatus('');
        connectSocket();
        if (!state.socket) {
          state.polling = setInterval(loadMessages, 5000);
        }
      })
      .catch((err) => {
        setStatus(err.message || 'Failed to load chat', true);
      });
  }

  async function bridgeGuest() {
    const name = $('#worknoon-guest-name').val().trim();
    const email = $('#worknoon-guest-email').val().trim();
    if (!name || !email) {
      setStatus('Name and email required', true);
      return;
    }
    setStatus(worknoonChat.i18n.connecting);

    try {
      const response = await fetch(worknoonChat.bridgeUrl, {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-WP-Nonce': worknoonChat.nonce,
        },
        body: JSON.stringify({ displayName: name, email }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Could not connect');
      }
      onBridgeSuccess(data);
    } catch (err) {
      console.error('Bridge guest failed', err);
      setStatus(err.message || 'Could not connect', true);
    }
  }

  function onBridgeSuccess(res) {
    if (!res.success) {
      setStatus(res.data?.message || 'Bridge failed', true);
      return;
    }
    state.token = res.data.token;
    state.user = res.data.user;
    initChat();
  }

  async function bridge() {
    if (!worknoonChat.configured) {
      setStatus('Plugin not configured', true);
      return;
    }

    if (worknoonChat.isLoggedIn) {
      setStatus(worknoonChat.i18n.connecting);
      try {
        const response = await fetch(worknoonChat.bridgeUrl, {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-WP-Nonce': worknoonChat.nonce,
          },
          body: JSON.stringify({}),
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Could not connect');
        }
        onBridgeSuccess(data);
      } catch (err) {
        console.error('Bridge current user failed', err);
        setStatus(err.message || 'Could not connect', true);
      }
    } else {
      $guest.prop('hidden', false);
      setStatus('');
    }
  }

  async function sendMessage() {
    const content = $input.val().trim();
    if (!content || !state.conversationId) return;

    $input.val('');
    $send.prop('disabled', true);

    try {
      await backendRequest('POST', `conversations/${state.conversationId}/messages`, {
        content,
        type: 'text',
      });
      await loadMessages();
    } catch (err) {
      console.error('Send message failed', err);
      setStatus(err.message || 'Failed to send message', true);
    } finally {
      $send.prop('disabled', false);
    }
  }

  $launcher.on('click', () => {
    $panel.prop('hidden', false);
    if (!state.token) bridge();
  });

  $close.on('click', () => $panel.prop('hidden', true));
  $('#worknoon-guest-start').on('click', bridgeGuest);
  $send.on('click', sendMessage);
  $input.on('keypress', (e) => {
    if (e.which === 13) {
      e.preventDefault();
      sendMessage();
    }
  });

  if ($panel.closest('.worknoon-chat-root--inline').length) {
    $panel.prop('hidden', false);
    bridge();
  }
})(jQuery);
