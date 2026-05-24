<?php
defined('ABSPATH') || exit;

class Worknoon_Chat_Ajax {

    public static function register(): void {
        $actions = [
            'worknoon_chat_bridge',
            'worknoon_chat_conversations',
            'worknoon_chat_messages',
            'worknoon_chat_send',
            'worknoon_chat_start',
        ];

        foreach ($actions as $action) {
            add_action('wp_ajax_' . $action, [self::class, str_replace('worknoon_chat_', '', $action)]);
            add_action('wp_ajax_nopriv_' . $action, [self::class, str_replace('worknoon_chat_', '', $action)]);
        }
    }

    private static function verify(): void {
        check_ajax_referer('worknoon_chat_nonce', 'nonce');
    }

    private static function get_token_from_request(): ?string {
        if (!empty($_POST['token'])) {
            return sanitize_text_field(wp_unslash($_POST['token']));
        }
        return Worknoon_Chat_WP_Bridge::get_stored_token();
    }

    public static function bridge(): void {
        self::verify();

        if (!Worknoon_Chat_Settings::is_configured()) {
            wp_send_json_error(['message' => 'Worknoon Chat is not configured'], 500);
        }

        if (is_user_logged_in()) {
            $result = Worknoon_Chat_WP_Bridge::bridge_current_user();
        } else {
            $email = sanitize_email(wp_unslash($_POST['email'] ?? ''));
            $name  = sanitize_text_field(wp_unslash($_POST['displayName'] ?? ''));

            if (!$email || !$name) {
                wp_send_json_error(['message' => 'Email and name required for guests'], 400);
            }

            $result = Worknoon_Chat_WP_Bridge::bridge_guest($email, $name);
        }

        if (empty($result['success'])) {
            wp_send_json_error(['message' => $result['message'] ?? 'Bridge failed'], 400);
        }

        wp_send_json_success($result['data']);
    }

    public static function conversations(): void {
        self::verify();
        $token = self::get_token_from_request();
        if (!$token) {
            wp_send_json_error(['message' => 'Not authenticated'], 401);
        }

        $response = Worknoon_Chat_API_Client::request('GET', 'conversations', null, $token);
        if (empty($response['success'])) {
            wp_send_json_error(['message' => $response['message'] ?? 'Failed'], 400);
        }

        wp_send_json_success($response['data']);
    }

    public static function messages(): void {
        self::verify();
        $token = self::get_token_from_request();
        $conversation_id = sanitize_text_field(wp_unslash($_POST['conversationId'] ?? ''));

        if (!$token || !$conversation_id) {
            wp_send_json_error(['message' => 'Missing parameters'], 400);
        }

        $response = Worknoon_Chat_API_Client::request(
            'GET',
            'conversations/' . $conversation_id . '/messages?limit=50',
            null,
            $token
        );

        if (empty($response['success'])) {
            wp_send_json_error(['message' => $response['message'] ?? 'Failed'], 400);
        }

        wp_send_json_success($response['data']);
    }

    public static function send(): void {
        self::verify();
        $token = self::get_token_from_request();
        $conversation_id = sanitize_text_field(wp_unslash($_POST['conversationId'] ?? ''));
        $content = sanitize_textarea_field(wp_unslash($_POST['content'] ?? ''));

        if (!$token || !$conversation_id || $content === '') {
            wp_send_json_error(['message' => 'Missing parameters'], 400);
        }

        $response = Worknoon_Chat_API_Client::request(
            'POST',
            'conversations/' . $conversation_id . '/messages',
            ['content' => $content, 'type' => 'text'],
            $token
        );

        if (empty($response['success'])) {
            wp_send_json_error(['message' => $response['message'] ?? 'Failed'], 400);
        }

        wp_send_json_success($response['data']);
    }

    public static function start(): void {
        self::verify();
        $token = self::get_token_from_request();

        if (!$token) {
            wp_send_json_error(['message' => 'Not authenticated'], 401);
        }

        $agent = Worknoon_Chat_Settings::resolve_default_agent($token);
        if (!$agent) {
            wp_send_json_error(['message' => 'No support agent available'], 404);
        }

        $subject = Worknoon_Chat_WooCommerce::get_product_subject();

        $response = Worknoon_Chat_API_Client::request('POST', 'conversations', [
            'participantId' => $agent['_id'],
            'subject'       => $subject,
        ], $token);

        if (empty($response['success'])) {
            wp_send_json_error(['message' => $response['message'] ?? 'Failed'], 400);
        }

        $conversation = $response['data']['conversation'];
        $wp_user_id   = is_user_logged_in() ? get_current_user_id() : 0;

        Worknoon_Chat_Session::create_or_update($conversation['_id'], $wp_user_id, [
            Worknoon_Chat_Session::META_PRODUCT_ID => sanitize_text_field(wp_unslash($_POST['productId'] ?? '')),
        ]);

        wp_send_json_success([
            'conversation' => $conversation,
            'agent'        => $agent,
        ]);
    }
}
