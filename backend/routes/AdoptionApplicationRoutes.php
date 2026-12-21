<?php
// Routes for adoption applications (Reading 05): read the input, call one
// service method, answer with JSON. 400 and 409 come from the service,
// through Flight::map('error') in index.php.
// Who may use them (Reading 07): every route needs a token (401 without one).
// Flight::get('user') is the logged-in user that AuthMiddleware read from it;
// the applicant and the reviewer come from there, never from the request body.

// ---------- Logged in: your own applications, or any for an admin ----------
// (the service checks whose they are: 403 for someone else's)
Flight::group('', function () {

    // GET /adoption-applications/1         one application
    Flight::route('GET /adoption-applications/@id:[0-9]+', function ($id) {
        $application = Flight::adoptionApplicationService()->getApplication((int) $id, Flight::get('user'));
        if ($application === null) {
            Flight::json(['error' => 'Application not found'], 404);
            return;
        }
        Flight::json($application);
    });

    // GET /users/7/adoption-applications   one user's applications (My applications)
    Flight::route('GET /users/@id:[0-9]+/adoption-applications', function ($id) {
        $applications = Flight::adoptionApplicationService()->getByUserId((int) $id, Flight::get('user'));
        if ($applications === null) {
            Flight::json(['error' => 'User not found'], 404);
            return;
        }
        Flight::json($applications);
    });

}, [new AuthMiddleware()]);

// ---------- Users only: apply ----------
Flight::group('', function () {

    // POST /adoption-applications          apply: pet_id, message (the user from the token)
    Flight::route('POST /adoption-applications', function () {
        $data = Flight::request()->data->getData();
        $userId = Flight::get('user')['id'];
        Flight::json(Flight::adoptionApplicationService()->create($data, $userId), 201);
    });

}, [new AuthMiddleware(), new RoleMiddleware(['user'])]);

// ---------- Admins only: see all and review ----------
Flight::group('', function () {

    // GET /adoption-applications           all applications
    Flight::route('GET /adoption-applications', function () {
        Flight::json(Flight::adoptionApplicationService()->getAll());
    });

    // GET /pets/2/adoption-applications    one pet's applications
    Flight::route('GET /pets/@id:[0-9]+/adoption-applications', function ($id) {
        $applications = Flight::adoptionApplicationService()->getByPetId((int) $id);
        if ($applications === null) {
            Flight::json(['error' => 'Pet not found'], 404);
            return;
        }
        Flight::json($applications);
    });

    // PUT /adoption-applications/1         the admin's review: status (the reviewer from the token)
    Flight::route('PUT /adoption-applications/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        $reviewerId = Flight::get('user')['id'];
        $application = Flight::adoptionApplicationService()->update((int) $id, $data, $reviewerId);
        if ($application === null) {
            Flight::json(['error' => 'Application not found'], 404);
            return;
        }
        Flight::json($application);
    });

    // DELETE /adoption-applications/1      delete
    Flight::route('DELETE /adoption-applications/@id:[0-9]+', function ($id) {
        if (!Flight::adoptionApplicationService()->delete((int) $id)) {
            Flight::json(['error' => 'Application not found'], 404);
            return;
        }
        Flight::json(['message' => 'Application deleted']);
    });

}, [new AuthMiddleware(), new RoleMiddleware(['admin'])]);
