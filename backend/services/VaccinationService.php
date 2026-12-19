<?php

require_once __DIR__ . '/BaseService.php';
require_once __DIR__ . '/../dao/VaccinationDao.php';
require_once __DIR__ . '/../dao/PetDao.php';
require_once __DIR__ . '/../dao/UserDao.php';

// The rules for vaccinations. The checks match the "Add vaccination" form on
// pet-details.html and the vet dashboard.

class VaccinationService extends BaseService
{
    // $this->vaccinationDao and BaseService's $this->dao are the same object.
    // The typed name tells PHP and the editor that it has getByPetId().
    public function __construct(
        private VaccinationDao $vaccinationDao = new VaccinationDao(),
        private PetDao $petDao = new PetDao(),
        private UserDao $userDao = new UserDao(),
    ) {
        parent::__construct($vaccinationDao);
    }

    // Pet details: one pet's vaccinations, newest first.
    // Null if there's no such pet.
    public function getByPetId(int $petId): ?array
    {
        if ($this->petDao->getById($petId) === null) {
            return null;
        }

        return $this->vaccinationDao->getByPetId($petId);
    }

    // $vetId is the logged-in vet from the token, never from the request body
    public function create(array $data, int $vetId): array
    {
        $vaccination = $this->validate($data, $vetId);
        $created = $this->dao->insert($vaccination);

        return $this->dao->getById($created['id']);
    }

    // PUT replaces the whole vaccination, so it's validated like create().
    // $currentUser is the logged-in user from the token: the vet who gave the
    // vaccination, or an admin (403 otherwise). The vaccination keeps the vet
    // who gave it, also when an admin edits it.
    // Returns null if the vaccination doesn't exist (the route answers 404).
    public function update(int $id, array $data, array $currentUser): ?array
    {
        $vaccination = $this->getById($id);

        if ($vaccination === null) {
            return null;
        }

        $this->checkCanChange($vaccination, $currentUser);
        $vaccination = $this->validate($data, $vaccination['vet_id']);
        $this->dao->update($id, $vaccination);

        return $this->dao->getById($id);
    }

    // DELETE: the vet who gave it, or an admin (403 otherwise). False if the
    // vaccination doesn't exist (the route answers 404).
    public function deleteIfAllowed(int $id, array $currentUser): bool
    {
        $vaccination = $this->getById($id);

        if ($vaccination === null) {
            return false;
        }

        $this->checkCanChange($vaccination, $currentUser);

        return $this->delete($id);
    }

    // Rule: a vaccination belongs to the vet who gave it, so no other vet
    // changes or deletes it. An admin may (to correct or remove a wrong one).
    private function checkCanChange(array $vaccination, array $currentUser): void
    {
        if ($currentUser['role'] !== 'admin' && $vaccination['vet_id'] !== $currentUser['id']) {
            throw new ForbiddenException(
                'Only the vet who gave this vaccination or an admin can change or delete it.'
            );
        }
    }

    // Checks the input and builds a new array with only the allowed fields.
    private function validate(array $data, int $vetId): array
    {
        // Rule: the pet must exist (an unknown pet is invalid input, 400).
        $petId = $this->requiredId($data, 'pet_id');
        $pet = $this->petDao->getById($petId);

        if ($pet === null) {
            throw new InvalidArgumentException(
                "Pet $petId doesn't exist."
            );
        }

        // Rule: the vet must be a vet (on create the logged-in vet, on update
        // the vet who gave the vaccination). On create RoleMiddleware already
        // answers 403 to a non-vet; this stays for a token whose role has
        // changed since.
        $vet = $this->userDao->getById($vetId);

        if ($vet === null) {
            throw new InvalidArgumentException(
                "User $vetId doesn't exist."
            );
        }

        if ($vet['role'] !== 'vet') {
            throw new DomainException(
                "Only a vet can write health records. {$vet['name']} isn't a vet."
            );
        }

        $vaccineName = $this->requiredText($data, 'vaccine_name', 100);

        // Rule: the date can't be in the future (the form's max = today),
        // and not before the pet was born.
        $dateGiven = $this->requiredPastDate($data, 'date_given');

        if ($dateGiven < $pet['birth_date']) {
            throw new InvalidArgumentException(
                "The date given can't be before {$pet['name']}'s birth date ({$pet['birth_date']})."
            );
        }

        // Rule: the next due date is optional, but must come after the date
        // given (the same day isn't "after"). It may be in the past: overdue.
        $nextDueDate = null;

        // Validate the input type before checking whether it is empty.
        // Arrays, objects and booleans now cause InvalidArgumentException
        // instead of a TypeError from trim().
        if (isset($data['next_due_date'])) {
            $nextDueValue = $this->validateTextValue(
                $data['next_due_date'],
                'next_due_date'
            );

            if ($nextDueValue !== '') {
                $nextDueDate = $this->requiredDate(
                    $data,
                    'next_due_date'
                );

                if ($nextDueDate <= $dateGiven) {
                    throw new InvalidArgumentException(
                        "Field 'next_due_date' must be after the date given."
                    );
                }
            }
        }

        return [
            'pet_id' => $petId,
            'vet_id' => $vetId,
            'vaccine_name' => $vaccineName,
            'date_given' => $dateGiven,
            'next_due_date' => $nextDueDate,
        ];
    }
}
