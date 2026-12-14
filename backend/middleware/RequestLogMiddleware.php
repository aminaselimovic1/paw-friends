<?php
require_once __DIR__ . '/Logger.php';

// Request logging middleware (Reading 07): writes one INFO line to
// logs/info.log for every request, public or not, also for 404 and 405.
// Registered once in index.php with Flight::before('start', ...), so it runs
// before the routing; middleware on a route group would miss a URL that
// matches no route.
class RequestLogMiddleware
{
    private float $startTime;

    // Runs before Flight looks for a route
    public function before(): void
    {
        $this->startTime = microtime(true);
        // The status is known only at the very end. Our error answers use
        // Flight::jsonHalt(), which ends the script with exit(), so code after
        // the route would never run for them. A shutdown function still does.
        register_shutdown_function([$this, 'after']);
    }

    // Runs when the answer has been sent, e.g.
    // "GET /pets 200 user=- role=guest 35ms"
    public function after(): void
    {
        $ms = (int) round((microtime(true) - $this->startTime) * 1000);
        Logger::info(Logger::requestSummary(Flight::response()->status()) . ' ' . $ms . 'ms');
    }
}
