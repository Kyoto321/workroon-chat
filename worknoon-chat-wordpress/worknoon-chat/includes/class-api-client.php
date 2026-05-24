<?php
defined('ABSPATH') || exit;

/**
 * HTTP client for the Worknoon Node.js API.
 */
class Worknoon_Chat_API_Client {

    public static function request(string $method, string $path, ?array $body = null, ?string $token = null): array {
        $url = trailingslashit(Worknoon_Chat_Settings::get_api_url()) . ltrim($path, '/');

        $args = [
            'method'  => $method,
            'timeout' => 20,
            'headers' => [
                'Content-Type' => 'application/json',
                'Accept'       => 'application/json',
            ],
        ];

        if ($token) {
            $args['headers']['Authorization'] = 'Bearer ' . $token;
        }

        if ($body !== null) {
            $args['body'] = wp_json_encode($body);
        }

        $response = wp_remote_request($url, $args);

        if (is_wp_error($response)) {
            return [
                'success' => false,
                'message' => $response->get_error_message(),
            ];
        }

        $code = wp_remote_retrieve_response_code($response);
        $raw  = wp_remote_retrieve_body($response);
        $data = json_decode($raw, true);

        if (!is_array($data)) {
            return [
                'success' => false,
                'message' => 'Invalid API response',
                'status'  => $code,
            ];
        }

        if ($code >= 400) {
            $data['success'] = false;
            $data['status']  = $code;
            if (empty($data['message'])) {
                $data['message'] = 'API request failed';
            }
        }

        return $data;
    }

    public static function wp_bridge(array $payload): array {
        $url = trailingslashit(Worknoon_Chat_Settings::get_api_url()) . 'auth/wp-bridge';

        $response = wp_remote_post($url, [
            'timeout' => 20,
            'headers' => [
                'Content-Type'       => 'application/json',
                'Accept'             => 'application/json',
                'X-WP-Bridge-Secret' => Worknoon_Chat_Settings::get_bridge_secret(),
            ],
            'body' => wp_json_encode($payload),
        ]);

        if (is_wp_error($response)) {
            return ['success' => false, 'message' => $response->get_error_message()];
        }

        $data = json_decode(wp_remote_retrieve_body($response), true);
        return is_array($data) ? $data : ['success' => false, 'message' => 'Invalid response'];
    }
}
