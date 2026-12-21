// Pets (Milestone 4): the only file that calls the backend's /pets routes.
// Every method returns jQuery's promise from apiRequest() (utils/api.js), so
// the page script adds what happens with the answer.
const PetService = {
  // GET /pets: every pet (public)
  getAll: function () {
    return apiRequest("GET", "pets");
  },

  // GET /pets/{id}: one pet (public); 404 if there's no such pet
  getById: function (id) {
    return apiRequest("GET", "pets/" + id);
  },

  // GET /pets/{id}/breed-info: the breed's temperament, life span, origin and
  // photo. The backend asks TheDogAPI or TheCatAPI (the pet's species decides).
  // "breed" is null when the pet has no breed info; 503 when the API is down.
  getBreedInfo: function (id) {
    return apiRequest("GET", "pets/" + id + "/breed-info");
  },

  // POST /pets (admins only): {shelter_id, name, species, breed_name,
  // breed_api_id, sex, birth_date, description, status}
  create: function (pet) {
    return apiRequest("POST", "pets", pet);
  },

  // PUT /pets/{id} (admins only): the same fields; photo_url isn't sent, so
  // the backend keeps the stored photo
  update: function (id, pet) {
    return apiRequest("PUT", "pets/" + id, pet);
  },

  // DELETE /pets/{id} (admins only); 409 if applications or health records
  // belong to the pet
  delete: function (id) {
    return apiRequest("DELETE", "pets/" + id);
  }
};
