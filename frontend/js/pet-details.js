// Pet details page (everyone): one pet, chosen by the link (#pet-details?id=2).
// From M4 everything comes from the REST API: the pet, its shelter's name,
// the breed card (TheDogAPI / TheCatAPI through our backend), and for
// logged-in users the health history.
//
// Reuses functions from other scripts (they all share one global scope):
// petStatusBadges, capitalizeFirstLetter, getPetAgeInMonths, formatPetAge,
// addShelterNames (pets.js), applications and formatDate (my-applications.js),
// resetForm, checkTrimmedFields and sendForm (auth.js), getHashParam
// (router.js), getRole and getCurrentUserId (roles.js).

// The pet shown now, as the API returned it (plus shelter_name), or null
let detailPet = null;

// The health records the open page loaded: this pet's (here), or every pet's
// (the vet dashboard). Same fields as the vet_records and vaccinations
// tables, plus vet_name, which the backend adds from the users table.
let vetRecords = [];
let vaccinations = [];

// Today as "YYYY-MM-DD" in local time, for the max of the date fields.
// (toISOString() would give the date in UTC, which can be yesterday or tomorrow.)
function getTodayIsoDate() {
  const today = new Date();
  const month = String(today.getMonth() + 1).padStart(2, "0"); // getMonth() counts from 0
  const day = String(today.getDate()).padStart(2, "0");
  return today.getFullYear() + "-" + month + "-" + day;
}

// Puts a value into one line of a health record, or removes the line when
// there's no value, so empty fields are never shown
function fillHealthLine(item, selector, value) {
  if (value) {
    item.find(selector).text(value);
  } else {
    item.find(selector).closest("li").remove();
  }
}

// Edit and Delete under a health record are only for the vet who wrote it and
// for admins. The backend checks it too (403); hiding them is for convenience.
function canChangeHealthItem(healthItem) {
  const role = getRole();
  return role === "admin" || (role === "vet" && healthItem.vet_id === getCurrentUserId());
}

// One vaccination, made from the <template> in pet-details.html.
// .text() puts the data in as plain text, never as HTML.
function createVaccinationItem(vaccination) {
  const item = $($("#vaccinationTemplate").html());
  item.find(".vaccination-name").text(vaccination.vaccine_name);
  item.find(".vaccination-date").text(formatDate(vaccination.date_given));
  fillHealthLine(item, ".vaccination-due",
    vaccination.next_due_date ? formatDate(vaccination.next_due_date) : null);
  item.find(".vaccination-vet").text("Dr. " + vaccination.vet_name);
  item.find(".health-item-actions").toggleClass("d-none", !canChangeHealthItem(vaccination));
  item.find(".edit-vaccination")
    .attr("data-id", vaccination.id)
    .attr("aria-label", "Edit the " + vaccination.vaccine_name + " vaccination");
  item.find(".delete-vaccination")
    .attr("data-id", vaccination.id)
    .attr("aria-label", "Delete the " + vaccination.vaccine_name + " vaccination");
  return item;
}

// One vet visit, made from the <template> in pet-details.html
function createVetRecordItem(record) {
  const item = $($("#vetRecordTemplate").html());
  const visitDate = formatDate(record.visit_date);
  item.find(".record-date").text(visitDate);
  item.find(".record-reason").text(record.reason);
  fillHealthLine(item, ".record-diagnosis", record.diagnosis);
  fillHealthLine(item, ".record-treatment", record.treatment);
  fillHealthLine(item, ".record-notes", record.notes);
  item.find(".record-vet").text("Dr. " + record.vet_name);
  item.find(".health-item-actions").toggleClass("d-none", !canChangeHealthItem(record));
  item.find(".edit-vet-record")
    .attr("data-id", record.id)
    .attr("aria-label", "Edit the vet visit on " + visitDate);
  item.find(".delete-vet-record")
    .attr("data-id", record.id)
    .attr("aria-label", "Delete the vet visit on " + visitDate);
  return item;
}

// The pet's vaccinations and vet visits (the API sends them newest first).
// Each list is hidden when it's empty, and the whole section when both are.
function renderHealthHistory() {
  const vaccinationList = $("#vaccinationList").empty();
  vaccinations.forEach(function (vaccination) {
    vaccinationList.append(createVaccinationItem(vaccination));
  });
  const vetRecordList = $("#vetRecordList").empty();
  vetRecords.forEach(function (record) {
    vetRecordList.append(createVetRecordItem(record));
  });

  $("#vaccinationBlock").toggleClass("d-none", vaccinations.length === 0);
  $("#vetRecordBlock").toggleClass("d-none", vetRecords.length === 0);
  $("#healthSection").toggleClass("d-none", vaccinations.length + vetRecords.length === 0);
}

// The health history is only for logged-in users (the API answers 401 to a
// guest), so a guest's page doesn't ask for it: it shows "Log in to see..."
// (data-roles="guest" in the view).
function loadHealthHistory() {
  if (getRole() === "guest") {
    return;
  }
  const request = $.when(
    VetRecordService.getByPetId(detailPet.id),
    VaccinationService.getByPetId(detailPet.id)
  );
  loadPageData(request, function (recordAnswer, vaccinationAnswer) {
    vetRecords = recordAnswer[0];
    vaccinations = vaccinationAnswer[0];
    renderHealthHistory();
  });
}

// The adoption box: one sentence for the status, and the call to action for
// every pet that isn't adopted yet (inside it, data-roles decides between user
// and guest). A pending pet can get more applications: when the admin approves
// one, the others are rejected (by the backend).
function renderAdoption(pet) {
  const adoptionTexts = {
    available: pet.name + " is looking for a loving home.",
    pending: "An adoption application for " + pet.name + " is being reviewed. You can still apply.",
    adopted: pet.name + " has already found a home."
  };
  $("#adoptionText").text(adoptionTexts[pet.status]);
  $("#adoptionCta").toggleClass("d-none", pet.status === "adopted");
}


// ---------- The breed card (the external API) ----------

// The text in the breed card instead of the breed's facts
function showBreedMessage(text) {
  $("#breedLoading").addClass("d-none");
  $("#breedMessage").text(text).removeClass("d-none");
}

// "breed" is null when the pet has no breed info (no breed_api_id, e.g. a
// mixed breed, or an id the API doesn't know). A fact the API doesn't have
// (null) shows as "Not known".
function renderBreedInfo(pet, breed) {
  if (breed === null) {
    showBreedMessage("There's no breed information for " + pet.name + ".");
    return;
  }
  $("#breedLoading").addClass("d-none");
  $("#breedTemperament").text(breed.temperament || "Not known");
  $("#breedLifeSpan").text(breed.life_span ? breed.life_span + " years" : "Not known"); // "10-12" years
  $("#breedOrigin").text(breed.origin || "Not known");
  // The photo comes straight from the API's image server (an https:// address)
  $("#breedPhoto")
    .attr("src", breed.image_url || "")
    .attr("alt", "A " + breed.name)
    .toggleClass("d-none", !breed.image_url);
  $("#breedInfo").removeClass("d-none");
}

// GET /pets/{id}/breed-info: the backend asks TheDogAPI or TheCatAPI (the
// species decides). It's loaded on its own, after the pet: the page doesn't
// wait for an outside API, which can be slow (the backend waits at most 5 s).
function loadBreedInfo(pet) {
  // Back to "Loading..." (after an admin's edit the breed may have changed)
  $("#breedLoading").removeClass("d-none");
  $("#breedMessage, #breedInfo").addClass("d-none");
  $(".breed-api-name").text(pet.species === "dog" ? "TheDogAPI" : "TheCatAPI");
  loadPageData(PetService.getBreedInfo(pet.id), function (answer) {
    renderBreedInfo(pet, answer.breed);
  }, function (xhr) {
    // 503: the API is down or too slow. The backend's friendly message goes
    // in the card; the rest of the page works as usual.
    showBreedMessage(getErrorMessage(xhr));
  });
}


// ---------- Loading and drawing the page ----------

// Fills the whole page with detailPet
function renderPetDetails() {
  const pet = detailPet;
  const badge = petStatusBadges[pet.status];
  $("#detailNotFound").addClass("d-none");
  $("#detailContent").removeClass("d-none");

  // The name also appears in headings, the guest text and the modal titles
  $(".detail-pet-name").text(pet.name);
  // The vet forms save their records for this pet, and their dates can't be
  // before it was born (min; max = today is set when the page opens)
  $("#vetRecordPetId, #vaccinationPetId").val(pet.id);
  $("#visitDate, #vaccineDateGiven").attr("min", pet.birth_date);
  $(".detail-breed-name").text(pet.breed_name);
  $("#detailName").text(pet.name);
  // attr("class") replaces all classes, so an old colour can't stay after an edit
  $("#detailStatus").text(badge.label).attr("class", "badge " + badge.cssClass);
  $("#detailBreed").text(capitalizeFirstLetter(pet.species) + " · " + pet.breed_name);

  // The photo, or the "Photo coming soon" box
  $("#detailPhoto")
    .attr("src", pet.photo_url || "")
    .attr("alt", pet.name + ", a " + pet.breed_name + " " + pet.species)
    .toggleClass("d-none", !pet.photo_url);
  $("#detailPhotoPlaceholder").toggleClass("d-none", Boolean(pet.photo_url));

  $("#detailAge").text(formatPetAge(getPetAgeInMonths(pet.birth_date)));
  $("#detailBirthDate").text(formatDate(pet.birth_date));
  $("#detailSex").text(capitalizeFirstLetter(pet.sex));
  $("#detailShelter")
    .text(pet.shelter_name)
    .attr("href", "#shelter-details?id=" + pet.shelter_id);

  // "About Max", only when there's a description
  $("#detailDescription").text(pet.description || "");
  $("#detailAbout").toggleClass("d-none", !pet.description);

  renderAdoption(pet);
}

// Asks the API for the pet in the link and the shelters (for its shelter's
// name), both at once. Then the parts that load on their own: the health
// history, the breed card, and for an admin the pet's applications (the
// status warning in "Edit pet details"). Also called again after a save.
// The id from the link is text ("2"); a missing or unknown id answers 404,
// which shows "Pet not found".
function loadPetDetails() {
  const id = Number(getHashParam("id"));
  const request = $.when(PetService.getById(id), ShelterService.getAll());
  loadPageData(request, function (petAnswer, shelterAnswer) {
    detailPet = petAnswer[0];
    addShelterNames([detailPet], shelterAnswer[0]);
    renderPetDetails();
    loadHealthHistory();
    loadBreedInfo(detailPet);
    if (getRole() === "admin") {
      loadPageData(AdoptionApplicationService.getByPetId(id), function (petApplications) {
        applications = petApplications;
      });
    }
  }, function (xhr) {
    if (xhr.status === 404) {
      $("#detailContent").addClass("d-none");
      $("#detailNotFound").removeClass("d-none");
    } else {
      showPageError(xhr);
    }
  });
}

// The router announces every loaded view; fill the page when it's this one
$(document).on("viewLoaded", function (e, route) {
  if (route === "pet-details") {
    // Visits, vaccinations and birth dates can't be in the future
    $("#visitDate, #vaccineDateGiven, #editPetBirthDate").attr("max", getTodayIsoDate());
    loadPetDetails();
  }
});


// ---------- Apply to adopt (users) ----------

// POST /adoption-applications. The backend takes the applicant from the
// token and refuses (409) an adopted pet or a second pending application for
// the same pet; that message is shown in the form. After applying, the page
// is loaded again: an available pet is now "pending".
$(document).on("submit", "#applyForm", function (e) {
  e.preventDefault();
  const application = {
    pet_id: detailPet.id,
    message: $("#applyMessage").val().trim() || null
  };
  sendForm(this, AdoptionApplicationService.create(application), function () {
    $("#applyForm").addClass("d-none");
    $("#applySent").removeClass("d-none");
    loadPetDetails();
  });
});


// ---------- Vet and admin forms (Bootstrap modals) ----------
// The buttons open the modals by themselves (data-bs-toggle="modal").

// Closes the modal around a saved form, loads the page again and shows a
// message under the vet/admin buttons
function finishDetailForm(form, message) {
  bootstrap.Modal.getInstance($(form).closest(".modal")[0]).hide();
  loadPetDetails();
  $("#detailSaved").text(message).removeClass("d-none");
}

// The two vet forms are on this page AND on the vet dashboard (same ids), so
// the code below saves them for both. After saving it closes the form and
// announces "healthRecordSaved" (our own event, like the router's viewLoaded):
// the page that is open loads its data again and shows the message.
function finishHealthForm(form, message) {
  bootstrap.Modal.getInstance($(form).closest(".modal")[0]).hide();
  $(document).trigger("healthRecordSaved", [message]);
}

// This page's answer to "healthRecordSaved" (the vet dashboard has its own)
$(document).on("healthRecordSaved", function (e, message) {
  if (getRouteFromHash() === "pet-details") { // from router.js
    loadHealthHistory();
    $("#detailSaved").text(message).removeClass("d-none");
  }
});

// The name of the pet a vet form is for, as its title shows it ("... for Max")
function getHealthFormPetName(form) {
  return $(form).find(".detail-pet-name").text();
}

// Whenever a modal closes (saved, Cancel, X, Esc or a click outside it):
// empty its form, so it opens clean next time. A vet form that Edit opened
// becomes an "Add" form again. form.reset() doesn't empty hidden fields that
// JS has filled, so the record's id is emptied here.
$(document).on("hidden.bs.modal", ".pet-modal", function () {
  resetForm($(this).find("form")[0]); // from auth.js
  $(this).find(".health-record-id").val("");
  $(this).find(".health-form-verb").text("Add");
});

// Vet: "Add vet record" -> POST /vet-records. The vet is the logged-in vet:
// the backend takes it from the token, so it's not sent.
// Opened by a record's Edit, the hidden #vetRecordId has the record's id, and
// the form sends PUT /vet-records/{id} instead (the record keeps its vet).
// Optional fields left empty are sent as null ("" || null -> null).
$(document).on("submit", "#vetRecordForm", function (e) {
  e.preventDefault();
  checkTrimmedFields(this); // from auth.js: a field of only spaces counts as empty
  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return; // invalid: stop here, the errors are shown
  }

  const form = this;
  const record = {
    pet_id: Number($("#vetRecordPetId").val()),
    visit_date: $("#visitDate").val(),
    reason: $("#visitReason").val().trim(),
    diagnosis: $("#visitDiagnosis").val().trim() || null,
    treatment: $("#visitTreatment").val().trim() || null,
    notes: $("#visitNotes").val().trim() || null
  };
  const id = $("#vetRecordId").val(); // "" for a new record
  const request = id === "" ? VetRecordService.create(record) : VetRecordService.update(Number(id), record);
  const message = (id === "" ? "Vet record added for " : "Vet record updated for ")
    + getHealthFormPetName(form) + ".";
  sendForm(form, request, function () {
    finishHealthForm(form, message);
  });
});

// "Next due" (optional) must be after "Date given". The same idea as the
// password match on register: setCustomValidity() marks the field invalid.
// "YYYY-MM-DD" dates can be compared as text.
function checkNextDueDate() {
  const nextDueField = document.getElementById("vaccineNextDue");
  const dateGiven = $("#vaccineDateGiven").val();
  const isValid = nextDueField.value === "" || dateGiven === "" || nextDueField.value > dateGiven;
  nextDueField.setCustomValidity(isValid ? "" : "Must be after the date given");
}

$(document).on("input", "#vaccineDateGiven, #vaccineNextDue", checkNextDueDate);

// Vet: "Add vaccination" -> POST /vaccinations (the vet from the token).
// Opened by a vaccination's Edit: PUT /vaccinations/{id} (#vaccinationId).
$(document).on("submit", "#vaccinationForm", function (e) {
  e.preventDefault();
  checkTrimmedFields(this);
  checkNextDueDate();
  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return;
  }

  const form = this;
  const vaccination = {
    pet_id: Number($("#vaccinationPetId").val()),
    vaccine_name: $("#vaccineName").val().trim(),
    date_given: $("#vaccineDateGiven").val(),
    next_due_date: $("#vaccineNextDue").val() || null
  };
  const id = $("#vaccinationId").val(); // "" for a new vaccination
  const request = id === "" ? VaccinationService.create(vaccination) : VaccinationService.update(Number(id), vaccination);
  const message = (id === "" ? "Vaccination added for " : "Vaccination updated for ")
    + getHealthFormPetName(form) + ".";
  sendForm(form, request, function () {
    finishHealthForm(form, message);
  });
});


// ---------- Edit and delete a health record (the vet who wrote it, or an admin) ----------

// A vet record or vaccination of this page, by its id
function findHealthItem(list, id) {
  return list.find(function (healthItem) {
    return healthItem.id === id;
  });
}

// Opens a vet form as an edit: "Edit" in the title and the record's id in the
// hidden field, so the form sends PUT instead of POST. Closing the modal makes
// it an "Add" form again (the hidden.bs.modal handler above).
function openHealthEditForm(modalId, id) {
  const modal = $("#" + modalId);
  modal.find(".health-form-verb").text("Edit");
  modal.find(".health-record-id").val(id);
  bootstrap.Modal.getOrCreateInstance(modal[0]).show();
}

// "Edit" under a vet visit: the "Add vet record" form, filled in
$(document).on("click", ".edit-vet-record", function () {
  const record = findHealthItem(vetRecords, Number($(this).attr("data-id")));
  $("#visitDate").val(record.visit_date);
  $("#visitReason").val(record.reason);
  $("#visitDiagnosis").val(record.diagnosis || "");
  $("#visitTreatment").val(record.treatment || "");
  $("#visitNotes").val(record.notes || "");
  openHealthEditForm("vetRecordModal", record.id);
});

// "Edit" under a vaccination: the "Add vaccination" form, filled in
$(document).on("click", ".edit-vaccination", function () {
  const vaccination = findHealthItem(vaccinations, Number($(this).attr("data-id")));
  $("#vaccineName").val(vaccination.vaccine_name);
  $("#vaccineDateGiven").val(vaccination.date_given);
  $("#vaccineNextDue").val(vaccination.next_due_date || "");
  openHealthEditForm("vaccinationModal", vaccination.id);
});

// "Delete" asks first, in a modal. kind is "record" or "vaccination".
function openHealthDeleteForm(kind, id, title, text) {
  $("#healthDeleteKind").val(kind);
  $("#healthDeleteId").val(id);
  $("#healthDeleteTitle").text(title);
  $("#healthDeleteText").text(text);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("healthDeleteModal")).show();
}

$(document).on("click", ".delete-vet-record", function () {
  const record = findHealthItem(vetRecords, Number($(this).attr("data-id")));
  openHealthDeleteForm("record", record.id, "Delete this vet record?",
    "The visit on " + formatDate(record.visit_date) + " (" + record.reason + ") will be removed from "
    + detailPet.name + "'s health history. It can't be undone.");
});

$(document).on("click", ".delete-vaccination", function () {
  const vaccination = findHealthItem(vaccinations, Number($(this).attr("data-id")));
  openHealthDeleteForm("vaccination", vaccination.id, "Delete this vaccination?",
    "The " + vaccination.vaccine_name + " vaccination given on " + formatDate(vaccination.date_given)
    + " will be removed from " + detailPet.name + "'s health history. It can't be undone.");
});

// "Delete" in the modal -> DELETE /vet-records/{id} or /vaccinations/{id}.
// finishHealthForm() closes it, reloads the health history and says so.
$(document).on("submit", "#healthDeleteForm", function (e) {
  e.preventDefault();
  const form = this;
  const id = Number($("#healthDeleteId").val());
  const isRecord = $("#healthDeleteKind").val() === "record";
  const request = isRecord ? VetRecordService.delete(id) : VaccinationService.delete(id);
  sendForm(form, request, function () {
    finishHealthForm(form, isRecord ? "Vet record deleted." : "Vaccination deleted.");
  });
});

// A warning when the chosen status doesn't fit the pet's applications
// (updateStatusWarning in manage-applications.js). Saving is still allowed.
function updateEditPetStatusWarning() {
  updateStatusWarning("#editPetStatus", "#editPetStatusWarning", detailPet.id);
}

$(document).on("change", "#editPetStatus", updateEditPetStatusWarning);

// Admin: "Edit pet details" opens, so copy the pet's current values into the form
$(document).on("show.bs.modal", "#editPetModal", function () {
  const pet = detailPet;
  $("#editPetName").val(pet.name);
  $("#editPetSpecies").val(pet.species);
  $("#editPetBreed").val(pet.breed_name);
  $("#editPetBreedApiId").val(pet.breed_api_id || "");
  $("#editPetSex").val(pet.sex);
  $("#editPetBirthDate").val(pet.birth_date);
  $("#editPetStatus").val(pet.status);
  updateEditPetStatusWarning();
  $("#editPetDescription").val(pet.description || "");
  $("#editPetPhotoUrl").val(pet.photo_url || "");
});

// Admin: "Save changes" -> PUT /pets/{id}. The form has no shelter field, so
// the pet's shelter is sent as it is. An empty photo address is sent as null
// (the page then shows "Photo coming soon").
$(document).on("submit", "#editPetForm", function (e) {
  e.preventDefault();
  checkTrimmedFields(this);
  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return;
  }

  const form = this;
  const pet = {
    shelter_id: detailPet.shelter_id,
    name: $("#editPetName").val().trim(),
    species: $("#editPetSpecies").val(),
    breed_name: $("#editPetBreed").val().trim(),
    breed_api_id: $("#editPetBreedApiId").val().trim() || null,
    sex: $("#editPetSex").val(),
    birth_date: $("#editPetBirthDate").val(),
    status: $("#editPetStatus").val(),
    description: $("#editPetDescription").val().trim() || null,
    photo_url: $("#editPetPhotoUrl").val().trim() || null
  };
  sendForm(form, PetService.update(detailPet.id, pet), function () {
    finishDetailForm(form, "Pet details saved.");
  });
});
