<?php
use OpenApi\Attributes as OA;

/*
 * OpenAPI documentation of routes/VetRecordRoutes.php.
 * swagger-php reads the #[OA\...] attributes; the methods are empty, they only
 * carry the documentation. Keep it in sync with the routes: one method per route.
 * Every route needs the token (the global security in doc_setup.php): a pet's
 * health history is only for logged-in users.
 */
class VetRecordPaths
{
    #[OA\Get(
        path: '/vet-records',
        tags: ['vet-records'],
        summary: 'All vet records',
        description: 'Vets and admins.',
        responses: [
            new OA\Response(response: 200, description: 'All vet records',
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/VetRecord'))),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
        ]
    )]
    public function getVetRecords() {}

    #[OA\Get(
        path: '/vet-records/{id}',
        tags: ['vet-records'],
        summary: 'One vet record',
        description: 'Logged in (any role).',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: 'The vet record',
                content: new OA\JsonContent(ref: '#/components/schemas/VetRecord')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 404, description: 'Vet record not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getVetRecordById() {}

    #[OA\Get(
        path: '/pets/{id}/vet-records',
        tags: ['vet-records'],
        summary: "One pet's visits, newest first (pet details)",
        description: 'Logged in (any role).',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: "The pet's vet records",
                content: new OA\JsonContent(type: 'array', items: new OA\Items(ref: '#/components/schemas/VetRecord'))),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 404, description: 'Pet not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function getPetVetRecords() {}

    #[OA\Post(
        path: '/vet-records',
        tags: ['vet-records'],
        summary: 'Create a vet record',
        description: 'Vets only. The vet is the logged-in vet, from the token.',
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/VetRecordInput')),
        responses: [
            new OA\Response(response: 201, description: 'The new vet record',
                content: new OA\JsonContent(ref: '#/components/schemas/VetRecord')),
            new OA\Response(response: 400, description: 'Invalid data, e.g. a visit date in the future or a pet that does not exist',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, ref: '#/components/responses/Forbidden'),
        ]
    )]
    public function postVetRecord() {}

    #[OA\Put(
        path: '/vet-records/{id}',
        tags: ['vet-records'],
        summary: 'Update a vet record (all fields, validated like create)',
        description: 'The vet who wrote the record, or an admin. The record keeps the vet who wrote it.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        requestBody: new OA\RequestBody(required: true,
            content: new OA\JsonContent(ref: '#/components/schemas/VetRecordInput')),
        responses: [
            new OA\Response(response: 200, description: 'The updated vet record',
                content: new OA\JsonContent(ref: '#/components/schemas/VetRecord')),
            new OA\Response(response: 400, description: 'Invalid data',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: 'Not a vet or an admin, or another vet wrote this record',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'Vet record not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function putVetRecord() {}

    #[OA\Delete(
        path: '/vet-records/{id}',
        tags: ['vet-records'],
        summary: 'Delete a vet record',
        description: 'The vet who wrote the record, or an admin. The record keeps the vet who wrote it.',
        parameters: [new OA\Parameter(ref: '#/components/parameters/id')],
        responses: [
            new OA\Response(response: 200, description: 'Deleted',
                content: new OA\JsonContent(ref: '#/components/schemas/Message')),
            new OA\Response(response: 401, ref: '#/components/responses/Unauthorized'),
            new OA\Response(response: 403, description: 'Not a vet or an admin, or another vet wrote this record',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
            new OA\Response(response: 404, description: 'Vet record not found',
                content: new OA\JsonContent(ref: '#/components/schemas/Error')),
        ]
    )]
    public function deleteVetRecord() {}
}
