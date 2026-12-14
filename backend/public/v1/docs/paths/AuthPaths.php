<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of routes/AuthRoutes.php.
 * swagger-php reads the #[OA\...] attributes; the methods are empty, they only
 * carry the documentation. Keep it in sync with the routes: one method per route.
 * security: [] marks register and login as public: nobody has a token before logging in.
 */
class AuthPaths
{
    #[OA\Post(
        path: '/auth/register',
        tags: ['auth'],
        summary: "Create an account (always with the role 'user') and log in",
        security: [],
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/RegisterInput')),
        responses: [
            new OA\Response(response: 201, description: 'The new user and their token',
                content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'Invalid data, e.g. a password shorter than 8 characters',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 409, description: 'The email is already used by another account',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function postRegister() {}

    #[OA\Post(
        path: '/auth/login',
        tags: ['auth'],
        summary: 'Log in with email and password',
        security: [],
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/LoginInput')),
        responses: [
            new OA\Response(response: 200, description: 'The user and their token',
                content: new OA\JsonContent(ref: '#/components/schemas/AuthResponse')),
            new OA\Response(response: 400, description: 'The email or the password is missing',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, description: 'Invalid email or password (the same answer for both)',
                content: new OA\JsonContent(ref: '#/components/schemas/Error',
                    example: ['error' => 'Invalid email or password.'])),
        ]
    )]
    public function postLogin() {}

    // No security: [] here: this one needs the token (the global security)
    #[OA\Get(
        path: '/auth/me',
        tags: ['auth'],
        summary: 'Who the token belongs to',
        description: 'Logged in (any role). Answers the user that AuthMiddleware read from the token.',
        responses: [
            new OA\Response(response: 200, description: 'The user from the token',
                content: new OA\JsonContent(ref: '#/components/schemas/TokenUser')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
        ]
    )]
    public function getMe() {}
}
