// Home page (everyone): the numbers in the stats row and the featured pets.
// From M4 both come from the REST API: the pets and the shelters, which are
// public. The rest of the page is fixed text.
//
// Reuses: pets, addShelterNames and createPetCard (pets.js) and shelters
// (shelters.js).

// Up to 3 pets that are still looking for a home (not adopted), those with a
// photo first, so the home page looks its best. Inside each group sort()
// keeps the API's order (by id).
function getFeaturedPets() {
  return pets
    .filter(function (pet) { return pet.status !== "adopted"; })
    .sort(function (a, b) { return (b.photo_url ? 1 : 0) - (a.photo_url ? 1 : 0); })
    .slice(0, 3);
}

function renderHome() {
  const adoptedCount = pets.filter(function (pet) { return pet.status === "adopted"; }).length;
  $("#statAdopted").text(adoptedCount);
  $("#statWaiting").text(pets.length - adoptedCount);
  $("#statShelters").text(shelters.length);
  // A Set keeps each value only once, so its size is the number of different cities
  const cities = new Set(shelters.map(function (shelter) { return shelter.city; }));
  $("#statCities").text(cities.size);

  const featured = getFeaturedPets();
  const list = $("#featuredPetList").empty();
  featured.forEach(function (pet) {
    list.append(createPetCard(pet)); // from pets.js
  });
  $("#featuredPets").toggleClass("d-none", featured.length === 0);
}

// The router announces every loaded view. On this one, ask the API for the
// pets and the shelters (both at once), then fill in the numbers and cards.
$(document).on("viewLoaded", function (e, route) {
  if (route === "home") {
    const request = $.when(PetService.getAll(), ShelterService.getAll());
    loadPageData(request, function (petAnswer, shelterAnswer) { // utils/api.js
      pets = petAnswer[0];
      shelters = shelterAnswer[0];
      addShelterNames(pets, shelters);
      renderHome();
    });
  }
});
