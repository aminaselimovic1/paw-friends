<?php
require_once __DIR__ . '/BaseService.php';
require_once __DIR__ . '/../dao/VetRecordDao.php';
require_once __DIR__ . '/../dao/PetDao.php';
require_once __DIR__ . '/../dao/UserDao.php';

// The rules for vet records (a vet's visit notes). The checks match the
// "Add vet visit" form on pet-details.html and the vet dashboard.
class VetRecordService extends BaseService
{
    // $this->vetRecordDao and BaseService's $this->dao are the same object.
    // The typed name tells PHP and the editor that it has getByPetId().
    public function __construct(
        private VetRecordDao $vetRecordDao = new VetRecordDao(),
        private PetDao $petDao = new PetDao(),
        private UserDao $userDao = new UserDao(),
    ) {
        parent::__construct($vetRecordDao);
    }

    // Pet details: one pet's visits, newest first. Null if there's no such pet.
    public function getByPetId(int $petId): ?array
    {
        if ($this->petDao->getById($petId) === null) {
            return null;
        }
        return $this->vetRecordDao->getByPetId($petId);
    }

    // $vetId is the logged-in vet from the token, never from the request body
    public function create(array $data, int $vetId): array
    {
        $record = $this->validate($data, $vetId);
        $created = $this->dao->insert($record);
        return $this->dao->getById($created['id']);
    }

    // PUT replaces the whole record, so it's validated like create().
    // $currentUser is the logged-in user from the token: the vet who wrote the
    // record, or an admin (403 otherwise). The record keeps the vet who wrote
    // it, also when an admin edits it.
    // Returns null if the record doesn't exist (the route answers 404).
    public function update(int $id, array $data, array $currentUser): ?array
    {
        $record = $this->getById($id);
        if ($record === null) {
            return null;
        }
        $this->checkCanChange($record, $currentUser);
        $record = $this->validate($data, $record['vet_id']);
        $this->dao->update($id, $record);
        return $this->dao->getById($id);
    }

    // DELETE: the vet who wrote it, or an admin (403 otherwise). False if the
    // record doesn't exist (the route answers 404).
    public function deleteIfAllowed(int $id, array $currentUser): bool
    {
        $record = $this->getById($id);
        if ($record === null) {
            return false;
        }
        $this->checkCanChange($record, $currentUser);
        return $this->delete($id);
    }

    // Rule: a visit's notes belong to the vet who wrote them, so no other
    // vet changes or deletes them. An admin may (to correct or remove a
    // wrong record).
    private function checkCanChange(array $record, array $currentUser): void
    {
        if ($currentUser['role'] !== 'admin' && $record['vet_id'] !== $currentUser['id']) {
            throw new ForbiddenException('Only the vet who wrote this record or an admin can change or delete it.');
        }
    }

    // Checks the input and builds a new array with only the allowed fields.
    private function validate(array $data, int $vetId): array
    {
        // Rule: the pet must exist (an unknown pet is invalid input, 400)
        $petId = $this->requiredId($data, 'pet_id');
        $pet = $this->petDao->getById($petId);
        if ($pet === null) {
            throw new InvalidArgumentException("Pet $petId doesn't exist.");
        }

        // Rule: the vet must be a vet (on create the logged-in vet, on update
        // the vet who wrote the record). On create RoleMiddleware already
        // answers 403 to a non-vet; this stays for a token whose role has
        // changed since.
        $vet = $this->userDao->getById($vetId);
        if ($vet === null) {
            throw new InvalidArgumentException("User $vetId doesn't exist.");
        }
        if ($vet['role'] !== 'vet') {
            throw new DomainException("Only a vet can write health records. {$vet['name']} isn't a vet.");
        }

        // Rule: the date can't be in the future (the form's max = today),
        // and not before the pet was born
        $visitDate = $this->requiredPastDate($data, 'visit_date');
        if ($visitDate < $pet['birth_date']) {
            throw new InvalidArgumentException("The visit date can't be before {$pet['name']}'s birth date ({$pet['birth_date']}).");
        }

        return [
            'pet_id' => $petId,
            'vet_id' => $vetId,
            'visit_date' => $visitDate,
            'reason' => $this->requiredText($data, 'reason', 150),
            'diagnosis' => $this->optionalText($data, 'diagnosis', 255),
            'treatment' => $this->optionalText($data, 'treatment', 255),
            'notes' => $this->optionalText($data, 'notes', 1000),
        ];
    }
}
