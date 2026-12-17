// Manage shelters page (admin): every shelter, with search, and add / edit /
// delete in modals.
// From M4 the shelters (and the pets, for the count per shelter) come from
// the REST API, and saving and deleting are requests to it.
//
// Reuses: shelters (shelters.js), pets (pets.js), findShelterById
// (manage-pets.js), and resetForm, checkTrimmedFields and sendForm (auth.js).

// The pets of this shelter (all statuses)
function getShelterPets(shelterId) {
  return pets.filter(function (pet) {
    return pet.shelter_id === shelterId;
  });
}

// The shelters whose name or city contains the search text
function getFilteredManagedShelters() {
  const search = $("#manageShelterSearch").val().trim().toLowerCase();
  return shelters.filter(function (shelter) {
    return shelter.name.toLowerCase().includes(search)
      || shelter.city.toLowerCase().includes(search);
  });
}

// One table row, from the <template> in manage-shelters.html.
// .text() and .attr() put the data in as plain text, never as HTML.
function createManagedShelterRow(shelter) {
  const row = $($("#manageShelterRowTemplate").html());
  row.find(".managed-shelter-name").text(shelter.name).attr("href", "#shelter-details?id=" + shelter.id);
  row.find(".managed-shelter-city").text(shelter.city);
  row.find(".managed-shelter-phone").text(shelter.phone);
  row.find(".managed-shelter-email").text(shelter.email);
  row.find(".managed-shelter-pets").text(getShelterPets(shelter.id).length);
  row.find(".edit-shelter").attr("data-id", shelter.id).attr("aria-label", "Edit " + shelter.name);
  row.find(".delete-shelter").attr("data-id", shelter.id).attr("aria-label", "Delete " + shelter.name);
  return row;
}

// The table, the count, or the empty message
function renderManageShelters() {
  const shown = getFilteredManagedShelters();
  const body = $("#manageShelterTableBody").empty();
  shown.forEach(function (shelter) {
    body.append(createManagedShelterRow(shelter));
  });

  const word = shelters.length === 1 ? "shelter" : "shelters";
  $("#manageShelterCount").text(shown.length === shelters.length
    ? shelters.length + " " + word
    : "Showing " + shown.length + " of " + shelters.length + " " + word);
  $("#manageShelterTableWrapper").toggleClass("d-none", shown.length === 0);
  $("#manageShelterEmpty").toggleClass("d-none", shown.length > 0);
}

// Asks the API for every shelter and every pet (the "Pets" column), both at
// once, then draws the table. Called when the page opens and after every
// save or delete.
function loadManageShelters() {
  const request = $.when(ShelterService.getAll(), PetService.getAll());
  loadPageData(request, function (shelterAnswer, petAnswer) { // utils/api.js
    shelters = shelterAnswer[0];
    pets = petAnswer[0];
    renderManageShelters();
  });
}

// After a save or delete: the message above the table, and the table again
function showManageShelterSaved(message) {
  $("#manageShelterSaved").text(message).removeClass("d-none");
  loadManageShelters();
}

$(document).on("viewLoaded", function (e, route) {
  if (route === "manage-shelters") {
    loadManageShelters();
  }
});

// Search
$(document).on("input", "#manageShelterSearch", renderManageShelters);
$(document).on("submit", "#manageShelterFilters", function (e) {
  e.preventDefault(); // Enter in the search box would reload the page
});
$(document).on("click", "#manageShelterClear", function () {
  document.getElementById("manageShelterFilters").reset();
  renderManageShelters();
});


// ---------- Add and edit (one modal) ----------

// Fills the form and opens it: an empty form for a new shelter, or its values
function openShelterForm(shelter) {
  const isNew = shelter === undefined;
  $("#shelterFormTitle").text(isNew ? "Add shelter" : "Edit " + shelter.name);
  $("#manageShelterId").val(isNew ? "" : shelter.id);
  $("#shelterFormName").val(isNew ? "" : shelter.name);
  $("#shelterFormAddress").val(isNew ? "" : shelter.address);
  $("#shelterFormCity").val(isNew ? "" : shelter.city);
  $("#shelterFormPhone").val(isNew ? "" : shelter.phone);
  $("#shelterFormEmail").val(isNew ? "" : shelter.email);
  $("#shelterFormDescription").val(isNew ? "" : shelter.description || "");
  $("#shelterFormHours").val(isNew ? "" : shelter.opening_hours || "");
  // null (no coordinates) becomes an empty field. The API sends the
  // coordinates as text with 6 decimals ("43.856300"); Number() drops the
  // extra zeros (43.8563).
  $("#shelterFormLatitude").val(isNew || shelter.latitude === null ? "" : Number(shelter.latitude));
  $("#shelterFormLongitude").val(isNew || shelter.longitude === null ? "" : Number(shelter.longitude));
  bootstrap.Modal.getOrCreateInstance(document.getElementById("shelterFormModal")).show();
}

$(document).on("click", "#addShelterButton", function () {
  openShelterForm();
});

$(document).on("click", ".edit-shelter", function () {
  openShelterForm(findShelterById(Number($(this).attr("data-id"))));
});

// Latitude and longitude: both or neither (the map needs both).
// setCustomValidity() marks the latitude field invalid, like the password match on register.
function checkShelterCoordinates() {
  const latitudeField = document.getElementById("shelterFormLatitude");
  const latitude = latitudeField.value;
  const longitude = $("#shelterFormLongitude").val();
  const onlyOne = (latitude === "") !== (longitude === ""); // one is empty, the other isn't
  latitudeField.setCustomValidity(onlyOne ? "Fill in both coordinates, or neither." : "");
  $("#shelterLatitudeFeedback").text(onlyOne
    ? "Fill in both coordinates, or neither."
    : "Enter a number from -90 to 90.");
}

$(document).on("input", "#shelterFormLatitude, #shelterFormLongitude", checkShelterCoordinates);

// "Save": POST /shelters or PUT /shelters/{id}
$(document).on("submit", "#shelterForm", function (e) {
  e.preventDefault();
  checkTrimmedFields(this); // from auth.js
  checkShelterCoordinates();
  $(this).addClass("was-validated");
  if (!this.checkValidity()) {
    return;
  }

  const form = this;
  const id = $("#manageShelterId").val(); // "" for a new shelter
  const latitude = $("#shelterFormLatitude").val();
  const longitude = $("#shelterFormLongitude").val();
  const shelter = {
    name: $("#shelterFormName").val().trim(),
    address: $("#shelterFormAddress").val().trim(),
    city: $("#shelterFormCity").val().trim(),
    phone: $("#shelterFormPhone").val().trim(),
    email: $("#shelterFormEmail").val().trim(),
    description: $("#shelterFormDescription").val().trim() || null,
    opening_hours: $("#shelterFormHours").val().trim() || null,
    // A number field's value is text: Number() makes it a number; empty = null
    latitude: latitude === "" ? null : Number(latitude),
    longitude: longitude === "" ? null : Number(longitude)
  };

  const request = id === "" ? ShelterService.create(shelter) : ShelterService.update(Number(id), shelter);
  const message = id === "" ? shelter.name + " was added." : "Changes to " + shelter.name + " were saved.";
  sendForm(form, request, function () {
    bootstrap.Modal.getInstance(document.getElementById("shelterFormModal")).hide();
    showManageShelterSaved(message);
  });
});

// The form closed (saved, Cancel, X or Esc): empty it for next time
$(document).on("hidden.bs.modal", "#shelterFormModal", function () {
  resetForm(document.getElementById("shelterForm")); // from auth.js
});


// ---------- Delete ----------

// Opens the delete modal: it asks first. The backend decides whether the
// shelter can be deleted: not while it still has pets (409). Its message is
// then shown in the modal.
$(document).on("click", ".delete-shelter", function () {
  const shelter = findShelterById(Number($(this).attr("data-id")));
  $("#shelterDeleteTitle").text("Delete " + shelter.name + "?");
  $("#shelterDeleteText").text("This removes " + shelter.name + " from PawFriends. It can't be undone.");
  $("#shelterDeleteId").val(shelter.id);
  bootstrap.Modal.getOrCreateInstance(document.getElementById("shelterDeleteModal")).show();
});

// "Delete" in the modal -> DELETE /shelters/{id}
$(document).on("submit", "#shelterDeleteForm", function (e) {
  e.preventDefault();
  const shelter = findShelterById(Number($("#shelterDeleteId").val()));
  sendForm(this, ShelterService.delete(shelter.id), function () {
    bootstrap.Modal.getInstance(document.getElementById("shelterDeleteModal")).hide();
    showManageShelterSaved(shelter.name + " was deleted.");
  });
});

// The delete modal closed: hide an error from the last try
$(document).on("hidden.bs.modal", "#shelterDeleteModal", function () {
  resetForm(document.getElementById("shelterDeleteForm")); // from auth.js
});
