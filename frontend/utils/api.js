// The shared AJAX helper (Milestone 4): the backend's address, the login
// token in localStorage, and apiRequest(), which every service file in
// services/ uses to call the backend. Views and page scripts never call
// $.ajax themselves; they call a service. loadPageData() (at the end) is how
// the page scripts load their data through those services.

// The backend, relative to frontend/index.html:
// /AminaSelimovic/paw-friends/frontend/ -> /AminaSelimovic/paw-friends/backend/
const API_BASE_URL = "../backend/";


// ---------- The login token ----------

// Reading 07: the token is kept in localStorage, so it survives a page reload.
// Any script on the page can read it, which is why the backend never trusts
// the browser: it checks the token's signature on every request.
const TOKEN_KEY = "token";

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function saveToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function removeToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// The token's middle part (the payload): {user: {id, email, role}, iat, exp}.
// It's only base64url-encoded, not encrypted, so the browser can read it. It
// can't change it: the signature would no longer match, and the backend would
// answer 401. Returns null if there's no token, it's broken, or it has expired.
function getTokenPayload() {
  const token = getToken();

  if (token === null) {
    return null;
  }

  try {
    // base64url uses - and _ where base64 uses + and /; atob() reads base64.
    // (PHP writes the JSON with only ASCII characters, so atob() is enough.)
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));

    // exp is in seconds, Date.now() in milliseconds
    if (payload.exp * 1000 <= Date.now()) {
      removeToken(); // expired: the backend would refuse it anyway
      return null;
    }

    return payload;
  } catch (error) {
    removeToken(); // not a token we can read
    return null;
  }
}


// ---------- Requests ----------

// Sends one request to the backend and returns jQuery's promise, so the caller
// adds .done() for the answer and .fail() for an error. "data" goes as JSON.
// When there's a token, it's sent as "Authorization: Bearer <token>".
function apiRequest(method, path, data) {
  const token = getToken();

  return $.ajax({
    url: API_BASE_URL + path,
    method: method,
    contentType: "application/json",
    data: data === undefined ? undefined : JSON.stringify(data),
    dataType: "json",
    headers: token === null ? {} : { Authorization: "Bearer " + token }
  }).fail(function (xhr) {
    // 401 although a token was sent: it has expired or is no longer valid.
    // Only log out if the rejected token is still the current token.
    // This prevents multiple simultaneous 401 responses from redirecting
    // to the login page more than once and corrupting the return address.
    // A wrong password at login also gives 401, but no token is sent then,
    // so the login form shows that error itself.
    if (xhr.status === 401 && token !== null && getToken() === token) {
      removeToken();
      showLinksFor("guest"); // from js/roles.js

      const page = window.location.hash.substring(1);
      window.location.hash = "#login?next=" + encodeURIComponent(page);
    }
  });
}

// The backend's error text from {"error": "..."}, e.g. "Invalid email or
// password." (401) or "Only admin accounts can do this." (403). A general
// text when there's no such answer (the backend is down, no network).
function getErrorMessage(xhr) {
  if (xhr.responseJSON && xhr.responseJSON.error) {
    return xhr.responseJSON.error;
  }

  return "Something went wrong. Please try again later.";
}


// ---------- Loading a page's data ----------

// A page couldn't load its data: the backend's message in the red alert above
// the page (#pageError in index.html). The router hides it on the next page.
function showPageError(xhr) {
  $("#pageError").text(getErrorMessage(xhr)).removeClass("d-none");
}

// Every page loads its data with this. "request" is one service call, or
// several sent together with $.when(...). When the answer arrives,
// onSuccess(...) draws the page: with one request it gets the data; with
// $.when each request's answer is an array [data, status, xhr], so the
// data is answer[0]. If a request fails, onError(xhr) runs, or by default
// showPageError(xhr).
// The address is remembered first: an answer that arrives after you've moved
// to another page (or another pet) is dropped, because drawing it would put
// old data into the page you're on now.
function loadPageData(request, onSuccess, onError) {
  const hash = window.location.hash;

  request
    .done(function (...answers) {
      if (window.location.hash === hash) {
        onSuccess(...answers);
      }
    })
    .fail(function (xhr) {
      if (window.location.hash !== hash) {
        return;
      }

      if (onError) {
        onError(xhr);
      } else {
        showPageError(xhr);
      }
    });
}