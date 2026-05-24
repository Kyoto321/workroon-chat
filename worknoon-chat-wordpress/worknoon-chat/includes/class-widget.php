<?php
defined('ABSPATH') || exit;

class Worknoon_Chat_Widget {

    public static function enqueue_assets(): void {
        if (!self::should_load()) {
            return;
        }

        wp_enqueue_style(
            'worknoon-chat-widget',
            WORKNOON_CHAT_PLUGIN_URL . 'assets/css/widget.css',
            [],
            filemtime(WORKNOON_CHAT_PLUGIN_DIR . 'assets/css/widget.css')
        );

        wp_enqueue_script(
            'socket-io',
            'https://cdn.socket.io/4.7.5/socket.io.min.js',
            [],
            '4.7.5',
            true
        );

        wp_enqueue_script(
            'worknoon-chat-widget',
            WORKNOON_CHAT_PLUGIN_URL . 'assets/js/widget.js',
            ['jquery', 'socket-io'],
            filemtime(WORKNOON_CHAT_PLUGIN_DIR . 'assets/js/widget.js'),
            true
        );

        $config = apply_filters('worknoon_chat_widget_config', [
            'ajaxUrl'      => admin_url('admin-ajax.php'),
            'nonce'        => wp_create_nonce('wp_rest'),
            'apiUrl'       => Worknoon_Chat_Settings::get_api_url(),
            'socketUrl'    => Worknoon_Chat_Settings::get_socket_url(),
            'restUrl'      => rest_url('worknoon-chat/v1/'),
            'bridgeUrl'    => rest_url('worknoon-chat/v1/bridge'),
            'startUrl'     => rest_url('worknoon-chat/v1/start'),
            'isLoggedIn'   => is_user_logged_in(),
            'userEmail'    => is_user_logged_in() ? wp_get_current_user()->user_email : '',
            'userName'     => is_user_logged_in() ? wp_get_current_user()->display_name : '',
            'configured'   => Worknoon_Chat_Settings::is_configured(),
            'i18n'         => [
                'support'       => __('Support Chat', 'worknoon-chat'),
                'placeholder'   => __('Type a message…', 'worknoon-chat'),
                'send'          => __('Send', 'worknoon-chat'),
                'connecting'    => __('Connecting…', 'worknoon-chat'),
                'guestEmail'    => __('Your email', 'worknoon-chat'),
                'guestName'     => __('Your name', 'worknoon-chat'),
                'startChat'     => __('Start chat', 'worknoon-chat'),
                'newChat'       => __('Chat with support', 'worknoon-chat'),
            ],
        ]);

        wp_localize_script('worknoon-chat-widget', 'worknoonChat', $config);
    }

    public static function should_load(): bool {
        return apply_filters('worknoon_chat_load_widget', true);
    }

    public static function render_floating_widget(): void {
        if (!self::should_load()) {
            return;
        }
        include WORKNOON_CHAT_PLUGIN_DIR . 'templates/widget.php';
    }

    public static function render_shortcode($atts = []): string {
        ob_start();
        $inline = true;
        include WORKNOON_CHAT_PLUGIN_DIR . 'templates/widget.php';
        return ob_get_clean();
    }
}
