// Contact form (demo only: messages are not sent to the backend).
// Bound to document because the router loads the form later ("event delegation").

$(document).on("submit", "#contactForm", function (e) {
  // Stops the browser from sending the form and reloading the page
  e.preventDefault();
  checkTrimmedFields(this); // from auth.js: a field of only spaces counts as empty

  // was-validated makes Bootstrap show the red/green styles and the errors
  $(this).addClass("was-validated");

  if (!this.checkValidity()) {
    return; // invalid: stop here, the errors are shown
  }

  // Demo only: the form is validated, but no message is sent or saved.
  resetForm(this); // from auth.js: empties the form and removes the styles

  $("#contactSuccess")
    .text("This is a demo contact form. Your message has not been sent.")
    .removeClass("d-none");
});