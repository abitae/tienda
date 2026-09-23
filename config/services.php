<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'mercadopago' => [
        'base_url' => env('MERCADOPAGO_BASE_URL', 'https://api.mercadopago.com'),
        'timeout' => env('MERCADOPAGO_TIMEOUT', 15),
    ],

    'izipay' => [
        'sandbox_token_url' => env('IZIPAY_SANDBOX_TOKEN_URL', 'https://sandbox-api-pw.izipay.pe/security/v1/Token/Generate'),
        'production_token_url' => env('IZIPAY_TOKEN_URL', 'https://api-pw.izipay.pe/security/v1/Token/Generate'),
        'timeout' => env('IZIPAY_TIMEOUT', 15),
    ],

    'culqi' => [
        'base_url' => env('CULQI_BASE_URL', 'https://api.culqi.com/v2'),
        'checkout_script_url' => env('CULQI_CHECKOUT_SCRIPT_URL', 'https://js.culqi.com/checkout-js'),
        'timeout' => env('CULQI_TIMEOUT', 15),
    ],

    'google' => [
        'client_id' => env('GOOGLE_CLIENT_ID'),
        'client_secret' => env('GOOGLE_CLIENT_SECRET'),
        'redirect' => env('GOOGLE_REDIRECT_URI'),
    ],

    'facebook' => [
        'client_id' => env('FACEBOOK_CLIENT_ID'),
        'client_secret' => env('FACEBOOK_CLIENT_SECRET'),
        'redirect' => env('FACEBOOK_REDIRECT_URI'),
    ],

];
