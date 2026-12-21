<?php
// Writes one line per entry into backend/logs/ (Reading 07):
//   info.log:  every request, logins and registrations, external API calls
//   error.log: unhandled exceptions, failed logins, 401/403, API failures
// Example: [2026-12-14 16:05:12] INFO GET /pets 200 user=- role=guest 35ms
// Never log passwords, tokens, API keys or request bodies.
require_once __DIR__ . '/AuthMiddleware.php';

class Logger
{
    public static function info(string $message): void
    {
        self::write('info.log', 'INFO', $message);
    }

    public static function error(string $message): void
    {
        self::write('error.log', 'ERROR', $message);
    }

    // The start of a request line, e.g. "GET /pets/3 200 user=7 role=user".
    // The user comes from the token; without a valid token it's
    // "user=- role=guest".
    public static function requestSummary(int $status): string
    {
        $request = Flight::request();
        $user = Flight::get('user') ?? self::getUserForLog();
        $who = $user ? 'user=' . $user['id'] . ' role=' . $user['role'] : 'user=- role=guest';
        return $request->method . ' ' . $request->url . ' ' . $status . ' ' . $who;
    }

    // On a protected route AuthMiddleware has already stored the user with
    // Flight::set('user', ...). Public routes (GET /pets ...) don't run it, so
    // a logged-in user's token would be ignored and the line would say guest.
    // So the log checks the token here with AuthMiddleware's own check. Only
    // for the log line: a missing, expired or invalid token is just a guest,
    // because public routes work without one. Throwable catches every kind of
    // problem, because (like in write()) the log must never break a request.
    private static function getUserForLog(): ?array
    {
        try {
            return AuthMiddleware::getUserFromToken();
        } catch (Throwable $e) {
            return null;
        }
    }

    private static function write(string $file, string $level, string $message): void
    {
        // One entry is always one line, even if a message contains a line break
        $message = str_replace(["\r", "\n"], ' ', $message);
        $line = '[' . date('Y-m-d H:i:s') . '] ' . $level . ' ' . $message . PHP_EOL;

        // FILE_APPEND adds to the end of the file; LOCK_EX stops two requests
        // from writing into the same line at the same time.
        // @: if the file can't be written, Flight would turn the warning into
        // an exception, and a log problem must never break a request. The
        // problem goes to PHP's own error log instead.
        if (@file_put_contents(__DIR__ . '/../logs/' . $file, $line, FILE_APPEND | LOCK_EX) === false) {
            error_log("Logger could not write to logs/$file: $message");
        }
    }
}
