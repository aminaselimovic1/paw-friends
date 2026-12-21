// Login and register forms. From M4 they send the data to the backend through
// services/auth-service.js, which saves the login token.
// The router loads the views later, so every event is bound to document
// ("event delegation"): it also works for forms that don't exist yet.

// ---------- Show/hide password ----------

// Switches a password field between hidden (type="password") and visible (type="text")
function setPasswordVisible(button, visible) {
  $(button).siblings("input").attr("type", visible ? "text" : "password");
  $(button).attr("aria-label", visible ? "Hide password" : "Show password");
  $(button).find("i").attr("class", visible ? "bi bi-eye-slash" : "bi bi-eye");
}

$(document).on("click", ".password-toggle", function () {
  const isHidden = $(this).siblings("input").attr("type") === "password";
  setPasswordVisible(this, isHidden);
});


// ---------- Sending a form to the backend (every form) ----------

// "request" is the service call that sends the form's data. While it runs,
// the form's submit button(s) are disabled (no second click) and an old error
// is hidden. If the backend refuses, its message is shown in the form's
// .form-error alert, e.g. "Invalid email or password." or "This email is
// already used by another account." On success, onSuccess(answer) runs.
//
// A clicked button has the focus, and disabling it moves the focus to the
// page (body). In a modal that breaks the keyboard: Bootstrap closes a modal
// on Esc only when the focus is inside it. So after an error the button gets
// the focus back. The callbacks run in the order they were added: on an
// error, .always (enable) runs first, then .fail (a disabled button can't
// take the focus).
function sendForm(form, request, onSuccess) {
  const buttons = $(form).find('button[type="submit"]');
  const errorAlert = $(form).find(".form-error");
  const focusedButton = buttons.filter(":focus"); // empty if Enter was pressed in a field
  buttons.prop("disabled", true);
  errorAlert.addClass("d-none");

  request
    .done(onSuccess)
    .always(function () {
      buttons.prop("disabled", false);
    })
    .fail(function (xhr) {
      errorAlert.text(getErrorMessage(xhr)).removeClass("d-none"); // utils/api.js
      focusedButton.trigger("focus");
    });
}

// A modal opens for a new action: hide the green message of the last one
// (.saved-message, e.g. "Test Shelter D2 was deleted."), so it isn't shown
// next to a new error.
$(document).on("show.bs.modal", function () {
  $(".saved-message").addClass("d-none");
});


// ---------- Login ----------

$(document).on("submit", "#loginForm", function (e) {
  // Stops the browser from sending the form and reloading the page
  e.preventDefault();

  // was-validated makes Bootstrap show the red/green styles and the errors
  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return; // invalid: stop here, the errors are shown
  }

  // The password isn't trimmed: a space can be part of it
  const request = AuthService.login($("#loginEmail").val().trim(), $("#loginPassword").val());
  sendForm(this, request, function () {
    // The token is saved: show the links of the new role
    showLinksFor(getRole()); // from roles.js

    // Back to the page that sent you here (#login?next=my-applications), or
    // home. Only the part after # changes, so "next" can't lead to another
    // site, and the router still checks that the new role may open the page.
    const next = getHashParam("next"); // from router.js
    window.location.hash = next ? "#" + next : "#home";
  });
});


// ---------- Register ----------

// "Confirm password" must match "Password". An empty custom message means
// valid; any other text makes the field invalid, so its error is shown.
function checkPasswordsMatch() {
  const confirmField = document.getElementById("registerConfirmPassword");
  const matches = confirmField.value === $("#registerPassword").val();
  confirmField.setCustomValidity(matches ? "" : "Passwords don't match");
}

$(document).on("input", "#registerPassword, #registerConfirmPassword", checkPasswordsMatch);

// ---------- Spaces at the start and end don't count (every form) ----------

// The browser's required and minlength look at the value as typed, so a name
// of only spaces passes them. This checks the trimmed value instead: "   "
// counts as empty, and " a " as 1 character. A field that fails gets a
// custom error (setCustomValidity, like the password match), so Bootstrap
// shows its normal message. The save code trims the values too (.trim()).
// (We can't just trim the field and check again: minlength only checks
// values typed by the user, not values set by JavaScript.)
// Passwords aren't included: a space can be part of a password, so it's
// never trimmed. pattern=".*\S.*" on the new-password fields refuses only spaces.
function checkTrimmedField(field) {
  const length = field.value.trim().length;
  let tooShort = false;
  if (length === 0) {
    tooShort = field.required; // only spaces = empty
  } else if (field.minLength > 0) { // minLength is -1 when there's no minlength
    tooShort = length < field.minLength;
  }
  field.setCustomValidity(tooShort ? "Too short" : "");
}

// Password fields are skipped by their autocomplete ("current-password" or
// "new-password"), not by their type: "Show password" turns a password field
// into type="text", and it must still not be trimmed. (Before this, a shown
// " 1234567 " counted as 7 characters, and the "Too short" error stayed after
// hiding it again, so a valid password blocked the form.)
const trimmedFieldSelector = 'input[type="text"]:not([autocomplete$="password"]), input[type="tel"], textarea';

// Checks every text field of a form. Call it before form.checkValidity().
function checkTrimmedFields(form) {
  $(form).find(trimmedFieldSelector).each(function () {
    checkTrimmedField(this);
  });
}

// While typing, so the red/green style follows the trimmed value
$(document).on("input", trimmedFieldSelector, function () {
  checkTrimmedField(this);
});


// Empties a form and removes its validation styles and its backend error
function resetForm(form) {
  form.reset();
  $(form).removeClass("was-validated");
  $(form).find(".form-error").addClass("d-none");
  // form.reset() clears the values but not the attributes, so a revealed
  // password would stay type="text". Hide them all again.
  $(form).find(".password-toggle").each(function () {
    setPasswordVisible(this, false);
  });
}

$(document).on("submit", "#registerForm", function (e) {
  e.preventDefault();
  checkTrimmedFields(this);
  checkPasswordsMatch();

  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return;
  }

  // The backend creates the account with the role "user" and answers with a
  // token, so the new user is logged in right away. An empty phone is stored
  // as "no phone". "Confirm password" and the terms are checked only here.
  const account = {
    name: $("#registerName").val().trim(),
    email: $("#registerEmail").val().trim(),
    phone: $("#registerPhone").val().trim(),
    password: $("#registerPassword").val()
  };
  sendForm(this, AuthService.register(account), function () {
    showLinksFor(getRole()); // from roles.js
    window.location.hash = "#home";
  });
});
