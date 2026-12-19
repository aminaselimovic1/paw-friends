// Roles: who is logged in, and which parts of the page they see.
// Milestone 1 had a "Demo: view as" menu that chose the role. From M4 the
// role comes from the login token (services/auth-service.js): getRole()
// changed, and showLinksFor() stayed the same.

// The current role: "guest", "user", "vet" or "admin". It's read from the
// token on every call, so an expired token makes you a guest again.
// (Hiding links is only for the page: the backend checks the role itself.)
function getRole() {
  const user = AuthService.getCurrentUser();
  return user === null ? "guest" : user.role;
}

// The logged-in user's id from the token, or null for a guest. Profile, My
// applications and the dashboards ask the API for this account's data.
function getCurrentUserId() {
  const user = AuthService.getCurrentUser();
  return user === null ? null : user.id;
}

// Shows only the elements (navbar items and parts of views) whose data-roles
// list includes the role. Elements without data-roles are not touched, so
// everyone sees them.
function showLinksFor(role) {
  $("[data-roles]").each(function () {
    const allowedRoles = $(this).attr("data-roles").split(" ");
    // d-none is Bootstrap's class for display: none
    $(this).toggleClass("d-none", !allowedRoles.includes(role));
  });
}

// "Log out" (in the navbar, or a .logout-action link in a view) forgets the
// token, so you're a guest again. Its link then goes to #home.
$(document).on("click", "#logoutButton, .logout-action", function () {
  AuthService.logout();
  showLinksFor("guest");
});

// Show the right links when the page first opens
$(document).ready(function () {
  // The M1 demo menu saved its role as "demoRole" in localStorage. Nothing
  // reads it any more, so remove it from browsers that still have it.
  localStorage.removeItem("demoRole");
  showLinksFor(getRole());
});
