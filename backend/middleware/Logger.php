<?php
// Writes one line per entry into backend/logs/ (Reading 07):
//   info.log:  every request, logins and registrations, external API calls
//   error.log: unhandled exceptions, failed logins, 401/403, API failures
// Example: [2026-12-14 16:05:12] INFO GET /pets 200 user=- role=guest 35ms
// Never log passwords, tokens, API keys or request bodies.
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
    // The user comes from the token (AuthMiddleware stores it with
    // Flight::set('user', ...)); without a token it's "user=- role=guest".
    public static function requestSummary(int $status): string
    {
        $request = Flight::request();
        $user = Flight::get('user');
        $who = $user ? 'user=' . $user['id'] . ' role=' . $user['role'] : 'user=- role=guest';
        return $request->method . ' ' . $request->url . ' ' . $status . ' ' . $who;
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
