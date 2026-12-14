<?php
// Template for backend/config/config.php, which holds the real settings and
// is not committed (.gitignore). Copy this file to config.php and change the
// values if your MySQL is set up differently.
class Config
{
    public static function DB_HOST(): string { return 'localhost'; }
    public static function DB_NAME(): string { return 'paw_friends'; }
    public static function DB_USER(): string { return 'root'; }
    public static function DB_PASSWORD(): string { return ''; } // XAMPP's MySQL has no password by default

    // Keys for the breed info on the pet details page. Get free keys at
    // https://thedogapi.com and https://thecatapi.com and paste them here.
    public static function DOG_API_KEY(): string { return 'your-dog-api-key'; }
    public static function CAT_API_KEY(): string { return 'your-cat-api-key'; }

    // Login tokens (JWT): the secret signs every token, so anyone who knows it
    // could make a valid token for any user. Use a long random value (HS256
    // needs at least 32 characters) and never commit it. To make one:
    //   php -r "echo bin2hex(random_bytes(32));"
    public static function JWT_SECRET(): string { return 'change-me-to-a-long-random-string-of-at-least-32-characters'; }
    public static function JWT_EXPIRATION(): int { return 60 * 60 * 24; } // 24 hours, in seconds
}
