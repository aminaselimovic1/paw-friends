<?php
require_once __DIR__ . '/../services/ForbiddenException.php';
require_once __DIR__ . '/../services/UnauthorizedException.php';

// The role check: new RoleMiddleware(['admin']) lets only admins through,
// new RoleMiddleware(['vet', 'admin']) vets and admins. It always comes after
// AuthMiddleware in a group, because it reads the user that AuthMiddleware
// stored. A wrong role is not a missing login, so the answer is 403, not 401.
class RoleMiddleware
{
    public function __construct(private array $roles) {}

    public function before($params)
    {
        $user = Flight::get('user');
        // only if a group forgot AuthMiddleware: then nobody gets through
        if ($user === null) {
            throw new UnauthorizedException('Missing authentication token.');
        }
        if (!in_array($user['role'], $this->roles, true)) {
            // e.g. "Only admin accounts can do this."
            throw new ForbiddenException('Only ' . implode(' or ', $this->roles) . ' accounts can do this.');
        }
    }
}
