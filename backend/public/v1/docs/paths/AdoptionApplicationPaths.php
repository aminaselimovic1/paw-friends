<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of routes/AdoptionApplicationRoutes.php, including
 * /users/{id}/adoption-applications and /pets/{id}/adoption-applications.
 * swagger-php reads the #[OA\...] attributes; the methods are empty, they only
 * carry the documentation. Keep it in sync with the routes: one method per route.
 * Every route needs the token (the global security in doc_setup.php).
 */
class AdoptionApplicationPaths
{
    #[OA\Get(
        path: '/adoption-applications',
        tags: ['adoption-applications'],
        summary: 'All applications',
        description: 'Admins only.',
        responses: [
            new OA\Response(response: 200, description: 'All applications',
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/AdoptionApplication'))),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
        ]
    )]
    public function getApplications() {}

    #[OA\Get(
        path: '/adoption-applications/{id}',
        tags: ['adoption-applications'],
        summary: 'One application',
        description: 'Logged in: only the applicant, or an admin.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: 'The application',
                content: new OA\JsonContent(ref: '#/components/schemas/AdoptionApplication')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: "Someone else's application (and you're not an admin)",
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'Application not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getApplicationById() {}

    #[OA\Get(
        path: '/users/{id}/adoption-applications',
        tags: ['adoption-applications'],
        summary: "One user's applications, newest first (My applications)",
        description: 'Logged in: your own applications, or any user\'s for an admin.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: "The user's applications",
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/AdoptionApplication'))),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: "Someone else's applications (and you're not an admin)",
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'User not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getUserApplications() {}

    #[OA\Get(
        path: '/pets/{id}/adoption-applications',
        tags: ['adoption-applications'],
        summary: "One pet's applications, newest first",
        description: 'Admins only.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: "The pet's applications",
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/AdoptionApplication'))),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
            new OA\Response(response: 404, description: 'Pet not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getPetApplications() {}

    #[OA\Post(
        path: '/adoption-applications',
        tags: ['adoption-applications'],
        summary: 'Apply for a pet (an available pet becomes pending)',
        description: "Users only (vets and admins can't apply). The applicant is the logged-in user, from the token.",
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/AdoptionApplicationInput')),
        responses: [
            new OA\Response(response: 201, description: 'The new application (status pending)',
                content: new OA\JsonContent(ref: '#/components/schemas/AdoptionApplication')),
            new OA\Response(response: 400, description: 'Invalid data, e.g. a pet that does not exist',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
            new OA\Response(response: 409, description: 'The pet is adopted, or you already have a pending application for it',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function postApplication() {}

    #[OA\Put(
        path: '/adoption-applications/{id}',
        tags: ['adoption-applications'],
        summary: "The admin's review: approve or reject",
        description: 'Admins only; the reviewer is the logged-in admin, from the token. '
            . 'Approve: the pet becomes adopted and its other pending applications are rejected. '
            . 'Reject: a pending pet with nobody else waiting becomes available. Only status and reviewed_by change.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/AdoptionApplicationReview')),
        responses: [
            new OA\Response(response: 200, description: 'The reviewed application',
                content: new OA\JsonContent(ref: '#/components/schemas/AdoptionApplication')),
            new OA\Response(response: 400, description: 'Invalid data, e.g. status "pending"',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
            new OA\Response(response: 404, description: 'Application not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 409, description: 'The application was already reviewed',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function putApplication() {}

    #[OA\Delete(
        path: '/adoption-applications/{id}',
        tags: ['adoption-applications'],
        summary: 'Delete an application (a pending one frees the pet like a rejection)',
        description: 'Admins only.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: 'Deleted',
                content: new OA\JsonContent(ref: '#/components/schemas/Message')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
            new OA\Response(response: 404, description: 'Application not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function deleteApplication() {}
}
