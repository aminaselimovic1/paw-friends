<?php
require_once __DIR__ . '/Logger.php';
require_once __DIR__ . '/../services/ExternalApiException.php';
require_once __DIR__ . '/../services/UnauthorizedException.php';
require_once __DIR__ . '/../services/ForbiddenException.php';

// Error handling middleware (Reading 07): every exception thrown in a route,
// a service, a DAO or a middleware ends up in handle() and becomes a JSON
// answer. Registered once in index.php with Flight::map('error', ...).
// The client never sees a stack trace, SQL or a file path; the details of a
// 500 go to logs/error.log.
class ErrorMiddleware
{
    // jsonHalt(), not json(): after an exception Flight no longer sends the
    // response by itself, so json() would answer 200 with an empty body.
    public function handle(Throwable $e): void
    {
        // invalid input, e.g. a missing name (the message is safe to show)
        if ($e instanceof InvalidArgumentException) {
            Flight::jsonHalt(['error' => $e->getMessage()], 400);
            return;
        }
        // a broken business rule, e.g. the email is already taken
        if ($e instanceof DomainException) {
            Flight::jsonHalt(['error' => $e->getMessage()], 409);
            return;
        }
        // not logged in: a wrong email or password, or a missing, invalid or
        // expired token (AuthMiddleware). Every 401 goes to error.log, e.g.
        // "POST /auth/login 401 user=- role=guest Invalid email or password."
        if ($e instanceof UnauthorizedException) {
            Logger::error(Logger::requestSummary(401) . ' ' . $e->getMessage());
            Flight::jsonHalt(['error' => $e->getMessage()], 401);
            return;
        }
        // logged in, but not allowed: the wrong role (RoleMiddleware) or
        // someone else's item (the services). Every 403 goes to error.log, e.g.
        // "DELETE /shelters/1 403 user=3 role=user Only admin accounts can do this."
        if ($e instanceof ForbiddenException) {
            Logger::error(Logger::requestSummary(403) . ' ' . $e->getMessage());
            Flight::jsonHalt(['error' => $e->getMessage()], 403);
            return;
        }
        // the external API (breed info) failed: BreedService already wrote the
        // details to error.log, and the message is a friendly one
        if ($e instanceof ExternalApiException) {
            Flight::jsonHalt(['error' => $e->getMessage()], 503);
            return;
        }
        // anything else (a database error, a bug): the details go to
        // error.log, e.g. "POST /pets 500 user=3 role=admin PDOException:
        // SQLSTATE[...] (PetDao.php:42)", and the client gets a general message
        Logger::error(Logger::requestSummary(500) . ' ' . get_class($e) . ': ' . $e->getMessage()
            . ' (' . basename($e->getFile()) . ':' . $e->getLine() . ')');
        Flight::jsonHalt(['error' => 'Something went wrong on the server'], 500);
    }

    // A URL that matches no route
    public function notFound(): void
    {
        Flight::json(['error' => 'Route not found'], 404);
    }

    // The URL exists, but not with this method (e.g. POST on a GET-only route)
    public function methodNotFound(): void
    {
        Flight::json(['error' => 'Method not allowed'], 405);
    }
}
