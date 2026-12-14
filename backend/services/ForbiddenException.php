<?php
// Thrown when the user is logged in but isn't allowed to do this: the wrong
// role (RoleMiddleware), or an item that isn't theirs (the services). A wrong
// role is not a missing login, so it's 403, not 401. Its message is safe to show.
// Flight::map('error') in index.php answers it with 403 Forbidden.
class ForbiddenException extends RuntimeException
{
}
