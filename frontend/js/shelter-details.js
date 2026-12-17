// Shelter details page (everyone): one shelter, chosen by the link
// (#shelter-details?id=2), with its description, contact details, opening
// hours, a map and the pets it has available for adoption.
// From M4 the shelter and its pets come from the REST API
// (services/shelter-service.js).
//
// Reuses (all scripts share one global scope): pets, addShelterNames and
// createPetCard (pets.js), getAvailableShelterPets, getShelterPetCounts,
// getShelterPetsText and getTelHref (shelters.js), getInitials (profile.js)
// and getHashParam (router.js). The map uses L, the global object of Leaflet.

// The Leaflet map of the shelter shown now, or null. Kept so the old map can
// be removed before a new one is made: every visit to the page loads a new
// map <div>, so a new map is needed each time.
let shelterMap = null;

// "Monday–Friday: 9:00–17:00\nSunday: closed" -> one list item per line.
// The whole block is hidden when the shelter has no opening hours.
function renderShelterHours(shelter) {
  const list = $("#shelterHoursList").empty();
  if (shelter.opening_hours) {
    shelter.opening_hours.split("\n").forEach(function (line) {
      list.append($("<li>").text(line));
    });
  }
  $("#shelterHours").toggleClass("d-none", !shelter.opening_hours);
}

// A map with a pin at the shelter's coordinates (Leaflet + OpenStreetMap).
// The section is hidden when the shelter has no coordinates, or when Leaflet
// couldn't be loaded from the CDN (then L doesn't exist).
function renderShelterMap(shelter) {
  const canShowMap = typeof L !== "undefined"
    && shelter.latitude !== null
    && shelter.longitude !== null;
  $("#shelterLocation").toggleClass("d-none", !canShowMap);

  if (shelterMap !== null) {
    shelterMap.remove(); // frees the previous map (its events and layers)
    shelterMap = null;
  }
  if (!canShowMap) {
    return;
  }

  // Leaflet uses [latitude, longitude]; 15 = zoomed in to street level.
  // scrollWheelZoom: false, so scrolling down the page doesn't zoom the map.
  // The API sends DECIMAL columns as text ("43.856300"): Number() first.
  const position = [Number(shelter.latitude), Number(shelter.longitude)];
  shelterMap = L.map("shelterMap", { scrollWheelZoom: false }).setView(position, 15);

  // The map images ("tiles") come from OpenStreetMap. Its rules require
  // this credit, which Leaflet shows in the corner of the map.
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  }).addTo(shelterMap);

  // The pin's popup. It's built with .text() and given to Leaflet as an
  // element: a plain string would be read as HTML.
  const popup = $("<div>");
  $("<strong>").text(shelter.name).appendTo(popup);
  $("<div>").text(shelter.address + ", " + shelter.city).appendTo(popup);
  L.marker(position).addTo(shelterMap).bindPopup(popup[0]);
}

// The shelter's available pets, as the same cards as on the Pets page
function renderShelterPets(shelter) {
  const availablePets = getAvailableShelterPets(shelter.id);

  const list = $("#shelterPetList").empty();
  availablePets.forEach(function (pet) {
    list.append(createPetCard(pet)); // from pets.js
  });

  // "1 dog and 1 cat available", or the empty state when there are none
  $("#shelterPetsCount").text(availablePets.length > 0 ? getShelterPetsText(getShelterPetCounts(shelter.id)) : "");
  $("#shelterPetsEmpty").toggleClass("d-none", availablePets.length > 0);
}

// Fills the whole page with the shelter from the API.
// .text() and .attr() put the data in as plain text, never as HTML.
function renderShelterDetails(shelter) {
  $("#shelterNotFound").addClass("d-none");
  $("#shelterContent").removeClass("d-none");

  $("#shelterDetailLogo").text(getInitials(shelter.name)); // "Happy Paws Shelter" -> "HP"
  $("#shelterDetailName").text(shelter.name);
  $(".shelter-detail-name").text(shelter.name); // in "About Happy Paws Shelter"
  $("#shelterDetailCity").text(shelter.city);

  // The full description, only when there is one
  $("#shelterDetailDescription").text(shelter.description || "");
  $("#shelterAbout").toggleClass("d-none", !shelter.description);

  $("#shelterDetailAddress").text(shelter.address + ", " + shelter.city);
  $("#shelterDetailPhone").text(shelter.phone).attr("href", getTelHref(shelter.phone));
  $("#shelterDetailEmail").text(shelter.email).attr("href", "mailto:" + shelter.email);

  renderShelterHours(shelter);
  renderShelterMap(shelter);
  renderShelterPets(shelter);
}

// The router announces every loaded view. On this one, ask the API for the
// shelter in the link and its pets (both at once), then fill the page.
// The id from the link is text ("2"); a missing or unknown id answers 404,
// which shows "Shelter not found". Any other error goes above the page.
$(document).on("viewLoaded", function (e, route) {
  if (route === "shelter-details") {
    const id = Number(getHashParam("id"));
    const request = $.when(ShelterService.getById(id), ShelterService.getPets(id));
    loadPageData(request, function (shelterAnswer, petAnswer) { // utils/api.js
      const shelter = shelterAnswer[0];
      pets = petAnswer[0];
      addShelterNames(pets, [shelter]); // they're all this shelter's pets
      renderShelterDetails(shelter);
    }, function (xhr) {
      if (xhr.status === 404) {
        $("#shelterNotFound").removeClass("d-none");
      } else {
        showPageError(xhr);
      }
    });
  }
});
