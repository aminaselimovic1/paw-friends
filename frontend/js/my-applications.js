// My applications page (user only).
// From M4 the user's applications come from the REST API
// (services/adoption-application-service.js), with the pets and shelters for
// the cards' names and photos.
//
// Reuses: pets and addShelterNames (pets.js), shelters (shelters.js) and
// getCurrentUserId (roles.js).

// The adoption applications the open page loaded: the logged-in user's here,
// every user's on the admin pages (manage-applications.js), one pet's on pet
// details (for the admin's status warning). Same fields as the
// adoption_applications table. reviewed_by = the id of the admin who decided
// (null while pending); created_at is "YYYY-MM-DD HH:MM:SS".
let applications = [];

// The user's applications (the API sends them newest first), with the pet's
// name, photo and shelter added from the loaded pets
function getMyApplications() {
  return applications.map(function (application) {
    const foundPet = findPetById(application.pet_id); // vet-dashboard.js
    // A pet that no longer exists gets a placeholder, so the card can still be shown
    const pet = foundPet || { name: "Unknown pet", photo_url: null, shelter_name: "Unknown" };
    return {
      id: application.id, pet_id: application.pet_id, status: application.status,
      created_at: application.created_at, pet_name: pet.name,
      pet_photo_url: pet.photo_url, shelter_name: pet.shelter_name,
      pet_exists: foundPet !== undefined
    };
  });
}

// Text and Bootstrap colour class for each status badge
const statusBadges = {
  pending: { label: "Pending", cssClass: "text-bg-warning" },
  approved: { label: "Approved", cssClass: "text-bg-success" },
  rejected: { label: "Rejected", cssClass: "text-bg-danger" }
};

// "2026-10-12" -> "12 October 2026". A DATETIME from the API
// ("2026-10-12 09:30:00", created_at) gives the same: only the first 10
// characters, the date, are used.
// "T00:00:00" makes it local time; without it the date is read as UTC
// midnight and can show the day before in some time zones.
function formatDate(isoDate) {
  return new Date(isoDate.substring(0, 10) + "T00:00:00").toLocaleDateString("en-GB", {
    day: "numeric", month: "long", year: "numeric"
  });
}

// Makes one card from the <template> in my-applications.html.
// .text() and .attr() put the data in as plain text, never as HTML,
// so a name like "<b>Max</b>" can't break or change the page.
function createApplicationCard(application) {
  const card = $($("#applicationCardTemplate").html());
  const badge = statusBadges[application.status];

  // The photo if the pet has one, otherwise the "Photo coming soon" box
  if (application.pet_photo_url) {
    card.find("img.application-photo")
      .attr("src", application.pet_photo_url)
      .attr("alt", application.pet_name);
    card.find(".pet-photo-placeholder").remove();
  } else {
    card.find("img.application-photo").remove();
  }
  card.find(".application-pet-name").text(application.pet_name);
  card.find(".application-status").text(badge.label).addClass(badge.cssClass);
  card.find(".application-date").text(formatDate(application.created_at));
  card.find(".application-shelter").text(application.shelter_name);
  // "View details" only for a pet that still exists (otherwise it would open "Pet not found")
  if (application.pet_exists) {
    card.find(".application-details-link")
      .attr("href", "#pet-details?id=" + application.pet_id)
      .attr("aria-label", "View details about " + application.pet_name);
  } else {
    card.find(".application-details-link").remove();
  }
  return card;
}

// "3 applications" or, with a filter, "Showing 2 of 3 applications"
function getCountText(shownCount, totalCount) {
  const word = totalCount === 1 ? "application" : "applications";
  if (shownCount === totalCount) {
    return totalCount + " " + word;
  }
  return "Showing " + shownCount + " of " + totalCount + " " + word;
}

// Draws the cards that match the chosen status, the count and the empty state
function renderApplications() {
  const status = $("#statusFilter").val(); // "all", "pending", "approved" or "rejected"
  const myApplications = getMyApplications();
  const shown = myApplications.filter(function (application) {
    return status === "all" || application.status === status;
  });

  const list = $("#applicationList").empty();
  shown.forEach(function (application) {
    list.append(createApplicationCard(application));
  });

  $("#applicationCount").text(getCountText(shown.length, myApplications.length));

  // Empty state: no applications at all, or none with this status
  $("#emptyState").toggleClass("d-none", shown.length > 0);
  if (myApplications.length === 0) {
    $("#emptyStateText").text("You haven't applied to adopt any pets yet.");
  } else {
    $("#emptyStateText").text("You have no " + status + " applications.");
  }
}

// The router announces every loaded view. On this one, ask the API for the
// logged-in user's applications (the id from the token), the pets and the
// shelters, all at once, then draw the cards.
$(document).on("viewLoaded", function (e, route) {
  if (route === "my-applications") {
    const request = $.when(
      AdoptionApplicationService.getByUserId(getCurrentUserId()),
      PetService.getAll(),
      ShelterService.getAll()
    );
    loadPageData(request, function (applicationAnswer, petAnswer, shelterAnswer) { // utils/api.js
      applications = applicationAnswer[0];
      pets = petAnswer[0];
      addShelterNames(pets, shelterAnswer[0]);
      renderApplications();
    });
  }
});

// A different status is chosen in the filter
$(document).on("change", "#statusFilter", renderApplications);
