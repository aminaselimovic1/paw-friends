// Vaccinations (Milestone 4): the only file that calls the backend's
// /vaccinations routes. Every method returns jQuery's promise from
// apiRequest() (utils/api.js). Every vaccination has vet_name (a JOIN).
const VaccinationService = {
  // GET /vaccinations: every vaccination (vets and admins; the vet dashboard)
  getAll: function () {
    return apiRequest("GET", "vaccinations");
  },

  // GET /pets/{id}/vaccinations: one pet's vaccinations, newest first (logged in)
  getByPetId: function (petId) {
    return apiRequest("GET", "pets/" + petId + "/vaccinations");
  },

  // POST /vaccinations (vets only): {pet_id, vaccine_name, date_given,
  // next_due_date}. The vet is the logged-in vet, from the token.
  create: function (vaccination) {
    return apiRequest("POST", "vaccinations", vaccination);
  }
};
