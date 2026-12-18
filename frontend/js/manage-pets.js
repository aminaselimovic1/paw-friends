// Manage pets page (admin): every pet (also adopted ones), with search,
// filters, and add / edit / delete in modals.
// From M4 the pets come from the REST API (services/pet-service.js), and
// saving and deleting are requests to it.
//
// Reuses: pets, addShelterNames, petStatusBadges and capitalizeFirstLetter
// (pets.js), shelters (shelters.js), applications and formatDate
// (my-applications.js), getTodayIsoDate (pet-details.js), findPetById
// (vet-dashboard.js), updateStatusWarning (manage-applications.js), and
// resetForm, checkTrimmedFields and sendForm (auth.js).

// A shelter from the loaded shelters (also used by manage-shelters.js)
function findShelterById(shelterId) {
  return shelters.find(function (shelter) {
    return shelter.id === shelterId;
  });
}

// One <option> per shelter in the filter and in the form (options added by JS
// are not part of the HTML, so form.reset() goes back to the first option)
function fillManagePetShelterOptions() {
  shelters.forEach(function (shelter) {
    $("#managePetShelter, #petFormShelter").append($("<option>").val(shelter.id).text(shelter.name));
  });
}

// The pets that match the search (name or breed) AND every filter
function getFilteredManagedPets() {
  const search = $("#managePetSearch").val().trim().toLowerCase();
  const species = $("#managePetSpecies").val();
  const status = $("#managePetStatus").val();
  const shelter = $("#managePetShelter").val(); // "all" or a shelter id, e.g. "2"
  return pets.filter(function (pet) {
    const matchesSearch = pet.name.toLowerCase().includes(search)
      || pet.breed_name.toLowerCase().includes(search);
    return matchesSearch
      && (species === "all" || pet.species === species)
      && (status === "all" || pet.status === status)
      && (shelter === "all" || pet.shelter_id === Number(shelter));
  });
}

// One table row, from the <template> in manage-pets.html.
// .text() and .attr() put the data in as plain text, never as HTML.
function createManagedPetRow(pet) {
  const row = $($("#managePetRowTemplate").html());
  const badge = petStatusBadges[pet.status];
  row.find(".managed-pet-name").text(pet.name).attr("href", "#pet-details?id=" + pet.id);
  row.find(".managed-pet-species").text(capitalizeFirstLetter(pet.species));
  row.find(".managed-pet-breed").text(pet.breed_name);
  row.find(".managed-pet-shelter").text(pet.shelter_name);
  row.find(".managed-pet-born").text(formatDate(pet.birth_date));
  row.find(".managed-pet-status").text(badge.label).addClass(badge.cssClass);
  row.find(".edit-pet").attr("data-id", pet.id).attr("aria-label", "Edit " + pet.name);
  row.find(".delete-pet").attr("data-id", pet.id).attr("aria-label", "Delete " + pet.name);
  return row;
}

// The table, the count, or the empty message
function renderManagePets() {
  const shown = getFilteredManagedPets();
  const body = $("#managePetTableBody").empty();
  shown.forEach(function (pet) {
    body.append(createManagedPetRow(pet));
  });

  const word = pets.length === 1 ? "pet" : "pets";
  $("#managePetCount").text(shown.length === pets.length
    ? pets.length + " " + word
    : "Showing " + shown.length + " of " + pets.length + " " + word);
  $("#managePetTableWrapper").toggleClass("d-none", shown.length === 0);
  $("#managePetEmpty").toggleClass("d-none", shown.length > 0);
}

// Asks the API for every pet and every application (for the status warning
// in the form), both at once, then draws the table. Called when the page
// opens (after the shelters) and after every save or delete.
function loadManagePets() {
  const request = $.when(PetService.getAll(), AdoptionApplicationService.getAll());
  loadPageData(request, function (petAnswer, applicationAnswer) { // utils/api.js
    pets = petAnswer[0];
    applications = applicationAnswer[0];
    addShelterNames(pets, shelters);
    renderManagePets();
  });
}

// After a save or delete: the message above the table, and the table again
function showManagePetSaved(message) {
  $("#managePetSaved").text(message).removeClass("d-none");
  loadManagePets();
}

// The page opens: first the shelters (the two selects need them, and the
// table shows their names), then the pets. The shelters aren't loaded again
// after a save: they don't change on this page.
$(document).on("viewLoaded", function (e, route) {
  if (route === "manage-pets") {
    $("#petFormBirthDate").attr("max", getTodayIsoDate()); // no birth dates in the future
    loadPageData(ShelterService.getAll(), function (shelterList) {
      shelters = shelterList;
      fillManagePetShelterOptions();
      loadManagePets();
    });
  }
});

// Search and filters
$(document).on("input", "#managePetSearch", renderManagePets);
$(document).on("change", "#managePetFilters select", renderManagePets);
$(document).on("submit", "#managePetFilters", function (e) {
  e.preventDefault(); // Enter in the search box would reload the page
});
$(document).on("click", "#managePetClear", function () {
  document.getElementById("managePetFilters").reset();
  renderManagePets();
});


// ---------- Add and edit (one modal) ----------

// Fills the form and opens it: an empty form for a new pet, or the pet's values
function openPetForm(pet) {
  const isNew = pet === undefined;
  $("#petFormTitle").text(isNew ? "Add pet" : "Edit " + pet.name);
  $("#managePetId").val(isNew ? "" : pet.id);
  $("#petFormName").val(isNew ? "" : pet.name);
  $("#petFormSpecies").val(isNew ? "dog" : pet.species);
  $("#petFormBreed").val(isNew ? "" : pet.breed_name);
  $("#petFormBreedApiId").val(isNew ? "" : pet.breed_api_id || "");
  $("#petFormSex").val(isNew ? "male" : pet.sex);
  $("#petFormBirthDate").val(isNew ? "" : pet.birth_date);
  $("#petFormShelter").val(isNew ? "" : pet.shelter_id);
  $("#petFormStatus").val(isNew ? "available" : pet.status);
  updatePetFormStatusWarning();
  $("#petFormDescription").val(isNew ? "" : pet.description || "");
  $("#petFormPhotoUrl").val(isNew ? "" : pet.photo_url || "");
  bootstrap.Modal.getOrCreateInstance(document.getElementById("petFormModal")).show();
}

// A warning when the chosen status doesn't fit the pet's applications
// (manage-applications.js). A new pet's id is "" -> 0, which has no applications.
function updatePetFormStatusWarning() {
  updateStatusWarning("#petFormStatus", "#petFormStatusWarning", Number($("#managePetId").val()));
}

$(document).on("change", "#petFormStatus", updatePetFormStatusWarning);

$(document).on("click", "#addPetButton", function () {
  openPetForm();
});

$(document).on("click", ".edit-pet", function () {
  openPetForm(findPetById(Number($(this).attr("data-id"))));
});

// "Save": POST /pets or PUT /pets/{id}. An empty photo address is sent as
// null: the pet then shows "Photo coming soon".
$(document).on("submit", "#petForm", function (e) {
  e.preventDefault();
  checkTrimmedFields(this); // from auth.js
  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return;
  }

  const form = this;
  const id = $("#managePetId").val(); // "" for a new pet
  const pet = {
    shelter_id: Number($("#petFormShelter").val()),
    name: $("#petFormName").val().trim(),
    species: $("#petFormSpecies").val(),
    breed_name: $("#petFormBreed").val().trim(),
    breed_api_id: $("#petFormBreedApiId").val().trim() || null,
    sex: $("#petFormSex").val(),
    birth_date: $("#petFormBirthDate").val(),
    status: $("#petFormStatus").val(),
    description: $("#petFormDescription").val().trim() || null,
    photo_url: $("#petFormPhotoUrl").val().trim() || null
  };

  const request = id === "" ? PetService.create(pet) : PetService.update(Number(id), pet);
  const message = id === "" ? pet.name + " was added." : "Changes to " + pet.name + " were saved.";
  sendForm(form, request, function () {
    bootstrap.Modal.getInstance(document.getElementById("petFormModal")).hide();
    showManagePetSaved(message);
  });
});

// The form closed (saved, Cancel, X or Esc): empty it for next time
$(document).on("hidden.bs.modal", "#petFormModal", function () {
  resetForm(document.getElementById("petForm")); // from auth.js
});


// ---------- Delete ----------

// Opens the delete modal: it asks first. The backend decides whether the pet
// can be deleted: not while applications or health records belong to it
// (409). Its message is then shown in the modal.
$(document).on("click", ".delete-pet", function () {
  const pet = findPetById(Number($(this).attr("data-id")));
  $("#petDeleteTitle").text("Delete " + pet.name + "?");
  $("#petDeleteText").text("This removes " + pet.name + " from PawFriends. It can't be undone.");
  $("#petDeleteId").val(pet.id);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("petDeleteModal")).show();
});

// "Delete" in the modal -> DELETE /pets/{id}
$(document).on("submit", "#petDeleteForm", function (e) {
  e.preventDefault();
  const pet = findPetById(Number($("#petDeleteId").val()));
  sendForm(this, PetService.delete(pet.id), function () {
    bootstrap.Modal.getInstance(document.getElementById("petDeleteModal")).hide();
    showManagePetSaved(pet.name + " was deleted.");
  });
});

// The delete modal closed: hide an error from the last try
$(document).on("hidden.bs.modal", "#petDeleteModal", function () {
  resetForm(document.getElementById("petDeleteForm")); // from auth.js
});
