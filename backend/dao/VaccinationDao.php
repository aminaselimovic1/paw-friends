<?php
require_once __DIR__ . '/BaseDao.php';

class VaccinationDao extends BaseDao
{
    // The vaccinations the API returns carry the vet's name (vet_name), like
    // the vet records (VetRecordDao): only users.name, never password_hash.
    private const SELECT_WITH_VET_NAME = 'SELECT vaccinations.*, users.name AS vet_name '
        . 'FROM vaccinations JOIN users ON users.id = vaccinations.vet_id';

    public function __construct()
    {
        parent::__construct('vaccinations');
    }

    // BaseDao's getAll() and getById(), with vet_name
    public function getAll(): array
    {
        $stmt = $this->connection->prepare(self::SELECT_WITH_VET_NAME);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getById(int $id): ?array
    {
        $stmt = $this->connection->prepare(
            self::SELECT_WITH_VET_NAME . ' WHERE vaccinations.id = :id'
        );
        $stmt->execute(['id' => $id]);
        return $stmt->fetch() ?: null;
    }

    // Pet details: one pet's vaccinations, newest first, with vet_name
    public function getByPetId(int $petId): array
    {
        $stmt = $this->connection->prepare(
            self::SELECT_WITH_VET_NAME
            . ' WHERE vaccinations.pet_id = :pet_id ORDER BY vaccinations.date_given DESC'
        );
        $stmt->execute(['pet_id' => $petId]);
        return $stmt->fetchAll();
    }

    // The vaccinations one vet gave, newest first (deleting a user checks them)
    public function getByVetId(int $vetId): array
    {
        $stmt = $this->connection->prepare(
            'SELECT * FROM vaccinations WHERE vet_id = :vet_id ORDER BY date_given DESC'
        );
        $stmt->execute(['vet_id' => $vetId]);
        return $stmt->fetchAll();
    }
}
