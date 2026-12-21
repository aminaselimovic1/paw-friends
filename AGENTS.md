# AGENTS.md

## Project
PawFriends: a pet adoption and veterinary record system. Shelters list pets, users browse them and apply to adopt, and every pet has a health history of vet records and vaccinations.
Roles: admin (manages users, shelters and pets; approves, rejects or deletes adoption applications; sees, edits and deletes all health records, but doesn't add them), vet (writes vet records and vaccinations, and edits or deletes the ones they wrote), user (browses pets, applies to adopt).
Entities: users, shelters, pets, adoption_applications, vet_records, vaccinations.
External API: TheDogAPI / TheCatAPI. The pet details view shows breed info (temperament, life span, origin, photo); the pet's species decides which API is called.

## Technology stack
- Frontend: HTML, CSS, JavaScript, jQuery, Bootstrap 5, Bootstrap Icons, Leaflet with OpenStreetMap (the map on shelter details), single-page application (SPA)
- Backend: PHP 8.2+ with FlightPHP 3 (REST API, installed with Composer), PDO, MySQL
- Authentication: JWT with firebase/php-jwt (HS256; JWT_SECRET() and JWT_EXPIRATION() in config.php). API documentation: OpenAPI 3.0 with swagger-php (PHP 8 attributes) and Swagger UI
- Local server: XAMPP

## Folder structure
- frontend/:
  - index.html (the SPA shell), css/, views/ (one HTML file per view), assets/ (images, icons)
  - utils/api.js (the shared AJAX helper: API_BASE_URL, the token in localStorage, apiRequest(), loadPageData())
  - services/ (one xxx-service.js per entity, plus auth-service.js: the only files that call the backend)
  - js/ (router.js, roles.js, auth.js and one script per page)
- backend/:
  - index.php (the front controller: registers the services, the middleware, the error handler and the route files) and .htaccess (sends every request that isn't a real file to index.php, and passes the Authorization header to PHP)
  - composer.json and composer.lock (committed); vendor/ (not committed, created by composer install)
  - routes/ (one XRoutes.php per resource, plus AuthRoutes.php), services/ (BaseService.php, one service per entity, AuthService.php for register/login/tokens, BreedService.php for the external API, and ExternalApiException.php, UnauthorizedException.php, ForbiddenException.php), dao/ (Database.php, BaseDao.php and one DAO per table)
  - middleware/ (AuthMiddleware.php, RoleMiddleware.php, RequestLogMiddleware.php, ErrorMiddleware.php, Logger.php)
  - public/v1/docs/ (the OpenAPI documentation: doc_setup.php with the API info, the schemas and the bearerAuth scheme, paths/ with one XPaths.php per routes file, swagger.php, and index.html = Swagger UI)
  - config/, logs/ (info.log and error.log; not committed), database/ (pawfriends.sql: the schema and sample data), test-dao.php (a manual test of the DAOs, run from the terminal; delete it before deploying in Milestone 5)
- docs/: AI_LOG.md and other documentation

## Frontend rules
- Each view is in its own file in frontend/views/.
- Use Bootstrap 5 classes; avoid inline styles. Custom CSS goes in frontend/css/.
- Every view must work on mobile (responsive layout).
- Only the service files in frontend/services/ call the backend, always through apiRequest() in frontend/utils/api.js (it adds the Authorization: Bearer header). Views and page scripts never contain AJAX calls.
- All data comes from the REST API; no sample data in the frontend. Page scripts load their data with loadPageData() and send forms with sendForm() (js/auth.js), which shows the backend's error message in the form.
- The role comes from the token (getRole() in js/roles.js). Hiding links and buttons by role is only for convenience; the backend checks every request.
- A 401 on a request that sent a token means the token is invalid: apiRequest() logs out and opens the login page. So a wrong value in a form (e.g. the current password) must answer 400, not 401.

## Backend rules
- Requests go: route -> middleware -> service -> DAO -> database.
- Only services call DAO classes. Routes never call DAO classes directly.
- All SQL is in DAO classes and uses PDO prepared statements. Every DAO extends BaseDao.
- The PDO connection is opened only in Database::getConnection().
- Routes return JSON with correct HTTP status codes (200, 201, 400, 401, 403, 404, 405, 409, 500, 503).
- A route only reads the input, calls one service method and answers with Flight::json(). Business rules belong in services.
- Services validate every input and pass only allowed fields to the DAO (an allow-list). The API never returns password_hash.
- Services and middleware report problems with exceptions, and ErrorMiddleware (registered with Flight::map('error') in index.php) turns them into answers: InvalidArgumentException -> 400, UnauthorizedException -> 401, ForbiddenException -> 403, DomainException (a broken business rule) -> 409, ExternalApiException -> 503, anything else -> 500 with a general message (the details go to logs/error.log).
- Protected routes: in each routes file, the public routes come first, then the protected ones in groups: Flight::group('', ..., [new AuthMiddleware()]) for routes that any logged-in account may use (their ownership checks are in the services), and Flight::group('', ..., [new AuthMiddleware(), new RoleMiddleware([...])]) for routes that need a role. The one exception: GET /auth/me uses ->addMiddleware(new AuthMiddleware()), as in Reading 07. AuthMiddleware checks the Bearer token (401) and stores the user with Flight::set('user', ...); RoleMiddleware checks the role (403).
- Ids of the acting user (an application's user_id, vet_id, reviewed_by) come from the token (Flight::get('user')), never from the request body. Checks that need the item ("your own account", "only the vet who wrote it, or an admin") are in the services and throw ForbiddenException. An admin's edit of a health record keeps the vet who wrote it.
- Logging: Logger writes one line per entry to logs/info.log (every request via RequestLogMiddleware, with the user from the token, also on public routes through AuthMiddleware::getUserFromToken(); logins, registrations, password changes, breed API calls) and logs/error.log (401, 403, 500 details, failed logins, API failures). Never log passwords, tokens, API keys or request bodies.
- Every route is documented in public/v1/docs/paths/ (one method per route, in the XPaths.php of its routes file), in the same change as the route. Public routes have security: [] and protected routes list 401 (and 403 when a role or owner is checked).
- Libraries must run on PHP 8.2 (XAMPP's version): run Composer with the PHP that runs the app.
- Middleware is registered in Flight and reused, never copied into individual routes.
- External API calls happen in a service, with a timeout; failures are written to the error log and return a user-friendly message.
- Error responses never expose stack traces, SQL queries or file paths.

## Conventions
- PHP classes: PascalCase (PetService, PetDao). Files are named after the class.
- JavaScript and PHP variables: camelCase. Database tables and columns: snake_case, table names plural.
- View files: kebab-case (pet-details.html). REST routes: plural nouns in kebab-case (/pets, /adoption-applications/{id}).

## Rules for AI assistants
- Do not add new libraries or frameworks without asking me first.
- Do not change the database schema without asking me first.
- Never put passwords, keys or secrets in code; they belong in backend/config/config.php, which is not committed. Update config.example.php instead.
- Do not edit files in backend/logs/.
- Change only what the task asks for; do not "improve" other files or code.
- Keep code simple and readable.
- Make small changes and explain what you changed and why.
- Do not commit, push or merge unless I ask. Never merge a milestone branch into main.
