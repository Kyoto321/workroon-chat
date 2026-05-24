<?php
/**
 * Plugin Name:       Worknoon Chat
 * Plugin URI:        https://github.com/your-org/worknoon-chat-wordpress
 * Description:       Floating real-time chat widget integrated with Worknoon Chat API.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      8.0
 * Author:            Worknoon Assessment
 * License:           GPL v2 or later
 * Text Domain:       worknoon-chat
 */

defined('ABSPATH') || exit;

define('WORKNOON_CHAT_VERSION', '1.0.0');
define('WORKNOON_CHAT_PLUGIN_FILE', __FILE__);
define('WORKNOON_CHAT_PLUGIN_DIR', plugin_dir_path(__FILE__));
define('WORKNOON_CHAT_PLUGIN_URL', plugin_dir_url(__FILE__));

require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-worknoon-chat.php';

function worknoon_chat(): Worknoon_Chat {
    return Worknoon_Chat::instance();
}

worknoon_chat();
