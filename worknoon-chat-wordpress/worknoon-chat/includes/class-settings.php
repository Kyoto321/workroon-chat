<?php
defined('ABSPATH') || exit;

class Worknoon_Chat_Settings {

    public const OPTION_API_URL = 'worknoon_chat_api_url';
    public const OPTION_SOCKET_URL = 'worknoon_chat_socket_url';
    public const OPTION_BRIDGE_SECRET = 'worknoon_chat_bridge_secret';
    public const OPTION_AGENT_EMAIL = 'worknoon_chat_agent_email';
    public const OPTION_ENABLE_WC = 'worknoon_chat_enable_woocommerce';

    public static function register_menu(): void {
        add_options_page(
            __('Worknoon Chat', 'worknoon-chat'),
            __('Worknoon Chat', 'worknoon-chat'),
            'manage_options',
            'worknoon-chat',
            [self::class, 'render_page']
        );
    }

    public static function register_settings(): void {
        register_setting('worknoon_chat', self::OPTION_API_URL, [
            'type'              => 'string',
            'sanitize_callback' => 'esc_url_raw',
            'default'           => 'http://localhost:5000/api',
        ]);

        register_setting('worknoon_chat', self::OPTION_SOCKET_URL, [
            'type'              => 'string',
            'sanitize_callback' => 'esc_url_raw',
            'default'           => 'http://localhost:5000',
        ]);

        register_setting('worknoon_chat', self::OPTION_BRIDGE_SECRET, [
            'type'              => 'string',
            'sanitize_callback' => 'sanitize_text_field',
        ]);

        register_setting('worknoon_chat', self::OPTION_AGENT_EMAIL, [
            'type'              => 'string',
            'sanitize_callback' => 'sanitize_email',
            'default'           => 'agent@demo.com',
        ]);

        register_setting('worknoon_chat', self::OPTION_ENABLE_WC, [
            'type'              => 'string',
            'sanitize_callback' => static function ($v) {
                return $v === '1' ? '1' : '0';
            },
            'default'           => '1',
        ]);

        add_settings_section('worknoon_chat_main', __('API Connection', 'worknoon-chat'), '__return_false', 'worknoon_chat');

        add_settings_field(self::OPTION_API_URL, __('Backend API URL', 'worknoon-chat'), [self::class, 'render_api_url_field'], 'worknoon_chat', 'worknoon_chat_main');
        add_settings_field(self::OPTION_SOCKET_URL, __('Socket.IO URL', 'worknoon-chat'), [self::class, 'render_socket_url_field'], 'worknoon_chat', 'worknoon_chat_main');
        add_settings_field(self::OPTION_BRIDGE_SECRET, __('Bridge Secret', 'worknoon-chat'), [self::class, 'render_bridge_secret_field'], 'worknoon_chat', 'worknoon_chat_main');
        add_settings_field(self::OPTION_AGENT_EMAIL, __('Default agent email', 'worknoon-chat'), [self::class, 'render_agent_email_field'], 'worknoon_chat', 'worknoon_chat_main');
        add_settings_field(self::OPTION_ENABLE_WC, __('WooCommerce integration', 'worknoon-chat'), [self::class, 'render_wc_field'], 'worknoon_chat', 'worknoon_chat_main');
    }

    public static function render_api_url_field(): void {
        printf('<input type="url" name="%1$s" value="%2$s" class="regular-text" />', esc_attr(self::OPTION_API_URL), esc_attr(self::get_api_url()));
        echo '<p class="description">' . esc_html__('e.g. http://localhost:5000/api', 'worknoon-chat') . '</p>';
    }

    public static function render_socket_url_field(): void {
        printf('<input type="url" name="%1$s" value="%2$s" class="regular-text" />', esc_attr(self::OPTION_SOCKET_URL), esc_attr(self::get_socket_url()));
    }

    public static function render_bridge_secret_field(): void {
        printf('<input type="password" name="%1$s" value="%2$s" class="regular-text" autocomplete="off" />', esc_attr(self::OPTION_BRIDGE_SECRET), esc_attr(self::get_bridge_secret()));
        echo '<p class="description">' . esc_html__('Must match WP_BRIDGE_SECRET in backend .env (min 16 chars).', 'worknoon-chat') . '</p>';
    }

    public static function render_agent_email_field(): void {
        printf('<input type="email" name="%1$s" value="%2$s" class="regular-text" />', esc_attr(self::OPTION_AGENT_EMAIL), esc_attr(self::get_agent_email()));
    }

    public static function render_wc_field(): void {
        $checked = self::is_woocommerce_enabled() ? 'checked' : '';
        printf(
            '<label><input type="checkbox" name="%1$s" value="1" %2$s /> %3$s</label>',
            esc_attr(self::OPTION_ENABLE_WC),
            $checked,
            esc_html__('Enable product context & order sync', 'worknoon-chat')
        );
    }

    public static function render_page(): void {
        if (!current_user_can('manage_options')) {
            return;
        }
        ?>
        <div class="wrap">
            <h1><?php esc_html_e('Worknoon Chat Settings', 'worknoon-chat'); ?></h1>
            <form method="post" action="options.php">
                <?php
                settings_fields('worknoon_chat');
                do_settings_sections('worknoon_chat');
                submit_button();
                ?>
            </form>
        </div>
        <?php
    }

    public static function get_api_url(): string {
        return (string) get_option(self::OPTION_API_URL, 'http://localhost:5000/api');
    }

    public static function get_socket_url(): string {
        return (string) get_option(self::OPTION_SOCKET_URL, 'http://localhost:5000');
    }

    public static function get_bridge_secret(): string {
        return (string) get_option(self::OPTION_BRIDGE_SECRET, '');
    }

    public static function get_agent_email(): string {
        return (string) get_option(self::OPTION_AGENT_EMAIL, 'agent@demo.com');
    }

    public static function is_woocommerce_enabled(): bool {
        return get_option(self::OPTION_ENABLE_WC, '1') === '1';
    }

    public static function is_configured(): bool {
        return self::get_api_url() !== '' && strlen(self::get_bridge_secret()) >= 16;
    }

    public static function resolve_default_agent(string $customer_token): ?array {
        $email = self::get_agent_email();
        $roles = ['agent', 'designer', 'merchant'];

        foreach ($roles as $role) {
            $contacts = Worknoon_Chat_API_Client::request('GET', 'users/contacts?role=' . rawurlencode($role), null, $customer_token);
            if (empty($contacts['success']) || empty($contacts['data']['users'])) {
                continue;
            }

            foreach ($contacts['data']['users'] as $user) {
                if ($email && strcasecmp($user['email'], $email) === 0) {
                    return $user;
                }
            }

            return $contacts['data']['users'][0];
        }

        return null;
    }
}
