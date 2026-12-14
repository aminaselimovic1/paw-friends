<?php
// Routes for register and login (Reading 07): read the input, call one
// service method, answer with JSON. Register and login are public: nobody
// has a token yet.
// 400, 401 and 409 come from the service, through Flight::map('error') in index.php.

// POST /auth/register          a new account, always with the role 'user'; answers {user, token}
Flight::route('POST /auth/register', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::authService()->register($data), 201);
});

// POST /auth/login             email + password; answers {user, token} (401 if either is wrong)
Flight::route('POST /auth/login', function () {
    $data = Flight::request()->data->getData();
    Flight::json(Flight::authService()->login($data));
});

// GET /auth/me                 who the token belongs to: {id, email, role} (401 without a valid token)
// One protected route on its own, so the middleware is added to it directly (Reading 07).
Flight::route('GET /auth/me', function () {
    Flight::json(Flight::get('user'));
})->addMiddleware(new AuthMiddleware());
