<?php
// Routes for user accounts (Reading 05): read the input, call one service
// method, answer with JSON. UserService never returns password_hash.
// 400 and 409 come from the service, through Flight::map('error') in index.php.
// Who may use them (Reading 07): every route needs a token (401 without one).
// Flight::get('user') is the logged-in user that AuthMiddleware read from it.

// ---------- Logged in: your own account, or any account for an admin ----------
// (the service checks whose account it is: 403 for someone else's)
Flight::group('', function () {

    // GET /users/1                 one user (the profile page)
    Flight::route('GET /users/@id:[0-9]+', function ($id) {
        $user = Flight::userService()->getAccount((int) $id, Flight::get('user'));
        if ($user === null) {
            Flight::json(['error' => 'User not found'], 404);
            return;
        }
        Flight::json($user);
    });

    // PUT /users/1                 update the account's data (not the password);
    //                              only an admin changes roles, never their own
    Flight::route('PUT /users/@id:[0-9]+', function ($id) {
        $data = Flight::request()->data->getData();
        $user = Flight::userService()->update((int) $id, $data, Flight::get('user'));
        if ($user === null) {
            Flight::json(['error' => 'User not found'], 404);
            return;
        }
        Flight::json($user);
    });

    // PUT /users/1/password        change the password: {current_password, new_password};
    //                              only your own, also for an admin (403)
    Flight::route('PUT /users/@id:[0-9]+/password', function ($id) {
        $data = Flight::request()->data->getData();
        if (!Flight::userService()->changePassword((int) $id, $data, Flight::get('user'))) {
            Flight::json(['error' => 'User not found'], 404);
            return;
        }
        Flight::json(['message' => 'Password changed']);
    });

}, [new AuthMiddleware()]);

// ---------- Admins only ----------
Flight::group('', function () {

    // GET /users                   all users
    Flight::route('GET /users', function () {
        Flight::json(Flight::userService()->getAll());
    });

    // POST /users                  create; JSON in the body, with "password"
    //                              (the only way to make a vet or an admin)
    Flight::route('POST /users', function () {
        $data = Flight::request()->data->getData();
        Flight::json(Flight::userService()->create($data), 201);
    });

    // DELETE /users/1              delete (409 if applications or records belong
    //                              to the user, 403 for your own account)
    Flight::route('DELETE /users/@id:[0-9]+', function ($id) {
        if (!Flight::userService()->deleteAccount((int) $id, Flight::get('user'))) {
            Flight::json(['error' => 'User not found'], 404);
            return;
        }
        Flight::json(['message' => 'User deleted']);
    });

}, [new AuthMiddleware(), new RoleMiddleware(['admin'])]);
