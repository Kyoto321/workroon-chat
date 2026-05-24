<?php
defined('ABSPATH') || exit;
$inline = $inline ?? false;
?>
<div id="worknoon-chat-root" class="worknoon-chat-root<?php echo $inline ? ' worknoon-chat-root--inline' : ''; ?>">
  <?php if (!$inline) : ?>
  <button type="button" id="worknoon-chat-launcher" class="worknoon-chat-launcher" aria-label="<?php esc_attr_e('Open chat', 'worknoon-chat'); ?>">
    <span class="worknoon-chat-launcher__icon">💬</span>
  </button>
  <?php endif; ?>

  <div id="worknoon-chat-panel" class="worknoon-chat-panel" <?php echo $inline ? '' : 'hidden'; ?>>
    <header class="worknoon-chat-panel__header">
      <strong id="worknoon-chat-title"><?php esc_html_e('Support Chat', 'worknoon-chat'); ?></strong>
      <?php if (!$inline) : ?>
      <button type="button" id="worknoon-chat-close" class="worknoon-chat-panel__close" aria-label="<?php esc_attr_e('Close', 'worknoon-chat'); ?>">×</button>
      <?php endif; ?>
    </header>

    <div id="worknoon-chat-guest" class="worknoon-chat-guest" hidden>
      <p class="worknoon-chat-guest__hint"><?php esc_html_e('Enter your details to start chatting.', 'worknoon-chat'); ?></p>
      <input type="text" id="worknoon-guest-name" placeholder="<?php esc_attr_e('Your name', 'worknoon-chat'); ?>" />
      <input type="email" id="worknoon-guest-email" placeholder="<?php esc_attr_e('Your email', 'worknoon-chat'); ?>" />
      <button type="button" id="worknoon-guest-start" class="worknoon-chat-btn"><?php esc_html_e('Start chat', 'worknoon-chat'); ?></button>
    </div>

    <div id="worknoon-chat-status" class="worknoon-chat-status"></div>

    <div id="worknoon-chat-messages" class="worknoon-chat-panel__messages"></div>

    <footer class="worknoon-chat-panel__footer">
      <input type="text" id="worknoon-chat-input" placeholder="<?php esc_attr_e('Type a message…', 'worknoon-chat'); ?>" disabled />
      <button type="button" id="worknoon-chat-send" class="worknoon-chat-btn worknoon-chat-btn--primary" disabled><?php esc_html_e('Send', 'worknoon-chat'); ?></button>
    </footer>
  </div>
</div>
