<?php
// Routes for vaccinations (Reading 05): read the input, call one service
// method, answer with JSON. 400 and 409 come from the service, through
// Flight::map('error') in index.php.
// Who may use them (Reading 07): every route needs a token (401 without one),
// because a pet's health history is only for logged-in users. The vet comes
// from the token (Flight::get('user')), never from the request body.

// ---------- Logged in: any role ----------
Flight::group('', function () {

    // GET /vaccinations/1                  one vaccination
    Flight::route('GET /vaccinations/@id:[0-9]+', function ($id) {
        $vaccination = Flight::vaccinationService()->getById((int) $id);
        if ($vaccination === null) {
            Flight::json(['error' => 'Vaccination not found'], 404);
            return;
        }
        Flight::json($vaccination);
    });

    // GET /pets/1/vaccinations             one pet's vaccinations (pet details)
    Flight::route('GET /pets/@id:[0-9]+/vaccinations', function ($id) {
        $vaccinations = Flight::vaccinationService()->getByPetId((int) $id);
        if ($vaccinations === null) {
            Flight::json(['error' => 'Pet not found'], 404);
            return;
        }
        Flight::json($vaccinations);
    });

}, [new AuthMiddleware()]);

// ---------- Vets and admins: all vaccinations (the vet dashboard), and change ----------
// ---------- or delete one (a vet only the ones they gave, an admin any) ----------
Flight::group('', function () {

    // GET /vaccinations                    all vaccinations
    Flight::route('GET /vaccinations', function () {
        Flight::json(Flight::vaccinationService()->getAll());
    });

    // PUT /vaccinations/1                  update; JSON in the body (403 if another vet gave it)
    Flight::route('PUT /vaccinations/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        $vaccination = Flight::vaccinationService()->update((int) $id, $data, Flight::get('user'));
        if ($vaccination === null) {
            Flight::json(['error' => 'Vaccination not found'], 404);
            return;
        }
        Flight::json($vaccination);
    });

    // DELETE /vaccinations/1               delete (403 if another vet gave it)
    Flight::route('DELETE /vaccinations/@id:[0-9]+', function ($id) {
        if (!Flight::vaccinationService()->deleteIfAllowed((int) $id, Flight::get('user'))) {
            Flight::json(['error' => 'Vaccination not found'], 404);
            return;
        }
        Flight::json(['message' => 'Vaccination deleted']);
    });

}, [new AuthMiddleware(), new RoleMiddleware(['vet', 'admin'])]);

// ---------- Vets only: write a new vaccination ----------
Flight::group('', function () {

    // POST /vaccinations                   create; JSON in the body (the vet from the token)
    Flight::route('POST /vaccinations', function () {
        $data = Flight::request()->data->getData();
        $vetId = Flight::get('user')['id'];
        Flight::json(Flight::vaccinationService()->create($data, $vetId), 201);
    });

}, [new AuthMiddleware(), new RoleMiddleware(['vet'])]);
