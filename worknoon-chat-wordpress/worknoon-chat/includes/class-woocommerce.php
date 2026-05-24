<?php
defined('ABSPATH') || exit;

/**
 * WooCommerce integration — product context & order sync.
 */
class Worknoon_Chat_WooCommerce {

    public static function init(): void {
        if (!Worknoon_Chat_Settings::is_woocommerce_enabled()) {
            return;
        }

        add_filter('worknoon_chat_widget_config', [self::class, 'add_product_context']);
        add_action('woocommerce_order_status_completed', [self::class, 'on_order_completed'], 10, 1);
    }

    public static function is_active(): bool {
        return class_exists('WooCommerce');
    }

    public static function add_product_context(array $config): array {
        if (!self::is_active() || !is_product()) {
            return $config;
        }

        global $product;
        if (!$product instanceof WC_Product) {
            return $config;
        }

        $config['product'] = [
            'id'   => $product->get_id(),
            'name' => $product->get_name(),
            'url'  => get_permalink($product->get_id()),
        ];

        return $config;
    }

    public static function get_product_subject(): string {
        if (!self::is_active() || !Worknoon_Chat_Settings::is_woocommerce_enabled()) {
            return __('Support request from store', 'worknoon-chat');
        }

        $config = apply_filters('worknoon_chat_widget_config', []);
        if (!empty($config['product']['name'])) {
            return sprintf(
                /* translators: %s: product name */
                __('Question about %s', 'worknoon-chat'),
                $config['product']['name']
            );
        }
        return __('Support request from store', 'worknoon-chat');
    }

    public static function on_order_completed(int $order_id): void {
        if (!self::is_active()) {
            return;
        }

        $order = wc_get_order($order_id);
        if (!$order) {
            return;
        }

        $user_id = $order->get_user_id();
        $bridge  = Worknoon_Chat_WP_Bridge::bridge_current_user();

        if (empty($bridge['success'])) {
            if ($user_id) {
                $wp_user = get_user_by('id', $user_id);
                if ($wp_user) {
                    $bridge = Worknoon_Chat_WP_Bridge::bridge_user([
                        'email'       => $wp_user->user_email,
                        'displayName' => $wp_user->display_name,
                        'wpUserId'    => $user_id,
                        'role'        => 'customer',
                    ]);
                }
            }
        }

        if (empty($bridge['success']) || empty($bridge['data']['token'])) {
            return;
        }

        $token = $bridge['data']['token'];

        $agent = Worknoon_Chat_Settings::resolve_default_agent($token);
        if (!$agent) {
            return;
        }

        $subject = sprintf('Order #%s support', $order->get_order_number());
        $conv    = Worknoon_Chat_API_Client::request('POST', 'conversations', [
            'participantId' => $agent['_id'],
            'subject'       => $subject,
        ], $token);

        if (empty($conv['success']) || empty($conv['data']['conversation']['_id'])) {
            return;
        }

        $conversation_id = $conv['data']['conversation']['_id'];

        Worknoon_Chat_Session::create_or_update($conversation_id, $user_id, [
            Worknoon_Chat_Session::META_ORDER_ID => $order_id,
        ]);

        Worknoon_Chat_API_Client::request('POST', 'conversations/' . $conversation_id . '/messages', [
            'content' => sprintf(
                'WooCommerce order #%s completed. Total: %s',
                $order->get_order_number(),
                $order->get_formatted_order_total()
            ),
            'type'    => 'system',
        ], $token);
    }
}
