// Vet records (Milestone 4): the only file that calls the backend's
// /vet-records routes. Every method returns jQuery's promise from apiRequest()
// (utils/api.js). Every record has vet_name (the backend adds it with a JOIN).
const VetRecordService = {
  // GET /vet-records: every record (vets and admins; the vet dashboard)
  getAll: function () {
    return apiRequest("GET", "vet-records");
  },

  // GET /pets/{id}/vet-records: one pet's visits, newest first (logged in)
  getByPetId: function (petId) {
    return apiRequest("GET", "pets/" + petId + "/vet-records");
  },

  // POST /vet-records (vets only): {pet_id, visit_date, reason, diagnosis,
  // treatment, notes}. The vet is the logged-in vet, from the token.
  create: function (record) {
    return apiRequest("POST", "vet-records", record);
  }
};
