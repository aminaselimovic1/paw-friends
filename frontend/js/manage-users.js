// Manage users page (admin): every account, with search, a role filter, and
// add / edit / delete in modals.
// From M4 the list comes from the REST API (services/user-service.js), and
// saving and deleting are requests to it. The backend checks the rules (a
// used email, your own role, deleting yourself or an account with history)
// and the page shows its message.
//
// Reuses: capitalizeFirstLetter (pets.js), getCurrentUserId (roles.js), and
// resetForm, checkTrimmedFields and sendForm (auth.js).

// The accounts the open page loaded (GET /users; admins only): the columns of
// the users table without password_hash. A password, even a hashed one, is
// never sent to the browser.
let users = [];

function findUserById(userId) {
  return users.find(function (user) {
    return user.id === userId;
  });
}

// The users that match the search (name or email) AND the role filter
function getFilteredUsers() {
  const search = $("#userSearch").val().trim().toLowerCase();
  const role = $("#userRoleFilter").val(); // "all", "user", "vet" or "admin"
  return users.filter(function (user) {
    const matchesSearch = user.name.toLowerCase().includes(search)
      || user.email.toLowerCase().includes(search);
    return matchesSearch && (role === "all" || user.role === role);
  });
}

// One table row, from the <template> in manage-users.html.
// .text() and .attr() put the data in as plain text, never as HTML.
// data-id on the buttons tells the click handlers which user it is.
function createUserRow(user) {
  const row = $($("#userRowTemplate").html());
  const isYou = user.id === getCurrentUserId();
  row.find(".user-name").text(user.name);
  row.find(".user-you").toggleClass("d-none", !isYou);
  row.find(".user-email").text(user.email);
  row.find(".user-role").text(capitalizeFirstLetter(user.role));
  row.find(".edit-user").attr("data-id", user.id).attr("aria-label", "Edit " + user.name);
  row.find(".delete-user").attr("data-id", user.id).attr("aria-label", "Delete " + user.name);
  // You can't delete your own account (the backend refuses it too, 403), so
  // its Delete is greyed out, like the Role field in the form. The title
  // says why (also read by screen readers).
  if (isYou) {
    row.find(".delete-user").prop("disabled", true).attr("title", "You can't delete your own account.");
  }
  return row;
}

// The table, the count, or the empty message
function renderManageUsers() {
  const shown = getFilteredUsers();
  const body = $("#userTableBody").empty();
  shown.forEach(function (user) {
    body.append(createUserRow(user));
  });

  const word = users.length === 1 ? "user" : "users";
  $("#userCount").text(shown.length === users.length
    ? users.length + " " + word
    : "Showing " + shown.length + " of " + users.length + " " + word);
  $("#userTableWrapper").toggleClass("d-none", shown.length === 0);
  $("#userEmpty").toggleClass("d-none", shown.length > 0);
}

// Asks the API for every account, then draws the table. Called when the page
// opens and after every save or delete.
function loadManageUsers() {
  loadPageData(UserService.getAll(), function (userList) { // utils/api.js
    users = userList;
    renderManageUsers();
  });
}

// After a save or delete: the message above the table, and the table again
function showUserSaved(message) {
  $("#userSaved").text(message).removeClass("d-none");
  loadManageUsers();
}

$(document).on("viewLoaded", function (e, route) {
  if (route === "manage-users") {
    loadManageUsers();
  }
});

// Search and filter
$(document).on("input", "#userSearch", renderManageUsers);
$(document).on("change", "#userRoleFilter", renderManageUsers);
$(document).on("submit", "#userFilters", function (e) {
  e.preventDefault(); // Enter in the search box would reload the page
});
$(document).on("click", "#userClearFilters", function () {
  document.getElementById("userFilters").reset();
  renderManageUsers();
});


// ---------- Add and edit (one modal) ----------

// Fills the form and opens it: an empty form for a new user, or the user's values
function openUserForm(user) {
  const isNew = user === undefined;
  const isYou = !isNew && user.id === getCurrentUserId();
  $("#userFormTitle").text(isNew ? "Add user" : "Edit " + user.name);
  $("#userId").val(isNew ? "" : user.id);
  $("#userName").val(isNew ? "" : user.name);
  $("#userEmail").val(isNew ? "" : user.email);
  $("#userRole").val(isNew ? "user" : user.role);
  // The password field only for a new user; disabled = not validated, not sent
  $("#userPasswordGroup").toggleClass("d-none", !isNew);
  $("#userPassword").prop("disabled", !isNew);
  // You can't change your own role (otherwise the last admin could lock
  // themselves out). The backend refuses it too (403).
  $("#userRole").prop("disabled", isYou);
  $("#userRoleNote").toggleClass("d-none", !isYou);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("userFormModal")).show();
}

$(document).on("click", "#addUserButton", function () {
  openUserForm();
});

$(document).on("click", ".edit-user", function () {
  openUserForm(findUserById(Number($(this).attr("data-id"))));
});

// users.email is unique: true when an account other than ownId already uses
// this email (compared lowercased), among the loaded accounts. The backend
// checks it too (409); this shows the error before sending.
function isEmailUsedByOther(email, ownId) {
  const wanted = email.trim().toLowerCase();
  return users.some(function (user) {
    return user.id !== ownId && user.email.toLowerCase() === wanted;
  });
}

// setCustomValidity() marks the field invalid, like the password match on register.
function checkUserEmailIsFree() {
  const field = document.getElementById("userEmail");
  const editedId = Number($("#userId").val()); // 0 for a new user, so it matches nobody
  const usedByOther = isEmailUsedByOther(field.value, editedId);
  field.setCustomValidity(usedByOther ? "This email is already used by another account." : "");
  // The error text under the field: "already used", or the normal one
  $("#userEmailFeedback").text(usedByOther
    ? "This email is already used by another account."
    : "Enter a valid email address, e.g. name@example.com.");
}

$(document).on("input", "#userEmail", checkUserEmailIsFree);

// "Save": POST /users (with the password, which the backend stores only as a
// hash) or PUT /users/{id}. phone and city aren't in this form: on an edit the
// backend keeps their stored values. Your own role is sent unchanged (the
// field is disabled, and the backend would refuse a change).
$(document).on("submit", "#userForm", function (e) {
  e.preventDefault();
  checkTrimmedFields(this); // from auth.js
  checkUserEmailIsFree();
  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return;
  }

  const form = this;
  const id = $("#userId").val(); // "" for a new user
  const user = {
    name: $("#userName").val().trim(),
    email: $("#userEmail").val().trim(),
    role: $("#userRole").val()
  };

  let request;
  let message;
  if (id === "") {
    user.password = $("#userPassword").val(); // never trimmed
    request = UserService.create(user);
    message = user.name + " was added.";
  } else {
    request = UserService.update(Number(id), user);
    message = "Changes to " + user.name + " were saved.";
  }
  sendForm(form, request, function () {
    bootstrap.Modal.getInstance(document.getElementById("userFormModal")).hide();
    showUserSaved(message);
  });
});

// The form closed (saved, Cancel, X or Esc): empty it for next time
$(document).on("hidden.bs.modal", "#userFormModal", function () {
  resetForm(document.getElementById("userForm")); // from auth.js
});


// ---------- Delete ----------

// Opens the delete modal: it asks first. The backend decides whether the user
// can be deleted: not your own account (403), not an account that
// applications or health records belong to (409). Its message is then shown
// in the modal.
$(document).on("click", ".delete-user", function () {
  const user = findUserById(Number($(this).attr("data-id")));
  $("#userDeleteTitle").text("Delete " + user.name + "?");
  $("#userDeleteText").text("This removes the account. It can't be undone.");
  $("#userDeleteId").val(user.id);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("userDeleteModal")).show();
});

// "Delete" in the modal -> DELETE /users/{id}
$(document).on("submit", "#userDeleteForm", function (e) {
  e.preventDefault();
  const user = findUserById(Number($("#userDeleteId").val()));
  sendForm(this, UserService.delete(user.id), function () {
    bootstrap.Modal.getInstance(document.getElementById("userDeleteModal")).hide();
    showUserSaved(user.name + " was deleted.");
  });
});

// The delete modal closed: hide an error from the last try
$(document).on("hidden.bs.modal", "#userDeleteModal", function () {
  resetForm(document.getElementById("userDeleteForm")); // from auth.js
});
