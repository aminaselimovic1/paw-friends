<?php
require_once __DIR__ . '/../services/UnauthorizedException.php';
require_once __DIR__ . '/../config/config.php';

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Firebase\JWT\ExpiredException;

// The token check (Reading 07). Flight calls before() before every route of a
// group that has this middleware. It reads the token from the header
// "Authorization: Bearer <token>", verifies it and remembers who the user is:
// after it, a route can ask Flight::get('user')['id'] and ['role'].
// It doesn't answer by itself: it throws UnauthorizedException, the route
// never runs, and ErrorMiddleware answers 401 and writes the error.log line.
class AuthMiddleware
{
    public function before($params)
    {
        Flight::set('user', self::getUserFromToken());
    }

    // Reads the token from the header and checks it. Returns the user in it
    // (id, email, role), or throws UnauthorizedException (401). It's static so
    // the request log can use the same check on public routes
    // (Logger::requestSummary()), instead of a copy of it.
    public static function getUserFromToken(): array
    {
        $token = self::readToken();
        if ($token === null) {
            throw new UnauthorizedException('Missing authentication token.');
        }

        // decode() checks the signature with our secret and the expiry (exp).
        // php-jwt throws different exceptions (also DomainException and
        // InvalidArgumentException, which our error handler would answer as
        // 409 / 400), so every one of them becomes a 401 here.
        try {
            $decoded = JWT::decode($token, new Key(Config::JWT_SECRET(), 'HS256'));
        } catch (ExpiredException $e) {
            throw new UnauthorizedException('Your session has expired. Please log in again.');
        } catch (Exception $e) {
            throw new UnauthorizedException('Invalid authentication token.');
        }

        // the user from the token: id, email, role (AuthService::createToken())
        return (array) $decoded->user;
    }

    // The header looks like "Authorization: Bearer eyJ0eXAi...": the word
    // Bearer, a space, then the token. Returns null if there's no token.
    private static function readToken(): ?string
    {
        $header = Flight::request()->getHeader('Authorization');
        if ($header === '') {
            // some Apache setups pass the header only under this name (.htaccess)
            $header = $_SERVER['REDIRECT_HTTP_AUTHORIZATION'] ?? '';
        }
        if (preg_match('/^Bearer\s+(\S+)$/i', $header, $matches)) {
            return $matches[1];
        }
        return null;
    }
}
