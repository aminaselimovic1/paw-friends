// User accounts (Milestone 4): the only file that calls the backend's /users
// routes (login and register are in auth-service.js). Every method returns
// jQuery's promise from apiRequest() (utils/api.js). The answers never
// contain a password or its hash.
const UserService = {
  // GET /users: every account (admins only)
  getAll: function () {
    return apiRequest("GET", "users");
  },

  // GET /users/{id}: your own account, or any account for an admin
  getById: function (id) {
    return apiRequest("GET", "users/" + id);
  },

  // POST /users (admins only): {name, email, role, password}. The backend
  // stores only a hash of the password.
  create: function (user) {
    return apiRequest("POST", "users", user);
  },

  // PUT /users/{id}: {name, email, ...}; fields that aren't sent keep their
  // stored value. Only an admin changes roles, never their own (403).
  update: function (id, user) {
    return apiRequest("PUT", "users/" + id, user);
  },

  // DELETE /users/{id} (admins only); 403 for your own account, 409 if
  // applications or health records belong to the account
  delete: function (id) {
    return apiRequest("DELETE", "users/" + id);
  },

  // PUT /users/{id}/password: only your own. 400 if the current password is
  // wrong or the new one is too short.
  changePassword: function (id, currentPassword, newPassword) {
    return apiRequest("PUT", "users/" + id + "/password", {
      current_password: currentPassword,
      new_password: newPassword
    });
  }
};
