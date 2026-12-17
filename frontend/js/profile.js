// Profile page (user, vet and admin; the role badge shows which one).
// From M4 it shows the logged-in account from the REST API
// (services/user-service.js): GET /users/{id}, with the id from the token.
//
// Reuses: getRole and getCurrentUserId (roles.js), resetForm,
// checkTrimmedFields and sendForm (auth.js).

// The account shown on the page, as the API returned it (never with a password)
let profileAccount = null;

// "Lejla Kovač" -> "LK" (the first letters of the first two words)
function getInitials(name) {
  return name.split(" ")
    .filter(function (word) { return word !== ""; })
    .slice(0, 2)
    .map(function (word) { return word[0]; })
    .join("")
    .toUpperCase();
}

// Fills the header and the read-only personal information.
// .text() puts the values in as plain text, never as HTML.
function renderProfile() {
  const role = getRole(); // from roles.js: "user", "vet", ...
  const account = profileAccount;
  $("#profileInitials").text(getInitials(account.name));
  $("#profileName").text(account.name);
  $("#profileRole").text(role.charAt(0).toUpperCase() + role.slice(1));

  $("#infoName").text(account.name);
  $("#infoEmail").text(account.email);
  $("#infoPhone").text(account.phone || "Not provided");
  $("#infoCity").text(account.city || "Not provided");
  $("#securityEmail").text(account.email);
}

// Switches the personal information card between showing and editing
function showProfileForm(editing) {
  $("#profileInfo").toggleClass("d-none", editing);
  $("#editProfileButton").toggleClass("d-none", editing);
  $("#profileForm").toggleClass("d-none", !editing);
}

// The router announces every loaded view. On this one, ask the API for the
// logged-in account, then fill the page.
$(document).on("viewLoaded", function (e, route) {
  if (route === "profile") {
    loadPageData(UserService.getById(getCurrentUserId()), function (account) { // utils/api.js
      profileAccount = account;
      renderProfile();
    });
  }
});


// ---------- B. Personal information: Edit / Save changes ----------

// "Edit": copy the current values into the form and show it
$(document).on("click", "#editProfileButton", function () {
  const account = profileAccount;
  $("#profileSaved").addClass("d-none");
  $("#editName").val(account.name);
  $("#editEmail").val(account.email);
  $("#editPhone").val(account.phone);
  $("#editCity").val(account.city);
  showProfileForm(true);
});

// "Cancel": throw the changes away and show the saved values again
$(document).on("click", "#cancelProfileButton", function () {
  resetForm(document.getElementById("profileForm")); // from auth.js
  showProfileForm(false);
});

// "Save changes" -> PUT /users/{id}. Values are trimmed; empty optional
// fields become null. No role is sent: only an admin changes roles, and the
// backend keeps a field that isn't sent. An email that another account uses
// is refused by the backend (409), and its message is shown in the form.
$(document).on("submit", "#profileForm", function (e) {
  e.preventDefault();
  checkTrimmedFields(this); // from auth.js: a name of only spaces counts as empty

  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return; // invalid: stop here, the errors are shown
  }

  const form = this;
  const changes = {
    name: $("#editName").val().trim(),
    email: $("#editEmail").val().trim(),
    phone: $("#editPhone").val().trim() || null,
    city: $("#editCity").val().trim() || null
  };
  sendForm(form, UserService.update(profileAccount.id, changes), function (account) {
    profileAccount = account; // the account as the backend saved it
    resetForm(form);
    showProfileForm(false);
    renderProfile();
    $("#profileSaved").removeClass("d-none");
  });
});


// ---------- C. Account security: change password ----------

// "Confirm new password" must match "New password" (same idea as register)
function checkNewPasswordsMatch() {
  const confirmField = document.getElementById("confirmNewPassword");
  const matches = confirmField.value === $("#newPassword").val();
  confirmField.setCustomValidity(matches ? "" : "Passwords don't match");
}

$(document).on("input", "#newPassword, #confirmNewPassword", checkNewPasswordsMatch);

// "Change password" -> PUT /users/{id}/password. The backend checks the
// current password against the stored hash (password_verify) and saves only
// a hash of the new one (password_hash). A wrong current password answers
// 400, and its message is shown in the form. You stay logged in: the token
// doesn't depend on the password.
$(document).on("submit", "#passwordForm", function (e) {
  e.preventDefault();
  checkNewPasswordsMatch();

  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return;
  }

  const form = this;
  $("#passwordChanged").addClass("d-none");
  // Passwords are never trimmed: a space can be part of one
  const request = UserService.changePassword(profileAccount.id, $("#currentPassword").val(), $("#newPassword").val());
  sendForm(form, request, function () {
    resetForm(form); // also hides any revealed password again
    $("#passwordChanged").removeClass("d-none");
  });
});
