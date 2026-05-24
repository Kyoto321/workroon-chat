<?php
defined('ABSPATH') || exit;

/**
 * Custom Post Type: Chat Session (assessment requirement).
 */
class Worknoon_Chat_CPT {

    public const POST_TYPE = 'chat_session';

    public static function register(): void {
        add_action('add_meta_boxes', [self::class, 'add_meta_boxes']);
        add_filter('manage_' . self::POST_TYPE . '_posts_columns', [self::class, 'columns']);
        add_action('manage_' . self::POST_TYPE . '_posts_custom_column', [self::class, 'column_content'], 10, 2);

        register_post_type(self::POST_TYPE, [
            'labels' => [
                'name'          => __('Chat Sessions', 'worknoon-chat'),
                'singular_name' => __('Chat Session', 'worknoon-chat'),
            ],
            'public'       => false,
            'show_ui'      => true,
            'show_in_menu' => true,
            'menu_icon'    => 'dashicons-format-chat',
            'supports'     => ['title', 'custom-fields'],
            'capability_type' => 'post',
            'map_meta_cap'    => true,
        ]);
    }

    public static function add_meta_boxes(): void {
        add_meta_box(
            'worknoon_chat_session_meta',
            __('Session details', 'worknoon-chat'),
            [self::class, 'render_meta_box'],
            self::POST_TYPE,
            'side'
        );
    }

    public static function render_meta_box(WP_Post $post): void {
        $conversation_id = get_post_meta($post->ID, Worknoon_Chat_Session::META_CONVERSATION_ID, true);
        $order_id        = get_post_meta($post->ID, Worknoon_Chat_Session::META_ORDER_ID, true);
        echo '<p><strong>' . esc_html__('Conversation ID', 'worknoon-chat') . ':</strong><br>' . esc_html($conversation_id ?: '—') . '</p>';
        if ($order_id) {
            echo '<p><strong>' . esc_html__('WooCommerce Order', 'worknoon-chat') . ':</strong><br>#' . esc_html($order_id) . '</p>';
        }
    }

    public static function columns(array $columns): array {
        $columns['conversation_id'] = __('Conversation', 'worknoon-chat');
        return $columns;
    }

    public static function column_content(string $column, int $post_id): void {
        if ($column === 'conversation_id') {
            echo esc_html(get_post_meta($post_id, Worknoon_Chat_Session::META_CONVERSATION_ID, true) ?: '—');
        }
    }
}
