<?php
header('Content-Type: application/json');

// Stripe Secret Key
$stripe_secret_key = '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';

// Get JSON input
$input = file_get_contents('php://input');
$data = json_decode($input, true);

if (!$data || !isset($data['items'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid request data']);
    exit;
}

// Base URL for success/cancel redirects
$protocol = isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on' ? "https" : "http";
$host = $_SERVER['HTTP_HOST'];
$path = dirname($_SERVER['PHP_SELF']);
// Normalize path for Windows (replace backslashes with forward slashes)
$path = str_replace('\\', '/', $path);
// Remove trailing slash if present to avoid double slashes
$path = rtrim($path, '/');

$base_url = "{$protocol}://{$host}{$path}";

// Prepare line items for Stripe
$line_items = [];
foreach ($data['items'] as $item) {
    // Ensure price is an integer (cents/öre) if needed, but Stripe API takes decimal amount for some currencies or unit_amount in smallest currency unit.
    // For SEK, unit_amount is in öre (100 öre = 1 SEK).
    // The frontend sends price in SEK (e.g., 899). We need to multiply by 100.
    
    $unit_amount = round($item['price'] * 100); 

    // Hide color/size details for inserts
    if (isset($item['productId']) && $item['productId'] === 'inserts') {
        $description = $item['productSubtitle'] ?? '';
    } else {
        $description = "Färg: " . ($item['color'] ?? '-') . ", Storlek: " . ($item['cupSize'] ?? '-');
        if (isset($item['productSubtitle'])) {
            $description = $item['productSubtitle'] . " | " . $description;
        }
    }

    $line_items[] = [
        'price_data' => [
            'currency' => 'sek',
            'product_data' => [
                'name' => $item['productName'],
                'description' => $description,
            ],
            'unit_amount' => $unit_amount,
        ],
        'quantity' => $item['quantity'] ?? 1,
    ];
}

// Prepare Stripe API data
$stripe_data = [
    'payment_method_types' => ['card'],
    'line_items' => $line_items,
    'mode' => 'payment',
    'success_url' => $base_url . '/success.html',
    'cancel_url' => $base_url . '/cancel.html',
];

if (isset($data['customerEmail'])) {
    $stripe_data['customer_email'] = $data['customerEmail'];
}

// Build query string for nested array
function build_stripe_query($data, $prefix = null) {
    $query = [];
    foreach ($data as $key => $value) {
        $k = $prefix ? $prefix . '[' . $key . ']' : $key;
        if (is_array($value)) {
            $query[] = build_stripe_query($value, $k);
        } else {
            $query[] = urlencode($k) . '=' . urlencode($value);
        }
    }
    return implode('&', $query);
}

$query_string = build_stripe_query($stripe_data);

// Make request to Stripe API
$options = [
    'http' => [
        'method'  => 'POST',
        'header'  => "Authorization: Basic " . base64_encode($stripe_secret_key . ':') . "\r\n" .
                     "Content-Type: application/x-www-form-urlencoded\r\n",
        'content' => $query_string,
        'ignore_errors' => true // Fetch content even on failure to see error message
    ]
];

$context  = stream_context_create($options);
$result = file_get_contents('https://api.stripe.com/v1/checkout/sessions', false, $context);
$response = json_decode($result, true);

if (isset($response['error'])) {
    http_response_code(500);
    echo json_encode(['error' => $response['error']['message']]);
} else {
    echo json_encode(['id' => $response['id']]);
}
?>
