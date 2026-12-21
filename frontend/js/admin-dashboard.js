// Admin dashboard (admin): an overview of the system, the applications
// waiting for review, and links to the manage pages.
// From M4 the numbers come from the REST API, and the admin is the logged-in
// user from the token (getCurrentUserId() in roles.js).
//
// Reuses: pets (pets.js), shelters (shelters.js), users and findUserById
// (manage-users.js), applications and formatDate (my-applications.js),
// fillPetLink (vet-dashboard.js), and getApplicantName and getPetName
// (manage-applications.js).

// How many pets have this status ("available", "pending" or "adopted")
function countPetsWithStatus(status) {
  return pets.filter(function (pet) { return pet.status === status; }).length;
}

// The pending applications, oldest first (first come, first served)
function getPendingApplications() {
  return applications
    .filter(function (application) { return application.status === "pending"; })
    .sort(function (a, b) { return a.created_at.localeCompare(b.created_at); });
}

// One row of the "waiting for review" table, from the <template>.
// .text() and .attr() put the data in as plain text, never as HTML.
function createPendingRow(application) {
  const row = $($("#adminPendingRowTemplate").html());
  row.find(".pending-applicant").text(getApplicantName(application));
  fillPetLink(row.find(".pending-pet"), application.pet_id);
  row.find(".pending-date").text(formatDate(application.created_at));
  // Opens the applications page with this review open (manage-applications.js)
  row.find(".pending-review")
    .attr("href", "#manage-applications?review=" + application.id)
    .attr("aria-label", "Review " + getApplicantName(application) + "'s application for " + getPetName(application));
  return row;
}

function renderAdminDashboard() {
  const pending = getPendingApplications();

  // Header: "Welcome back, Selma" (the first word of the name) and today's overview
  $("#adminFirstName").text(findUserById(getCurrentUserId()).name.split(" ")[0]);
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric"
  });
  let pendingText = pending.length + " applications are waiting for review.";
  if (pending.length === 0) {
    pendingText = "No applications are waiting for review.";
  } else if (pending.length === 1) {
    pendingText = "1 application is waiting for review.";
  }
  $("#adminOverview").text(today + " · " + pendingText);

  // Summary cards
  $("#adminPendingCount").text(pending.length);
  $("#adminAvailableCount").text(countPetsWithStatus("available"));
  $("#adminAdoptedCount").text(countPetsWithStatus("adopted"));
  $("#adminUserCount").text(users.filter(function (user) { return user.role === "user"; }).length);

  // The first 5 pending applications
  const body = $("#adminPendingTableBody").empty();
  pending.slice(0, 5).forEach(function (application) {
    body.append(createPendingRow(application));
  });
  $("#adminPendingTableWrapper").toggleClass("d-none", pending.length === 0);
  $("#adminNoPending").toggleClass("d-none", pending.length > 0);

  // How many items each manage page has
  $("#adminPetTotal").text(pets.length);
  $("#adminShelterTotal").text(shelters.length);
  $("#adminAccountTotal").text(users.length);
  $("#adminApplicationTotal").text(applications.length);
}

// The router announces every loaded view. On this one, ask the API for the
// pets, shelters, users and applications (admins may read them all), all at
// once, then draw the dashboard.
$(document).on("viewLoaded", function (e, route) {
  if (route === "admin-dashboard") {
    const request = $.when(
      PetService.getAll(),
      ShelterService.getAll(),
      UserService.getAll(),
      AdoptionApplicationService.getAll()
    );
    loadPageData(request, function (petAnswer, shelterAnswer, userAnswer, applicationAnswer) { // utils/api.js
      pets = petAnswer[0];
      shelters = shelterAnswer[0];
      users = userAnswer[0];
      applications = applicationAnswer[0];
      renderAdminDashboard();
    });
  }
});
