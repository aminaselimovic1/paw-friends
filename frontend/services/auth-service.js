// Login, register and logout (Milestone 4): the only file that calls the
// backend's /auth routes. It uses apiRequest() and the token functions from
// utils/api.js. The forms that call it are in js/auth.js.
const AuthService = {
  // POST /auth/login. On success the backend answers {user, token}: the token
  // is saved, so every later request sends it. A wrong email or password
  // answers 401 with {"error": "Invalid email or password."}.
  login: function (email, password) {
    return apiRequest("POST", "auth/login", { email: email, password: password })
      .done(function (answer) {
        saveToken(answer.token);
      });
  },

  // POST /auth/register: {name, email, password, phone}. The backend always
  // makes a "user" and answers like login, so the new user is logged in at
  // once. A used email answers 409, invalid data 400.
  register: function (account) {
    return apiRequest("POST", "auth/register", account)
      .done(function (answer) {
        saveToken(answer.token);
      });
  },

  // Logging out only forgets the token: the backend keeps no login state
  // (Reading 07, "stateless"). The token itself stays valid until it expires.
  logout: function () {
    removeToken();
  },

  // The logged-in user from the token: {id, email, role}, or null for a guest
  getCurrentUser: function () {
    const payload = getTokenPayload();
    return payload === null ? null : payload.user;
  }
};
