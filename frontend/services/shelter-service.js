// Shelters (Milestone 4): the only file that calls the backend's /shelters
// routes. Every method returns jQuery's promise from apiRequest() (utils/api.js).
const ShelterService = {
  // GET /shelters: every shelter (public)
  getAll: function () {
    return apiRequest("GET", "shelters");
  },

  // GET /shelters/{id}: one shelter (public); 404 if there's no such shelter
  getById: function (id) {
    return apiRequest("GET", "shelters/" + id);
  },

  // GET /shelters/{id}/pets: the shelter's pets, all statuses (public)
  getPets: function (id) {
    return apiRequest("GET", "shelters/" + id + "/pets");
  },

  // POST /shelters (admins only): {name, address, city, phone, email,
  // description, opening_hours, latitude, longitude}
  create: function (shelter) {
    return apiRequest("POST", "shelters", shelter);
  },

  // PUT /shelters/{id} (admins only): the same fields
  update: function (id, shelter) {
    return apiRequest("PUT", "shelters/" + id, shelter);
  },

  // DELETE /shelters/{id} (admins only); 409 while the shelter has pets
  delete: function (id) {
    return apiRequest("DELETE", "shelters/" + id);
  }
};
