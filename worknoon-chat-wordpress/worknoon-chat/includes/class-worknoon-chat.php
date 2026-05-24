<?php
defined('ABSPATH') || exit;

final class Worknoon_Chat {

    private static ?Worknoon_Chat $instance = null;

    public static function instance(): Worknoon_Chat {
        if (null === self::$instance) {
            self::$instance = new self();
        }
        return self::$instance;
    }

    private function __construct() {
        $this->load_dependencies();
        $this->init_hooks();
    }

    private function load_dependencies(): void {
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-settings.php';
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-api-client.php';
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-wp-bridge.php';
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-session.php';
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-cpt-chat-session.php';
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-woocommerce.php';
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-rest-proxy.php';
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-ajax-handler.php';
        require_once WORKNOON_CHAT_PLUGIN_DIR . 'includes/class-widget.php';
    }

    private function init_hooks(): void {
        add_action('init', [Worknoon_Chat_CPT::class, 'register']);
        add_action('admin_menu', [Worknoon_Chat_Settings::class, 'register_menu']);
        add_action('admin_init', [Worknoon_Chat_Settings::class, 'register_settings']);
        add_action('rest_api_init', [Worknoon_Chat_REST_Proxy::class, 'register_routes']);
        add_action('wp_enqueue_scripts', [Worknoon_Chat_Widget::class, 'enqueue_assets']);
        add_action('wp_footer', [Worknoon_Chat_Widget::class, 'render_floating_widget']);
        add_shortcode('worknoon_chat', [Worknoon_Chat_Widget::class, 'render_shortcode']);

        Worknoon_Chat_Ajax::register();
        Worknoon_Chat_WooCommerce::init();
    }
}
