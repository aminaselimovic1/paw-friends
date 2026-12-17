<?php
require_once __DIR__ . '/BaseService.php';
require_once __DIR__ . '/../dao/UserDao.php';
require_once __DIR__ . '/../dao/AdoptionApplicationDao.php';
require_once __DIR__ . '/../dao/VetRecordDao.php';
require_once __DIR__ . '/../dao/VaccinationDao.php';
require_once __DIR__ . '/../middleware/Logger.php';

// The rules for user accounts. The checks match the register, profile and
// manage-users forms. The password is stored only as a hash, and the hash
// never leaves this service: every method that returns a user removes it.
class UserService extends BaseService
{
    private const ROLES = ['user', 'vet', 'admin'];

    // The admin's form sends name, email and role; the profile form sends
    // name, email, phone and city. If a request doesn't send one of these
    // fields, update() keeps the stored value (same idea as pets' photo_url).
    private const KEPT_IF_NOT_SENT = ['role', 'phone', 'city'];

    // $this->userDao and BaseService's $this->dao are the same object.
    // The typed name tells PHP and the editor that it has getByEmail().
    public function __construct(
        private UserDao $userDao = new UserDao(),
        private AdoptionApplicationDao $applicationDao = new AdoptionApplicationDao(),
        private VetRecordDao $vetRecordDao = new VetRecordDao(),
        private VaccinationDao $vaccinationDao = new VaccinationDao(),
    ) {
        parent::__construct($userDao);
    }

    public function getAll(): array
    {
        return array_map(fn ($user) => $this->withoutPassword($user), parent::getAll());
    }

    public function getById(int $id): ?array
    {
        $user = parent::getById($id);
        return $user === null ? null : $this->withoutPassword($user);
    }

    // GET /users/{id}: your own account, or any account for an admin (403)
    public function getAccount(int $id, array $currentUser): ?array
    {
        $this->checkOwnerOrAdmin($id, $currentUser);
        return $this->getById($id);
    }

    public function create(array $data): array
    {
        $user = $this->validate($data);
        $password = $this->validatePassword($data);
        $this->checkEmailIsFree($user['email'], null);

        // password_hash() makes a bcrypt hash with a random salt; the password
        // itself is never stored. Login (M4) checks it with password_verify().
        $user['password_hash'] = password_hash($password, PASSWORD_DEFAULT);
        $created = $this->dao->insert($user);
        return $this->getById($created['id']); // without password_hash
    }

    // PUT changes the account's data, never the password: changing a password
    // needs the current one (the profile form asks for it), so it has its own
    // route and method, changePassword() below. "password" in the body is
    // ignored here (not in the allow-list).
    // Returns null if the user doesn't exist (the route answers 404).
    // $currentUser (from the token): your own account, or any account for an
    // admin (403). Only an admin changes roles: anyone else's "role" is
    // ignored, so nobody can make themselves an admin. An admin can't change
    // their own role either, or the last admin could lock everyone out (403).
    public function update(int $id, array $data, array $currentUser): ?array
    {
        $this->checkOwnerOrAdmin($id, $currentUser);
        $current = $this->getById($id);
        if ($current === null) {
            return null;
        }
        if ($currentUser['role'] !== 'admin') {
            unset($data['role']); // then the stored role is kept (below)
        }
        $user = $this->validate($data);
        foreach (self::KEPT_IF_NOT_SENT as $field) {
            if (!array_key_exists($field, $data)) {
                $user[$field] = $current[$field];
            }
        }
        if ($id === $currentUser['id'] && $user['role'] !== $current['role']) {
            throw new ForbiddenException("You can't change your own role.");
        }
        $this->checkEmailIsFree($user['email'], $id);
        $this->dao->update($id, $user);
        return $this->getById($id);
    }

    // PUT /users/{id}/password (the profile's "Change password" form): only
    // your own password, also for an admin (403), because it needs the current
    // password, which only the owner knows. password_verify() checks it against
    // the stored hash, like login; only a hash of the new one is saved.
    // A wrong current password is 400, not 401: in this API 401 means "your
    // token isn't valid", and the frontend would log you out.
    // Returns false if the user doesn't exist (the route answers 404).
    public function changePassword(int $id, array $data, array $currentUser): bool
    {
        if ($id !== $currentUser['id']) {
            throw new ForbiddenException('You can only change your own password.');
        }
        $user = $this->userDao->getById($id); // the DAO's row: with password_hash
        if ($user === null) {
            return false;
        }
        $currentPassword = $data['current_password'] ?? '';
        if (!is_string($currentPassword) || $currentPassword === '') {
            throw new InvalidArgumentException("Field 'current_password' is required.");
        }
        $newPassword = $this->validatePassword($data, 'new_password');
        if (!password_verify($currentPassword, $user['password_hash'])) {
            Logger::error("PASSWORD CHANGE FAILED user=$id"); // never the password
            throw new InvalidArgumentException('Your current password is wrong.');
        }
        $this->dao->update($id, ['password_hash' => password_hash($newPassword, PASSWORD_DEFAULT)]);
        Logger::info("PASSWORD CHANGED user=$id");
        return true;
    }

    // DELETE /users/{id} (admins only): never your own account (403), or the
    // last admin could lock everyone out. The other rules are in delete().
    public function deleteAccount(int $id, array $currentUser): bool
    {
        if ($id === $currentUser['id']) {
            throw new ForbiddenException("You can't delete your own account.");
        }
        return $this->delete($id);
    }

    // A user that other rows point to can't be deleted: their applications,
    // the applications they reviewed (admins) and the health records they
    // wrote (vets) would lose their owner. The database refuses it too.
    public function delete(int $id): bool
    {
        $user = $this->getById($id);
        if ($user === null) {
            return false;
        }
        $historyCount = count($this->applicationDao->getByUserId($id))
            + count($this->applicationDao->getByReviewerId($id))
            + count($this->vetRecordDao->getByVetId($id))
            + count($this->vaccinationDao->getByVetId($id));
        if ($historyCount > 0) {
            throw new DomainException(
                "{$user['name']} can't be deleted: $historyCount application(s) or health record(s) "
                . 'belong to this account and would lose their owner.'
            );
        }
        return $this->dao->delete($id);
    }

    // users.email is UNIQUE: no two accounts may share an email, because
    // login finds the account by its email. A clash is a broken rule (409).
    // The column's collation ignores upper/lower case, so getByEmail() finds
    // "Lejla@Example.com" for "lejla@example.com" too.
    private function checkEmailIsFree(string $email, ?int $ownId): void
    {
        $other = $this->userDao->getByEmail($email);
        if ($other !== null && $other['id'] !== $ownId) {
            throw new DomainException('This email is already used by another account.');
        }
    }

    private function withoutPassword(array $user): array
    {
        unset($user['password_hash']);
        return $user;
    }

    // The same rule as register: at least 8 characters, not only spaces.
    // Not trimmed: spaces are allowed inside and around a password.
    // $field: "password" (a new account) or "new_password" (changePassword).
    private function validatePassword(array $data, string $field = 'password'): string
    {
        $password = $data[$field] ?? '';
        if (!is_string($password) || trim($password) === '') {
            throw new InvalidArgumentException("Field '$field' is required.");
        }
        if (mb_strlen($password) < 8) {
            throw new InvalidArgumentException("Field '$field' must have at least 8 characters.");
        }
        // bcrypt (password_hash) uses only the first 72 bytes and silently
        // ignores the rest, so a longer password is refused. strlen() counts
        // bytes: a letter like č is 2 bytes.
        if (strlen($password) > 72) {
            throw new InvalidArgumentException("Field '$field' is too long (max 72 bytes; a letter like č counts as 2).");
        }
        return $password;
    }

    // Checks the input and builds a new array with only the allowed fields.
    // password_hash is not one of them: only create() sets it, from the password.
    private function validate(array $data): array
    {
        $name = $this->requiredText($data, 'name', 100);
        if (mb_strlen($name) < 2) {
            throw new InvalidArgumentException("Field 'name' must have at least 2 characters.");
        }

        $email = $this->requiredText($data, 'email', 255);
        if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
            throw new InvalidArgumentException("Field 'email' must be a valid email address.");
        }

        // A new account is a 'user' unless a role is sent (the column's default)
        $role = array_key_exists('role', $data) ? $this->requiredChoice($data, 'role', self::ROLES) : 'user';

        $phone = $this->optionalText($data, 'phone', 50);
        if ($phone !== null && !preg_match(self::PHONE_PATTERN, $phone)) {
            throw new InvalidArgumentException("Field 'phone' must have 6 to 15 digits, with + only at the start.");
        }

        return [
            'name' => $name,
            'email' => $email,
            'role' => $role,
            'phone' => $phone,
            'city' => $this->optionalText($data, 'city', 100),
        ];
    }
}
