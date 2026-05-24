<?php
defined('ABSPATH') || exit;

/**
 * Links Chat Session CPT posts to backend conversation IDs.
 */
class Worknoon_Chat_Session {

    public const META_CONVERSATION_ID = '_worknoon_conversation_id';
    public const META_ORDER_ID = '_worknoon_wc_order_id';
    public const META_PRODUCT_ID = '_worknoon_wc_product_id';

    public static function create_or_update(
        string $conversation_id,
        int $wp_user_id = 0,
        array $extra_meta = []
    ): int {
        $title = sprintf(
            'Chat Session %s',
            gmdate('Y-m-d H:i')
        );

        $post_id = wp_insert_post([
            'post_type'   => Worknoon_Chat_CPT::POST_TYPE,
            'post_title'  => $title,
            'post_status' => 'publish',
        ]);

        if (is_wp_error($post_id)) {
            return 0;
        }

        update_post_meta($post_id, self::META_CONVERSATION_ID, sanitize_text_field($conversation_id));

        if ($wp_user_id) {
            update_post_meta($post_id, '_worknoon_wp_user_id', $wp_user_id);
        }

        foreach ($extra_meta as $key => $value) {
            update_post_meta($post_id, $key, $value);
        }

        return (int) $post_id;
    }

    public static function find_by_conversation(string $conversation_id): ?WP_Post {
        $posts = get_posts([
            'post_type'      => Worknoon_Chat_CPT::POST_TYPE,
            'posts_per_page' => 1,
            'meta_key'       => self::META_CONVERSATION_ID,
            'meta_value'     => $conversation_id,
        ]);

        return $posts[0] ?? null;
    }
}
