<?php
defined('ABSPATH') || exit;

/**
 * Maps WordPress users/guests to Worknoon Chat API accounts.
 */
class Worknoon_Chat_WP_Bridge {

    public const META_TOKEN = 'worknoon_chat_token';
    public const META_USER_ID = 'worknoon_chat_user_id';

    public static function get_context_user(): array {
        if (is_user_logged_in()) {
            $wp_user = wp_get_current_user();
            return [
                'email'       => $wp_user->user_email,
                'displayName' => $wp_user->display_name ?: $wp_user->user_login,
                'wpUserId'    => $wp_user->ID,
                'role'        => 'customer',
            ];
        }

        return [];
    }

    public static function bridge_guest(string $email, string $display_name): array {
        return self::bridge_user([
            'email'       => sanitize_email($email),
            'displayName' => sanitize_text_field($display_name),
            'wpUserId'    => 'guest_' . md5($email),
            'role'        => 'customer',
        ]);
    }

    public static function bridge_current_user(): array {
        $context = self::get_context_user();
        if (empty($context['email'])) {
            return ['success' => false, 'message' => 'Not logged in'];
        }
        return self::bridge_user($context);
    }

    public static function bridge_user(array $payload): array {
        if (!Worknoon_Chat_Settings::is_configured()) {
            return ['success' => false, 'message' => 'Plugin not configured'];
        }

        $response = Worknoon_Chat_API_Client::wp_bridge($payload);

        if (empty($response['success']) || empty($response['data']['token'])) {
            return $response;
        }

        if (is_user_logged_in()) {
            $user_id = get_current_user_id();
            update_user_meta($user_id, self::META_TOKEN, $response['data']['token']);
            update_user_meta($user_id, self::META_USER_ID, $response['data']['user']['_id'] ?? '');
        }

        return $response;
    }

    public static function get_stored_token(): ?string {
        if (!is_user_logged_in()) {
            return null;
        }
        $token = get_user_meta(get_current_user_id(), self::META_TOKEN, true);
        return $token ? (string) $token : null;
    }
}
