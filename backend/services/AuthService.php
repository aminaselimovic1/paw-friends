<?php
require_once __DIR__ . '/UserService.php';
require_once __DIR__ . '/UnauthorizedException.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../config/config.php';
require_once __DIR__ . '/../middleware/Logger.php';

use Firebase\JWT\JWT;

// Register and login (Reading 07). Both answer in the same shape,
// {"user": ..., "token": "..."}, so a new user is logged in right after
// registering. The token is a JWT signed with Config::JWT_SECRET(); the client
// sends it back in the Authorization header ("Bearer <token>").
class AuthService
{
    // A bcrypt hash of a random password, for logins with an unknown email
    // (see login()). Same cost (10) as the real hashes, so checking it takes
    // as long as checking a real one.
    private const DUMMY_HASH = '$2y$10$nK5JfQH6c3QQ6d9KCXVvgOW3WAb2c4t8SkxlQVHAGhvGV2rXOK9d6';

    public function __construct(
        private UserService $userService = new UserService(),
        private UserDao $userDao = new UserDao(),
    ) {}

    // A new account. The server decides the role: always 'user', so nobody can
    // register as an admin by sending "role": "admin". Vets and admins are
    // created by an admin (POST /users).
    public function register(array $data): array
    {
        $data['role'] = 'user';
        // validates (400), refuses a used email (409), stores only the hash
        $user = $this->userService->create($data);
        Logger::info("REGISTER user={$user['id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->createToken($user)];
    }

    public function login(array $data): array
    {
        $email = $data['email'] ?? '';
        $password = $data['password'] ?? '';
        if (!is_string($email) || !is_string($password) || trim($email) === '' || trim($password) === '') {
            throw new InvalidArgumentException("Fields 'email' and 'password' are required.");
        }
        $email = trim($email);
        // the column's length; it also keeps the LOGIN FAILED log line short
        if (mb_strlen($email) > 255) {
            throw new InvalidArgumentException("Field 'email' is too long (max 255 characters).");
        }

        // The same answer for an unknown email and a wrong password: telling
        // them apart would show an attacker which emails have an account.
        // password_verify() checks the typed password against the stored hash.
        // It's slow on purpose (bcrypt, about 60 ms), so it runs for an
        // unknown email too, against DUMMY_HASH: otherwise that answer would
        // come much faster, and the time would give the email away.
        $user = $this->userDao->getByEmail($email);
        $hash = $user === null ? self::DUMMY_HASH : $user['password_hash'];
        $passwordMatches = password_verify($password, $hash);
        if ($user === null || !$passwordMatches) {
            Logger::error("LOGIN FAILED email=$email"); // never the password
            throw new UnauthorizedException('Invalid email or password.');
        }

        unset($user['password_hash']); // never send the hash back
        Logger::info("LOGIN user={$user['id']} role={$user['role']}");
        return ['user' => $user, 'token' => $this->createToken($user)];
    }

    // The token holds who the user is (id, email, role, never the password),
    // when it was made (iat) and when it stops working (exp). HS256: it is
    // signed and checked with the same secret key.
    private function createToken(array $user): string
    {
        $payload = [
            'user' => [
                'id' => $user['id'],
                'email' => $user['email'],
                'role' => $user['role'],
            ],
            'iat' => time(),
            'exp' => time() + Config::JWT_EXPIRATION(),
        ];

        // php-jwt throws DomainException or InvalidArgumentException when the
        // secret is wrong (e.g. shorter than 32 characters). Our error handler
        // would show those as 409 or 400 with the library's message, so they
        // become a server error instead: 500, details in error.log.
        try {
            return JWT::encode($payload, Config::JWT_SECRET(), 'HS256');
        } catch (DomainException | InvalidArgumentException $e) {
            throw new RuntimeException('Could not create the login token: ' . $e->getMessage(), 0, $e);
        }
    }
}
