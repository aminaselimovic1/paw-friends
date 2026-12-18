<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of routes/VaccinationRoutes.php.
 * swagger-php reads the #[OA\...] attributes; the methods are empty, they only
 * carry the documentation. Keep it in sync with the routes: one method per route.
 * Every route needs the token (the global security in doc_setup.php): a pet's
 * health history is only for logged-in users.
 */
class VaccinationPaths
{
    #[OA\Get(
        path: '/vaccinations',
        tags: ['vaccinations'],
        summary: 'All vaccinations',
        description: 'Vets and admins.',
        responses: [
            new OA\Response(response: 200, description: 'All vaccinations',
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/Vaccination'))),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
        ]
    )]
    public function getVaccinations() {}

    #[OA\Get(
        path: '/vaccinations/{id}',
        tags: ['vaccinations'],
        summary: 'One vaccination',
        description: 'Logged in (any role).',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: 'The vaccination',
                content: new OA\JsonContent(ref: '#/components/schemas/Vaccination')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 404, description: 'Vaccination not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getVaccinationById() {}

    #[OA\Get(
        path: '/pets/{id}/vaccinations',
        tags: ['vaccinations'],
        summary: "One pet's vaccinations, newest first (pet details)",
        description: 'Logged in (any role).',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: "The pet's vaccinations",
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/Vaccination'))),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 404, description: 'Pet not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getPetVaccinations() {}

    #[OA\Post(
        path: '/vaccinations',
        tags: ['vaccinations'],
        summary: 'Create a vaccination',
        description: 'Vets only. The vet is the logged-in vet, from the token.',
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/VaccinationInput')),
        responses: [
            new OA\Response(response: 201, description: 'The new vaccination',
                content: new OA\JsonContent(ref: '#/components/schemas/Vaccination')),
            new OA\Response(response: 400, description: 'Invalid data, e.g. a next due date that is not after the date given',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
        ]
    )]
    public function postVaccination() {}

    #[OA\Put(
        path: '/vaccinations/{id}',
        tags: ['vaccinations'],
        summary: 'Update a vaccination (all fields, validated like create)',
        description: 'The vet who gave the vaccination, or an admin. The vaccination keeps the vet who gave it.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/VaccinationInput')),
        responses: [
            new OA\Response(response: 200, description: 'The updated vaccination',
                content: new OA\JsonContent(ref: '#/components/schemas/Vaccination')),
            new OA\Response(response: 400, description: 'Invalid data',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: 'Not a vet or an admin, or another vet gave this vaccination',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'Vaccination not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function putVaccination() {}

    #[OA\Delete(
        path: '/vaccinations/{id}',
        tags: ['vaccinations'],
        summary: 'Delete a vaccination',
        description: 'The vet who gave the vaccination, or an admin. The vaccination keeps the vet who gave it.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: 'Deleted',
                content: new OA\JsonContent(ref: '#/components/schemas/Message')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: 'Not a vet or an admin, or another vet gave this vaccination',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'Vaccination not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function deleteVaccination() {}
}
