// Manage applications page (admin): every adoption application, with search
// and a status filter; "Review" opens a modal to approve or reject, and
// "Delete" removes one (it asks first).
// From M4 the applications (with the users, pets and shelters for their
// names) come from the REST API, and a review is a PUT request: the backend
// applies the rules (approve -> the pet is adopted and its other pending
// applications are rejected; reject -> a pet nobody waits for is available).
//
// Reuses: applications, statusBadges, formatDate (my-applications.js), pets
// and addShelterNames (pets.js), findPetById and fillPetLink
// (vet-dashboard.js), users and findUserById (manage-users.js), sendForm and
// resetForm (auth.js) and getHashParam (router.js).

// The application shown in the review modal (its id), or null
let reviewedApplicationId = null;

function findApplicationById(applicationId) {
  return applications.find(function (application) {
    return application.id === applicationId;
  });
}

// The applicant's name, or a placeholder if the account no longer exists
function getApplicantName(application) {
  const user = findUserById(application.user_id);
  return user ? user.name : "Unknown user";
}

// The pet's name, or a placeholder if the pet no longer exists
function getPetName(application) {
  const pet = findPetById(application.pet_id);
  return pet ? pet.name : "Unknown pet";
}

// The other pending applications for the same pet
function getOtherPendingApplications(application) {
  return applications.filter(function (other) {
    return other.pet_id === application.pet_id
      && other.id !== application.id
      && other.status === "pending";
  });
}

// The backend's rule when a pending application is rejected or deleted: a
// pending pet with nobody else waiting is available again
function willPetBeAvailable(application) {
  const pet = findPetById(application.pet_id);
  return application.status === "pending" && pet !== undefined && pet.status === "pending"
    && getOtherPendingApplications(application).length === 0;
}

// ---------- The pet status that fits the applications ----------
// The backend keeps a pet's status in step with its applications when one is
// reviewed. The admin can still choose any status in the pet forms
// (manage-pets.js, pet-details.js), but gets a warning when it doesn't fit.
// Those pages load the applications into "applications" first.

// How many of the pet's applications have this status ("pending", "approved")
function countPetApplications(petId, status) {
  return applications.filter(function (application) {
    return application.pet_id === petId && application.status === status;
  }).length;
}

// Why the chosen status doesn't fit the pet's applications, or "" when it
// does. "adopted" fits an approved application, "pending" a pending one,
// "available" neither. A new pet (no id) has no applications.
function getStatusWarning(petId, chosenStatus) {
  const approvedCount = countPetApplications(petId, "approved");
  const pendingCount = countPetApplications(petId, "pending");
  let reason = "";
  if (chosenStatus !== "adopted" && approvedCount > 0) {
    reason = "An application for this pet was approved.";
  } else if (chosenStatus === "adopted" && approvedCount === 0) {
    reason = "No application for this pet has been approved.";
  } else if (chosenStatus === "available" && pendingCount > 0) {
    reason = "This pet has " + pendingCount + " pending application(s).";
  } else if (chosenStatus === "pending" && pendingCount === 0) {
    reason = "This pet has no pending applications.";
  }
  return reason === "" ? "" : reason + " You can still save, but the status won't match the applications.";
}

// Shows or hides the warning under a pet form's status field
function updateStatusWarning(statusField, warning, petId) {
  const text = getStatusWarning(petId, $(statusField).val());
  $(warning).text(text).toggleClass("d-none", text === "");
}

// The applications that match the search (applicant or pet name) AND the
// status filter, newest first
function getFilteredApplications() {
  const search = $("#manageApplicationSearch").val().trim().toLowerCase();
  const status = $("#manageApplicationStatus").val(); // "pending", "approved", "rejected" or "all"
  return applications
    .filter(function (application) {
      const matchesSearch = getApplicantName(application).toLowerCase().includes(search)
        || getPetName(application).toLowerCase().includes(search);
      return matchesSearch && (status === "all" || application.status === status);
    })
    .sort(function (a, b) { return b.created_at.localeCompare(a.created_at); });
}

// One table row, from the <template> in manage-applications.html.
// .text() and .attr() put the data in as plain text, never as HTML.
function createManageApplicationRow(application) {
  const row = $($("#manageApplicationRowTemplate").html());
  const pet = findPetById(application.pet_id);
  const user = findUserById(application.user_id);
  const badge = statusBadges[application.status];

  row.find(".application-applicant").text(getApplicantName(application));
  row.find(".application-email").text(user ? user.email : "");
  fillPetLink(row.find(".application-pet"), application.pet_id);
  row.find(".application-shelter").text(pet ? pet.shelter_name : "");
  row.find(".application-date").text(formatDate(application.created_at));
  row.find(".application-status").text(badge.label).addClass(badge.cssClass);
  row.find(".review-application")
    .attr("data-id", application.id)
    .attr("aria-label", "Review " + getApplicantName(application) + "'s application for " + getPetName(application));
  row.find(".delete-application")
    .attr("data-id", application.id)
    .attr("aria-label", "Delete " + getApplicantName(application) + "'s application for " + getPetName(application));
  return row;
}

// The table, the count, or the empty message
function renderManageApplications() {
  const shown = getFilteredApplications();
  const body = $("#manageApplicationTableBody").empty();
  shown.forEach(function (application) {
    body.append(createManageApplicationRow(application));
  });

  const total = applications.length;
  const word = total === 1 ? "application" : "applications";
  $("#manageApplicationCount").text("Showing " + shown.length + " of " + total + " " + word);
  $("#manageApplicationTableWrapper").toggleClass("d-none", shown.length === 0);
  $("#manageApplicationEmpty").toggleClass("d-none", shown.length > 0);
}

// Fills the review modal with one application and opens it
function openReviewModal(application) {
  const pet = findPetById(application.pet_id);
  const petName = getPetName(application);
  const user = findUserById(application.user_id);
  const reviewer = findUserById(application.reviewed_by);
  const badge = statusBadges[application.status];
  const isPending = application.status === "pending";
  const otherCount = getOtherPendingApplications(application).length;

  reviewedApplicationId = application.id;
  $("#reviewForm .form-error").addClass("d-none"); // an error from the last review
  $("#reviewTitle").text(getApplicantName(application) + "'s application for " + petName);
  $("#reviewApplicant").text(getApplicantName(application));
  $("#reviewEmail").text(user ? user.email : "");
  fillPetLink($("#reviewPet"), application.pet_id);
  $("#reviewShelter").text(pet ? pet.shelter_name : "");
  $("#reviewDate").text(formatDate(application.created_at));
  $("#reviewStatus").text(badge.label).attr("class", "badge " + badge.cssClass);
  $("#reviewReviewer").text(reviewer ? reviewer.name : "");
  $(".review-reviewer").toggleClass("d-none", reviewer === undefined);
  $("#reviewMessage").text(application.message || "No message.");

  // Pending: what approving and rejecting will do, and the Approve / Reject
  // buttons. A pet that no longer exists can't be adopted, so then only
  // Reject is shown.
  let note = "Approving marks " + petName + " as adopted.";
  if (otherCount > 0) {
    note += " The other " + otherCount + " pending application(s) for " + petName + " will be rejected.";
  }
  if (willPetBeAvailable(application)) { // the backend's rule, see above
    note += " Rejecting makes " + petName + " available for adoption again.";
  } else {
    note += " Rejecting doesn't change " + petName + "'s status.";
  }
  if (pet === undefined) {
    note = "This pet is no longer on PawFriends, so the application can only be rejected.";
  }
  $("#reviewNote").text(note).toggleClass("d-none", !isPending);
  $(".review-action").toggleClass("d-none", !isPending);
  $("#approveApplication").toggleClass("d-none", !isPending || pet === undefined);

  bootstrap.Modal.getOrCreateInstance(document.getElementById("reviewModal")).show();
}

// A link from the admin dashboard (#manage-applications?review=4) opens that
// review straight away. replaceState then removes "?review=4" from the
// address without a hashchange, so Back/Forward don't open it again.
function openReviewFromLink() {
  const application = findApplicationById(Number(getHashParam("review")));
  if (application !== undefined) {
    openReviewModal(application);
    history.replaceState(null, "", "#manage-applications");
  }
}

// Asks the API for every application, user, pet and shelter (the names in
// the table), all at once. Called when the page opens and after a review.
// afterLoad (optional) runs once the table is drawn.
function loadManageApplications(afterLoad) {
  const request = $.when(
    AdoptionApplicationService.getAll(),
    UserService.getAll(),
    PetService.getAll(),
    ShelterService.getAll()
  );
  loadPageData(request, function (applicationAnswer, userAnswer, petAnswer, shelterAnswer) { // utils/api.js
    applications = applicationAnswer[0];
    users = userAnswer[0];
    pets = petAnswer[0];
    addShelterNames(pets, shelterAnswer[0]);
    renderManageApplications();
    if (afterLoad) {
      afterLoad();
    }
  });
}

$(document).on("viewLoaded", function (e, route) {
  if (route === "manage-applications") {
    loadManageApplications(openReviewFromLink);
  }
});

// Search and filter
$(document).on("input", "#manageApplicationSearch", renderManageApplications);
$(document).on("change", "#manageApplicationStatus", renderManageApplications);
$(document).on("submit", "#manageApplicationFilters", function (e) {
  e.preventDefault(); // Enter in the search box would reload the page
});
$(document).on("click", "#manageApplicationClear", function () {
  document.getElementById("manageApplicationFilters").reset();
  renderManageApplications();
});

// "Review" in a row
$(document).on("click", ".review-application", function () {
  openReviewModal(findApplicationById(Number($(this).attr("data-id"))));
});

// Sends the review (PUT /adoption-applications/{id}, status "approved" or
// "rejected"); the reviewer is the logged-in admin, from the token. The
// message is worked out before, from the data the page has. On success the
// modal closes, the message is shown and the table is loaded again, because
// the backend may have changed other applications and the pet's status too.
// If the backend refuses (e.g. 409, already decided), its message is shown
// in the modal.
function sendReview(status, message) {
  const form = document.getElementById("reviewForm");
  sendForm(form, AdoptionApplicationService.review(reviewedApplicationId, status), function () {
    bootstrap.Modal.getInstance(document.getElementById("reviewModal")).hide();
    $("#applicationDecision").text(message).removeClass("d-none");
    loadManageApplications();
  });
}

// Approve and Reject are the review form's two submit buttons, so sendForm()
// disables both while the request runs. Each has its own click handler;
// preventDefault() stops the form's own "submit".
$(document).on("click", "#approveApplication", function (e) {
  e.preventDefault();
  const application = findApplicationById(reviewedApplicationId);
  const pet = findPetById(application.pet_id);
  if (pet === undefined) {
    return; // Approve is hidden when the pet no longer exists (openReviewModal)
  }
  const otherCount = getOtherPendingApplications(application).length;

  let message = getApplicantName(application) + "'s application for " + pet.name
    + " was approved. " + pet.name + " is now marked as adopted.";
  if (otherCount > 0) {
    message += " " + otherCount + " other application(s) for " + pet.name + " were rejected.";
  }
  sendReview("approved", message);
});

$(document).on("click", "#rejectApplication", function (e) {
  e.preventDefault();
  const application = findApplicationById(reviewedApplicationId);

  let message = getApplicantName(application) + "'s application for "
    + getPetName(application) + " was rejected.";
  if (willPetBeAvailable(application)) {
    message += " " + getPetName(application) + " is available again.";
  }
  sendReview("rejected", message);
});


// ---------- Delete ----------

// "Delete" in a row: the modal asks first and says what happens to the pet
$(document).on("click", ".delete-application", function () {
  const application = findApplicationById(Number($(this).attr("data-id")));
  const petName = getPetName(application);

  let text = "This removes " + getApplicantName(application) + "'s application for "
    + petName + " from PawFriends. It can't be undone.";
  if (willPetBeAvailable(application)) {
    text += " Nobody else is waiting for " + petName + ", so " + petName + " will be available again.";
  } else if (application.status === "approved") {
    text += " The pet's status doesn't change.";
  }
  $("#applicationDeleteText").text(text);
  $("#applicationDeleteId").val(application.id);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("applicationDeleteModal")).show();
});

// "Delete" in the modal -> DELETE /adoption-applications/{id}. The table is
// loaded again, because the backend may have changed the pet's status too.
$(document).on("submit", "#applicationDeleteForm", function (e) {
  e.preventDefault();
  const application = findApplicationById(Number($("#applicationDeleteId").val()));

  let message = getApplicantName(application) + "'s application for "
    + getPetName(application) + " was deleted.";
  if (willPetBeAvailable(application)) {
    message += " " + getPetName(application) + " is available again.";
  }
  sendForm(this, AdoptionApplicationService.delete(application.id), function () {
    bootstrap.Modal.getInstance(document.getElementById("applicationDeleteModal")).hide();
    $("#applicationDecision").text(message).removeClass("d-none");
    loadManageApplications();
  });
});

// The delete modal closed: hide an error from the last try
$(document).on("hidden.bs.modal", "#applicationDeleteModal", function () {
  resetForm(document.getElementById("applicationDeleteForm")); // from auth.js
});
