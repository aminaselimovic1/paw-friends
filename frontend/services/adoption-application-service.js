// Adoption applications (Milestone 4): the only file that calls the backend's
// application routes. Every method returns jQuery's promise from apiRequest()
// (utils/api.js). The applicant and the reviewer come from the token on the
// backend, so they're never sent from here.
const AdoptionApplicationService = {
  // GET /adoption-applications: every application (admins only)
  getAll: function () {
    return apiRequest("GET", "adoption-applications");
  },

  // GET /users/{id}/adoption-applications: one user's applications, newest
  // first (your own, or any user's for an admin)
  getByUserId: function (userId) {
    return apiRequest("GET", "users/" + userId + "/adoption-applications");
  },

  // GET /pets/{id}/adoption-applications: one pet's applications (admins
  // only; the pet status warning on pet details)
  getByPetId: function (petId) {
    return apiRequest("GET", "pets/" + petId + "/adoption-applications");
  },

  // POST /adoption-applications (users only): {pet_id, message}. 409 if the
  // pet is adopted or you already have a pending application for it.
  create: function (application) {
    return apiRequest("POST", "adoption-applications", application);
  },

  // PUT /adoption-applications/{id} (admins only): the review, status
  // "approved" or "rejected". The backend also changes the pet's status.
  review: function (id, status) {
    return apiRequest("PUT", "adoption-applications/" + id, { status: status });
  },

  // DELETE /adoption-applications/{id} (admins only). Deleting a pending
  // application affects the pet like a rejection (the backend's rule).
  delete: function (id) {
    return apiRequest("DELETE", "adoption-applications/" + id);
  }
};
