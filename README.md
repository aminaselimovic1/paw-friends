# PawFriends

PawFriends is a pet adoption and veterinary record system. Shelters list their pets, users browse them and apply to adopt, and every pet has a health history of vet records and vaccinations.

Course project for IT 2001 Web Programming (IBU).

> **Current state: Milestone 4.** The frontend is a single-page application connected to the REST API (FlightPHP): every page loads its data from the API. Forms that support backend operations use the shared AJAX helper. The contact form is a frontend-only demonstration that validates input but does not transmit or store messages. Login and registration use JWT, middleware checks the token and the role on every protected route, and every request is written to a log file. The backend has a service for each entity, the breed info from TheDogAPI / TheCatAPI, and OpenAPI documentation with a Swagger page. Deployment comes in Milestone 5.

## Roles

| Role | What they can do |
|---|---|
| **User** | browses pets and shelters, applies to adopt, follows their applications |
| **Vet** | writes vet records and vaccinations for pets (and edits or deletes their own), sees follow-ups that are due |
| **Admin** | manages users, shelters and pets, approves, rejects or deletes adoption applications, edits or deletes any health record |

Guests (not logged in) can browse pets and shelters, and can log in or register.

## Entities

| Table | Description |
|---|---|
| `users` | everyone who logs in; the `role` column is `user`, `vet` or `admin` |
| `shelters` | animal shelters; one shelter has many pets |
| `pets` | dogs and cats; each pet belongs to one shelter |
| `adoption_applications` | a user's application to adopt a pet, reviewed by an admin |
| `vet_records` | a vet's visit notes for a pet (reason, diagnosis, treatment) |
| `vaccinations` | vaccines given to a pet by a vet, with the next due date |

See [docs/ERD.md](docs/ERD.md) for the relationships between these tables.

## External API

The pet details page shows breed information (temperament, life span, origin, photo) from [TheDogAPI](https://thedogapi.com) for dogs or [TheCatAPI](https://thecatapi.com) for cats. The pet's species decides which API is called, and the pet's `breed_api_id` says which breed.

- **Backend (done in Milestone 3):** `GET /pets/{id}/breed-info`, in `backend/services/BreedService.php`. It calls the API with a timeout (5 seconds) and the API key from `config.php`. If the API is unavailable, the endpoint answers `503` with a friendly message, the details are written to the error log, and the rest of the app keeps working. A pet without breed info (e.g. a mixed breed) gets `"breed": null`.
- **Frontend (done in Milestone 4):** the "About the breed" card on the pet details page shows this data. If the API is unavailable, the card shows the friendly message instead.

## Technology stack

- **Frontend:** HTML, CSS, JavaScript, jQuery, Bootstrap 5, Bootstrap Icons, Leaflet with OpenStreetMap (the map on shelter details)
- **Backend:** PHP 8.2+, PDO and MySQL; FlightPHP 3 for the REST API, installed with Composer
- **Authentication:** JWT with [firebase/php-jwt](https://github.com/firebase/php-jwt) (tokens signed with HS256, valid for 24 hours); passwords are stored with `password_hash()`
- **API documentation:** OpenAPI 3.0, written with swagger-php (PHP 8 attributes) and shown with Swagger UI
- **Local server:** XAMPP

## Project structure

```
paw-friends/
├── AGENTS.md          rules for AI coding assistants
├── docs/
│   ├── AI_LOG.md      how AI was used in each milestone
│   └── ERD.md         the database design (Entity-Relationship Diagram)
├── backend/
│   ├── index.php      the API's entry point: services, middleware, error handling, routes
│   ├── .htaccess      sends every API request to index.php and passes the Authorization header to PHP
│   ├── composer.json  the libraries (FlightPHP, swagger-php, firebase/php-jwt); composer.lock has the exact versions
│   ├── vendor/        the installed libraries (not in Git; created by composer install)
│   ├── routes/        one routes file per resource, e.g. PetRoutes.php, AuthRoutes.php
│   ├── services/      BaseService.php, one service per entity, AuthService.php (register, login, tokens),
│   │                  BreedService.php (the external API) and the exceptions that become 401, 403 and 503
│   ├── middleware/    AuthMiddleware (the token), RoleMiddleware (the role), RequestLogMiddleware,
│   │                  ErrorMiddleware (exceptions → JSON answers) and Logger
│   ├── dao/           Database.php (the connection), BaseDao.php and one DAO per table
│   ├── public/v1/docs/  the OpenAPI documentation and the Swagger page
│   ├── database/      pawfriends.sql: the tables and the sample data
│   ├── config/        config.example.php, the template for config.php
│   ├── logs/          info.log and error.log (not in Git; see Logs below)
│   └── test-dao.php   a manual test of the DAOs
└── frontend/
    ├── index.html     the SPA shell: navbar, footer, and <main> where views load
    ├── css/           style.css
    ├── utils/         api.js: the shared AJAX helper that sends the login token
    ├── services/      one file per entity that calls the API, e.g. pet-service.js
    ├── js/            router, role handling, and one script per page
    ├── views/         one HTML file per page
    └── assets/        images
```

## Running the project with XAMPP

**Requirements:** XAMPP with Apache, MySQL and PHP **8.2 or newer** (swagger-php needs 8.2), [Composer](https://getcomposer.org), Git, and an internet connection (Bootstrap, jQuery, Leaflet and Swagger UI load from a CDN, the map loads from OpenStreetMap, and the breed info comes from TheDogAPI / TheCatAPI).

1. **Clone the repository** into XAMPP's `htdocs` folder. Open a terminal and use the commands for your operating system:

   **macOS (Terminal):**

   ```bash
   cd /Applications/XAMPP/xamppfiles/htdocs
   git clone https://github.com/aminaselimovic1/paw-friends.git
   cd paw-friends
   ```

   **Windows (Command Prompt):**

   ```bat
   cd /d C:\xampp\htdocs
   git clone https://github.com/aminaselimovic1/paw-friends.git
   cd paw-friends
   ```

2. Start **Apache** and **MySQL** in the XAMPP Control Panel.
3. **Import the database:** open phpMyAdmin (<http://localhost/phpmyadmin>), go to the **Import** tab, choose `backend/database/pawfriends.sql` and click **Import**. The file creates the `paw_friends` database with its 6 tables and the sample data. Importing it again resets the data.
4. **Create the configuration file:** from the `paw-friends` project folder (entered in step 1), copy `backend/config/config.example.php` to `backend/config/config.php`:

   **macOS (Terminal):**

   ```bash
   cp backend/config/config.example.php backend/config/config.php
   ```

   **Windows (Command Prompt):**

   ```bat
   copy backend\config\config.example.php backend\config\config.php
   ```

   The database values are XAMPP's defaults (user `root`, no password). Change them in `config.php` if your MySQL is set up differently.

   **API keys for the breed info:** get a free key at [thedogapi.com](https://thedogapi.com) and one at [thecatapi.com](https://thecatapi.com), and put them in `DOG_API_KEY()` and `CAT_API_KEY()` in `config.php`.

   **The JWT secret:** replace the placeholder in `JWT_SECRET()` with a long random value (at least 32 characters). It signs every login token, so anyone who knows it could make a token for any account. To make one:

   ```bash
   php -r "echo bin2hex(random_bytes(32));"
   ```

   `JWT_EXPIRATION()` is how long a token is valid, in seconds (24 hours). `config.php` is never committed, because it holds the real credentials, keys and the secret.
5. **Install the backend libraries** (FlightPHP, swagger-php and firebase/php-jwt) with Composer, from the `paw-friends` project folder:

   ```bash
   cd backend
   composer install
   cd ..
   ```

   This creates `backend/vendor/` with the exact versions from `composer.lock`. Composer must run with PHP 8.2 or newer. If your terminal's `php -v` shows a different PHP than XAMPP's, run Composer with XAMPP's PHP, e.g. on macOS: `/Applications/XAMPP/bin/php $(which composer) install`.
6. **macOS and Linux: let Apache write the logs.** Apache runs as another user (on macOS XAMPP: `daemon`), so it needs write access to the logs folder:

   ```bash
   chmod a+w backend/logs
   ```

   Without it the app still works, but the log lines go to PHP's own error log instead of `backend/logs/`. On Windows this step isn't needed.
7. **Optional: check the database connection.** Run the DAO test script from the project folder: `/Applications/XAMPP/bin/php backend/test-dao.php` (on Windows: `C:\xampp\php\php.exe backend\test-dao.php`). It prints shelters, pets and a user from the database, then adds, changes and deletes a test shelter.
8. Open the frontend in a browser: <http://localhost/paw-friends/frontend/> and log in with one of the [test accounts](#test-accounts).
9. Open the API documentation: <http://localhost/paw-friends/backend/public/v1/docs/> (see [REST API](#rest-api) below).

The app must be opened through Apache (`http://localhost/...`), not by double-clicking `index.html`. The router loads each view with an AJAX request, and browsers block those requests for files opened from disk.

## REST API

- **Base URL:** <http://localhost/paw-friends/backend/> (`GET /` answers `{"message": "PawFriends API is running"}`)
- **Swagger documentation:** <http://localhost/paw-friends/backend/public/v1/docs/>. Every endpoint with its parameters, request body and possible answers. **"Try it out"** sends real requests, so POST, PUT and DELETE change the data; importing `pawfriends.sql` again resets it.
- Requests and answers are JSON (send `Content-Type: application/json`).

| Resource | Endpoints |
|---|---|
| Authentication | `POST /auth/register` (always creates a `user` account), `POST /auth/login`, `GET /auth/me` (the logged-in account) |
| Shelters | `GET`/`POST /shelters`, `GET`/`PUT`/`DELETE /shelters/{id}`, `GET /shelters/{id}/pets` |
| Pets | `GET`/`POST /pets`, `GET`/`PUT`/`DELETE /pets/{id}`, `GET /pets/{id}/breed-info` (the external API) |
| Users | `GET`/`POST /users`, `GET`/`PUT`/`DELETE /users/{id}`, `PUT /users/{id}/password` (your own password; the current one is required). The password is stored only as a hash and never returned. |
| Adoption applications | `GET`/`POST /adoption-applications`, `GET`/`PUT`/`DELETE /adoption-applications/{id}` (`PUT` is the admin's review: approve or reject), `GET /users/{id}/adoption-applications`, `GET /pets/{id}/adoption-applications` |
| Vet records | `GET`/`POST /vet-records`, `GET`/`PUT`/`DELETE /vet-records/{id}`, `GET /pets/{id}/vet-records` |
| Vaccinations | `GET`/`POST /vaccinations`, `GET`/`PUT`/`DELETE /vaccinations/{id}`, `GET /pets/{id}/vaccinations` |

**Answers:** `200` OK, `201` created, `400` invalid input, `401` not logged in (no token, or an invalid or expired one; also a wrong email or password at login), `403` logged in but not allowed (the wrong role, or someone else's item), `404` not found, `405` the URL exists but not with this method (e.g. `PATCH`), `409` the request breaks a business rule (for example: the email is already used, the pet is already adopted, a shelter that still has pets can't be deleted), `503` the breed API is unavailable, `500` an unexpected server error. Errors always come as `{"error": "..."}`, without technical details.

### Login and who may call what

Login and register answer with the account and a **token** (JWT). Every protected request sends it in the header `Authorization: Bearer <token>`. The frontend keeps the token in `localStorage` and sends it automatically.

**A token can't be taken back before it expires.** The backend checks a token only by its signature, without asking the database (the usual JWT approach, as in Reading 07). So a token keeps the role it was issued with for its 24 hours: if an admin changes someone's role or deletes their account, a token they got before still works until it expires, and logging out only removes it from that browser. Applying to adopt, reviewing an application and adding a health record also check the account's current role in the database. Closing this gap would need a list of revoked tokens, or reading the account from the database on every request.

| Who | What they may do |
|---|---|
| **Everyone** (no token) | register, log in, see pets, pet details, breed info, shelters and a shelter's pets |
| **Any logged-in account** | see a pet's health history (vet records and vaccinations), `GET /auth/me`, see and edit their own account, change their own password |
| **User** | apply to adopt (the applicant comes from the token), see their own applications |
| **Vet** | add vet records and vaccinations (the vet comes from the token); edit or delete only the ones they wrote; see all of them |
| **Admin** | add, edit and delete pets, shelters and users; see, review and delete all applications; see, edit and delete all health records (an edited record keeps the vet who wrote it; only vets add new ones). An admin can't delete their own account or change their own role. |

The ids of the applicant, the vet and the reviewer always come from the token, never from the request body.

**Trying the protected endpoints in Swagger:** call `POST /auth/login` with a [test account](#test-accounts) ("Try it out"), copy the `token` from the answer, click **Authorize** at the top of the page and paste the token (without "Bearer"). Swagger then sends it with every request. The lock icon marks the endpoints that need a token.

## Test accounts

Every sample account has the password **`demo1234`** (stored only as a hash).

| Role | Name | Email |
|---|---|---|
| Admin | Selma Hodžić | `admin@example.com` |
| Vet | Emina Mehić | `emina.vet@example.com` |
| Vet | Adnan Begić | `adnan.vet@example.com` |
| User | Amar Hadžić | `amar@example.com` |
| User | Lejla Kovač | `lejla@example.com` |

The other sample accounts have the same password: the users `sara@`, `tarik@`, `ivana@` and `nejra.user@example.com`, the vet `belma.vet@example.com` and the admin `amina.selimovic1@stu.ibu.edu.ba`. Register creates a new `user` account and logs it in. Vet and admin accounts are created by an admin on the "Manage users" page.

All data comes from the database, so changes (an application, a new pet, an approval) are saved. Importing `pawfriends.sql` again resets the data.

### Pages and who can open them

| Page | Address | Who can open it |
|---|---|---|
| Home | `#home` | everyone |
| Pets | `#pets` | everyone |
| Pet details | `#pet-details?id=1` | everyone (the actions depend on the role) |
| Shelters | `#shelters` | everyone |
| Shelter details (with map) | `#shelter-details?id=1` | everyone |
| About, Contact | `#about`, `#contact` | everyone |
| Log in, Register | `#login`, `#register` | guests |
| My applications | `#my-applications` | user |
| Profile | `#profile` | user, vet, admin |
| Vet dashboard | `#vet-dashboard` | vet |
| Admin dashboard | `#admin-dashboard` | admin |
| Manage pets, shelters, users, applications | `#manage-pets`, `#manage-shelters`, `#manage-users`, `#manage-applications` | admin |

Opening a page your role can't see sends guests to the login page (and back to that page after logging in) and everyone else to the home page. When the token expires (after 24 hours) you are a guest again; if a request was sent with it, the backend answers 401 and the app opens the login page. Any unknown address shows the "Page not found" view. All pages are responsive and work on phones.

Hiding pages and buttons is only for convenience: the backend checks the token and the role on every request.

## Logs

The backend writes one line per entry into `backend/logs/` (the files are not in Git):

- **`info.log`:** every request with its status, the user and role from the token (also on public routes; `user=- role=guest` without a valid token), and the time it took; logins, registrations, password changes; every call to the breed APIs.
- **`error.log`:** failed logins and password changes, every `401` and `403` with its reason, breed API failures, and the details of every `500` (exception, message, file and line), which the client never sees.

```
[2026-12-17 19:18:55] INFO LOGIN user=3 role=user
[2026-12-17 19:18:56] INFO GET /pets/3/vet-records 200 user=3 role=user 2ms
[2026-12-17 19:18:56] INFO BREED API TheDogAPI breed=31 HTTP 200 355ms
[2026-12-17 19:18:47] ERROR LOGIN FAILED email=amar@example.com
[2026-12-17 19:18:31] ERROR DELETE /shelters/1 403 user=3 role=user Only admin accounts can do this.
```

Passwords, tokens, API keys and request bodies are never logged. To watch the logs while using the app (macOS/Linux): `tail -f backend/logs/info.log backend/logs/error.log`.

## Documentation

- **Swagger (API documentation):** <http://localhost/paw-friends/backend/public/v1/docs/> (after the setup above)
- **Deployed application:** the live link is added with the deployment in Milestone 5
- [docs/ERD.md](docs/ERD.md): the Entity-Relationship Diagram with the 6 entities and their relationships
- [backend/database/pawfriends.sql](backend/database/pawfriends.sql): the database tables and the sample data
- [AGENTS.md](AGENTS.md): project rules and conventions, also used by AI coding assistants
- [docs/AI_LOG.md](docs/AI_LOG.md): how AI was used in each milestone
