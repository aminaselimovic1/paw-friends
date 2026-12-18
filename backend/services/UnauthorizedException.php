<?php
// Thrown when the request has no valid login: a wrong email or password at
// login (AuthService), or a missing, invalid or expired token
// (AuthMiddleware). Its message is safe to show to the user.
// Flight::map('error') in index.php answers it with 401 Unauthorized.
class UnauthorizedException extends RuntimeException
{
}
