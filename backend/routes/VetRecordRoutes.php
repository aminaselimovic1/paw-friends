<?php
// Routes for vet records (Reading 05): read the input, call one service
// method, answer with JSON. 400 and 409 come from the service, through
// Flight::map('error') in index.php.
// Who may use them (Reading 07): every route needs a token (401 without one),
// because a pet's health history is only for logged-in users. The vet comes
// from the token (Flight::get('user')), never from the request body.

// ---------- Logged in: any role ----------
Flight::group('', function () {

    // GET /vet-records/1                   one vet record
    Flight::route('GET /vet-records/@id:[0-9]+', function ($id) {
        $record = Flight::vetRecordService()->getById((int) $id);
        if ($record === null) {
            Flight::json(['error' => 'Vet record not found'], 404);
            return;
        }
        Flight::json($record);
    });

    // GET /pets/1/vet-records              one pet's visits (pet details)
    Flight::route('GET /pets/@id:[0-9]+/vet-records', function ($id) {
        $records = Flight::vetRecordService()->getByPetId((int) $id);
        if ($records === null) {
            Flight::json(['error' => 'Pet not found'], 404);
            return;
        }
        Flight::json($records);
    });

}, [new AuthMiddleware()]);

// ---------- Vets and admins: all records (the vet dashboard), and change ----------
// ---------- or delete one (a vet only the ones they wrote, an admin any) ----------
Flight::group('', function () {

    // GET /vet-records                     all vet records
    Flight::route('GET /vet-records', function () {
        Flight::json(Flight::vetRecordService()->getAll());
    });

    // PUT /vet-records/1                   update; JSON in the body (403 if another vet wrote it)
    Flight::route('PUT /vet-records/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        $record = Flight::vetRecordService()->update((int) $id, $data, Flight::get('user'));
        if ($record === null) {
            Flight::json(['error' => 'Vet record not found'], 404);
            return;
        }
        Flight::json($record);
    });

    // DELETE /vet-records/1                delete (403 if another vet wrote it)
    Flight::route('DELETE /vet-records/@id:[0-9]+', function ($id) {
        if (!Flight::vetRecordService()->deleteIfAllowed((int) $id, Flight::get('user'))) {
            Flight::json(['error' => 'Vet record not found'], 404);
            return;
        }
        Flight::json(['message' => 'Vet record deleted']);
    });

}, [new AuthMiddleware(), new RoleMiddleware(['vet', 'admin'])]);

// ---------- Vets only: write a new record ----------
Flight::group('', function () {

    // POST /vet-records                    create; JSON in the body (the vet from the token)
    Flight::route('POST /vet-records', function () {
        $data = Flight::request()->data->getData();
        $vetId = Flight::get('user')['id'];
        Flight::json(Flight::vetRecordService()->create($data, $vetId), 201);
    });

}, [new AuthMiddleware(), new RoleMiddleware(['vet'])]);
