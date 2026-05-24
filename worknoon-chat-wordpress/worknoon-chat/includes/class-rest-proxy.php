<?php
defined('ABSPATH') || exit;

class Worknoon_Chat_REST_Proxy {

    public static function register_routes(): void {
        register_rest_route('worknoon-chat/v1', '/health', [
            'methods'             => 'GET',
            'callback'            => [self::class, 'health'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route('worknoon-chat/v1', '/config', [
            'methods'             => 'GET',
            'callback'            => [self::class, 'config'],
            'permission_callback' => '__return_true',
        ]);

        register_rest_route('worknoon-chat/v1', '/bridge', [
            'methods'             => 'POST',
            'callback'            => [self::class, 'bridge'],
            'permission_callback' => [self::class, 'bridge_permissions'],
        ]);

        register_rest_route('worknoon-chat/v1', '/start', [
            'methods'             => 'POST',
            'callback'            => [self::class, 'start'],
            'permission_callback' => [self::class, 'bridge_permissions'],
        ]);
    }

    public static function bridge_permissions(WP_REST_Request $request): bool {
        // Allow when a valid WP REST nonce is provided.
        $nonce = $request->get_header('x-wp-nonce');
        if (!empty($nonce) && wp_verify_nonce($nonce, 'wp_rest') !== false) {
            return true;
        }

        // Allow server-to-server requests that present the configured bridge secret.
        $header_secret = $request->get_header('x-wp-bridge-secret');
        $configured = Worknoon_Chat_Settings::get_bridge_secret();
        if (!empty($header_secret) && !empty($configured) && hash_equals((string) $configured, (string) $header_secret)) {
            return true;
        }

        return false;
    }

    public static function bridge(WP_REST_Request $request): WP_REST_Response {
        if (!Worknoon_Chat_Settings::is_configured()) {
            return new WP_REST_Response(['success' => false, 'message' => 'Plugin not configured'], 500);
        }

        $body = $request->get_json_params();
        $email = isset($body['email']) ? sanitize_email($body['email']) : '';
        $displayName = isset($body['displayName']) ? sanitize_text_field($body['displayName']) : '';

        if (is_user_logged_in()) {
            $result = Worknoon_Chat_WP_Bridge::bridge_current_user();
        } else {
            if (!$email || !$displayName) {
                return new WP_REST_Response(['success' => false, 'message' => 'Email and name required for guests'], 400);
            }
            $result = Worknoon_Chat_WP_Bridge::bridge_guest($email, $displayName);
        }

        return new WP_REST_Response($result, $result['success'] ? 200 : 400);
    }

    public static function start(WP_REST_Request $request): WP_REST_Response {
        if (!Worknoon_Chat_Settings::is_configured()) {
            return new WP_REST_Response(['success' => false, 'message' => 'Plugin not configured'], 500);
        }

        $body = $request->get_json_params();
        $productId = isset($body['productId']) ? sanitize_text_field($body['productId']) : '';
        $token = $request->get_header('x-worknoon-token');

        if (empty($token)) {
            return new WP_REST_Response(['success' => false, 'message' => 'Missing customer token'], 401);
        }

        $agent = Worknoon_Chat_Settings::resolve_default_agent($token);
        if (!$agent) {
            return new WP_REST_Response(['success' => false, 'message' => 'No support agent available'], 404);
        }

        $response = Worknoon_Chat_API_Client::request('POST', 'conversations', [
            'participantId' => $agent['_id'],
            'subject'       => $productId,
        ], $token);

        return new WP_REST_Response($response, $response['success'] ? 200 : 400);
    }
    public static function health(WP_REST_Request $request): WP_REST_Response {
        $api_health = Worknoon_Chat_API_Client::request('GET', 'health');

        return new WP_REST_Response([
            'success'    => true,
            'plugin'     => 'worknoon-chat',
            'version'    => WORKNOON_CHAT_VERSION,
            'configured' => Worknoon_Chat_Settings::is_configured(),
            'api'        => $api_health,
        ], 200);
    }

    public static function config(WP_REST_Request $request): WP_REST_Response {
        return new WP_REST_Response([
            'success' => true,
            'data'    => [
                'apiUrl'    => Worknoon_Chat_Settings::get_api_url(),
                'socketUrl' => Worknoon_Chat_Settings::get_socket_url(),
                'woocommerce' => Worknoon_Chat_WooCommerce::is_active(),
            ],
        ], 200);
    }
}
