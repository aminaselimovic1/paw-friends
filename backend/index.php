<?php

// Prevent PHP errors from exposing server paths or sensitive details.
// This must run before any require or require_once statements.
ini_set('display_errors', '0');

// The front controller: .htaccess sends every request here, and FlightPHP
// finds the route that matches the method and the URL.
require __DIR__ . '/vendor/autoload.php';

// Services: Flight::register() makes Flight::shelterService() return one
// ShelterService object, created the first time a route uses it.
require_once __DIR__ . '/services/ShelterService.php';
require_once __DIR__ . '/services/PetService.php';
require_once __DIR__ . '/services/UserService.php';
require_once __DIR__ . '/services/AdoptionApplicationService.php';
require_once __DIR__ . '/services/VetRecordService.php';
require_once __DIR__ . '/services/VaccinationService.php';
require_once __DIR__ . '/services/BreedService.php';
require_once __DIR__ . '/services/AuthService.php';
Flight::register('shelterService', 'ShelterService');
Flight::register('petService', 'PetService');
Flight::register('userService', 'UserService');
Flight::register('adoptionApplicationService', 'AdoptionApplicationService');
Flight::register('vetRecordService', 'VetRecordService');
Flight::register('vaccinationService', 'VaccinationService');
Flight::register('breedService', 'BreedService');
Flight::register('authService', 'AuthService');

// Middleware (Reading 07), registered once here and used by every request
require_once __DIR__ . '/middleware/RequestLogMiddleware.php';
require_once __DIR__ . '/middleware/ErrorMiddleware.php';
// The token and role checks aren't registered here: each routes file puts its
// protected routes in Flight::group(..., [new AuthMiddleware(), new RoleMiddleware([...])]).
require_once __DIR__ . '/middleware/AuthMiddleware.php';
require_once __DIR__ . '/middleware/RoleMiddleware.php';

// Request logging: one line in logs/info.log for every request. before('start')
// runs before Flight looks for a route, so 404 and 405 are logged too.
Flight::before('start', [new RequestLogMiddleware(), 'before']);

// Errors are handled in one place: every exception thrown in a route, a
// service or a DAO goes to ErrorMiddleware::handle() and becomes a JSON answer
// (400, 409, 503 or 500); the details of a 500 go to logs/error.log.
$errorHandler = new ErrorMiddleware();
Flight::map('error', [$errorHandler, 'handle']);
Flight::map('notFound', [$errorHandler, 'notFound']);           // a URL that matches no route
Flight::map('methodNotFound', [$errorHandler, 'methodNotFound']); // e.g. POST on a GET-only route

// Test route: shows that the API is running and answers with JSON
Flight::route('GET /', function () {
    Flight::json(['message' => 'PawFriends API is running']);
});

// Routes, one file per resource
require_once __DIR__ . '/routes/ShelterRoutes.php';
require_once __DIR__ . '/routes/PetRoutes.php';
require_once __DIR__ . '/routes/UserRoutes.php';
require_once __DIR__ . '/routes/AdoptionApplicationRoutes.php';
require_once __DIR__ . '/routes/VetRecordRoutes.php';
require_once __DIR__ . '/routes/VaccinationRoutes.php';
require_once __DIR__ . '/routes/AuthRoutes.php';

Flight::start();
