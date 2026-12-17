<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of routes/UserRoutes.php.
 * swagger-php reads the #[OA\...] attributes; the methods are empty, they only
 * carry the documentation. Keep it in sync with the routes: one method per route.
 * Every route needs the token (the global security in doc_setup.php).
 */
class UserPaths
{
    #[OA\Get(
        path: '/users',
        tags: ['users'],
        summary: 'All users (without password hashes)',
        description: 'Admins only.',
        responses: [
            new OA\Response(response: 200, description: 'All users',
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/User'))),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
        ]
    )]
    public function getUsers() {}

    #[OA\Get(
        path: '/users/{id}',
        tags: ['users'],
        summary: 'One user (without the password hash)',
        description: 'Logged in: your own account, or any account for an admin.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: 'The user',
                content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: "Someone else's account (and you're not an admin)",
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'User not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getUserById() {}

    #[OA\Post(
        path: '/users',
        tags: ['users'],
        summary: 'Create a user (the password is stored only as a hash)',
        description: 'Admins only. The only way to create a vet or an admin (POST /auth/register always makes a user).',
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/UserInput')),
        responses: [
            new OA\Response(response: 201, description: 'The new user',
                content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 400, description: 'Invalid data, e.g. a password shorter than 8 characters',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
            new OA\Response(response: 409, description: 'The email is already used by another account',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function postUser() {}

    #[OA\Put(
        path: '/users/{id}',
        tags: ['users'],
        summary: "Update a user's data (never the password)",
        description: "Logged in: your own account, or any account for an admin. Only an admin changes roles (anyone else's role is ignored), and never their own.",
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/UserUpdate')),
        responses: [
            new OA\Response(response: 200, description: 'The updated user',
                content: new OA\JsonContent(ref: '#/components/schemas/User')),
            new OA\Response(response: 400, description: 'Invalid data',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: "Someone else's account (and you're not an admin), or an admin changing their own role",
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'User not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 409, description: 'The email is already used by another account',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function putUser() {}

    #[OA\Put(
        path: '/users/{id}/password',
        tags: ['users'],
        summary: 'Change your password',
        description: 'Logged in: only your own account, also for an admin (it needs the current password). Only a hash of the new password is stored.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/PasswordChange')),
        responses: [
            new OA\Response(response: 200, description: 'Changed',
                content: new OA\JsonContent(ref: '#/components/schemas/Message')),
            new OA\Response(response: 400, description: 'A missing field, a new password that is too short or too long, or a wrong current password',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: "Someone else's account",
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'User not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function putUserPassword() {}

    #[OA\Delete(
        path: '/users/{id}',
        tags: ['users'],
        summary: 'Delete a user',
        description: 'Admins only, and never their own account.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: 'Deleted',
                content: new OA\JsonContent(ref: '#/components/schemas/Message')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: 'Not an admin, or your own account',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'User not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 409, description: 'Applications, reviews or health records belong to the user',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function deleteUser() {}
}
