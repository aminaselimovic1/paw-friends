<?php
require_once __DIR__ . '/BaseDao.php';

class VetRecordDao extends BaseDao
{
    // The records the API returns carry the vet's name (vet_name) from the
    // users table: the pages show it, and only admins may read GET /users.
    // Only users.name is selected, never users.* (that has password_hash).
    // A JOIN finds a user for every record: vet_id is NOT NULL and a foreign key.
    private const SELECT_WITH_VET_NAME = 'SELECT vet_records.*, users.name AS vet_name '
        . 'FROM vet_records JOIN users ON users.id = vet_records.vet_id';

    public function __construct()
    {
        parent::__construct('vet_records');
    }

    // BaseDao's getAll() and getById(), with vet_name (the vet dashboard,
    // GET /vet-records/{id}, and the answer after a save)
    public function getAll(): array
    {
        $stmt = $this->connection->prepare(self::SELECT_WITH_VET_NAME);
        $stmt->execute();
        return $stmt->fetchAll();
    }

    public function getById(int $id): ?array
    {
        $stmt = $this->connection->prepare(
            self::SELECT_WITH_VET_NAME . ' WHERE vet_records.id = :id'
        );
        $stmt->execute(['id' => $id]);
        return $stmt->fetch() ?: null;
    }

    // Pet details: one pet's vet visits, newest first, with vet_name
    public function getByPetId(int $petId): array
    {
        $stmt = $this->connection->prepare(
            self::SELECT_WITH_VET_NAME
            . ' WHERE vet_records.pet_id = :pet_id ORDER BY vet_records.visit_date DESC'
        );
        $stmt->execute(['pet_id' => $petId]);
        return $stmt->fetchAll();
    }

    // The visits one vet wrote, newest first (deleting a user checks them)
    public function getByVetId(int $vetId): array
    {
        $stmt = $this->connection->prepare(
            'SELECT * FROM vet_records WHERE vet_id = :vet_id ORDER BY visit_date DESC'
        );
        $stmt->execute(['vet_id' => $vetId]);
        return $stmt->fetchAll();
    }
}
