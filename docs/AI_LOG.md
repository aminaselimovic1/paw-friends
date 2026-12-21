# AI Log

## Milestone 1

### Tools and tasks
- Claude Code (VS Code extension, agent mode, model Claude Opus 5.5): proposed the database entities for my topic.
  Prompt: "PawFriends is a pet adoption and veterinary record system. Shelters list pets, users browse them and apply to adopt, and every pet has a health history (vet visits and vaccinations). There are three roles: admin (…), vet (…) and user (…). Pet detail pages show breed info (…) from TheDogAPI or TheCatAPI, depending on the species."
  It proposed 6 entities: users, shelters, pets, adoption_applications, vet_records and vaccinations. I kept all six.

- Claude Code (same setup): created the project folder structure and .gitignore.
  Prompt: "Backend folders: routes, services, dao, middleware, config, logs (excluded from Git). Frontend folders: css, js, views (HTML templates), static assets. + .gitignore"
  It created the folders with empty .gitkeep files (Git does not track empty folders) and a .gitignore for config.php, log files, backend/vendor/ and OS/editor files. I kept it as generated.

- Claude Code (same setup): drafted AGENTS.md from the lab template and created this AI log.
  Prompt: "Let's write AGENTS.md and AI_LOG.md following the rules from the attached document."
  I reviewed AGENTS.md, shortened one rule to "Keep code simple and readable." and kept the rest as generated.

- Claude Code (same setup): added CLAUDE.md, the Frontend, Backend and Reviewer custom agents and the update-ai-log skill, in Claude Code's format (.claude/agents/ and .claude/skills/) instead of the lab's Copilot format.
  Prompt: "Regarding this - Adding a one-line CLAUDE.md containing @AGENTS.md makes sure it does. - can you do this? Regarding the custom agents and the update-ai-log skill, do this as well using Claude Code's format."
  I kept all of them as generated, without changes.

- Claude Code (same setup): checked that AGENTS.md and the custom agents work, with the lab's two test prompts.
  Prompts: "Which layer is allowed to call DAO classes in this project?" and "@agent-backend Add a footer to frontend/index.html"
  It answered from AGENTS.md (only services call DAO classes), and the backend agent refused to edit a file outside backend/. No files were changed.

- Claude Code (same setup, frontend agent): built the home page of the static SPA.
  Prompt: "@agent-frontend Let's start with static SPA. We're going to have the following pages in /frontend/views: (…) For starters, create hero, stats, 3 featured pets, "How adoption works", and a call to action button on the home page. Bootstrap template to use as inspiration: https://bootstrapmade.com/demo/Medicio/, but use a more cream color and Nunito font family for the body. (…)"
  It created home.html and style.css with cream colours, the Nunito font and a terracotta accent, because Medicio's teal had too little contrast with white text. It also pointed out that my page list had shelters.html twice.
  I kept the terracotta accent, and renamed the admin pages in my list to manage-shelters.html, manage-users.html and manage-applications.html.

- Claude Code (same setup): built the SPA shell with the navbar and footer, and added Bootstrap Icons.
  Prompt: "add the Bootstrap icons now for the navbar and footer, matching my project's topic"
  I approved Bootstrap Icons, a new library (AGENTS.md says to ask first), and asked for it to be added to the Technology stack in AGENTS.md. It created index.html with the navbar, the footer and an empty `<main id="app">` for the views.
  I kept it as generated, except for one bug in the logo colour (see "Where the AI was wrong").

- Claude Code (same setup): built a demo role switcher for the navbar, frontend/js/roles.js.
  Prompt: "Start with the role switcher. I added the images so that step is done as well."
  I gave it the list of which role sees which page, and chose a demo "view as" switcher from the three options it offered. At my request, it also deleted the old root index.html.
  I kept it as generated.

- Claude Code (same setup): built the login and register views.
  Prompt: "Let's work on login and register. Register should have the following fields: Full name (2–100 characters, required), Email (type="email", required), Phone (optional, digits, spaces and +), Password (min 8) and confirm password (must match), both with a show/hide button, "I agree to the terms" checkbox (required). Login should have the following fields: Email (type="email", required) and Password (required) + show/hide button. There is no role field on register: every new account is a user."
  It created login.html, register.html and auth.js, with HTML validation styled by Bootstrap. Login picks a demo role from the email and register shows a success message, based on notes I pasted.
  I kept it as generated, and checked minlength by hand.

- Claude Code (same setup, reviewer agent): reviewed the whole project against AGENTS.md and the Milestone 1 scope.
  Prompt: "@agent-reviewer check everything up to this point and see if anything is missing."
  It found five small bugs, and listed what is still missing for M1 (14 views, ERD, README, commits and PR).
  I fixed 4 of the 5 bugs (see "Where the AI was wrong"), and decided not to fix the fifth (square eye-button corners).

- Claude Code (same setup): built the My applications page.
  Prompt: "Let's work on the My applications page. For our first functional version, implement these in order: 1. Page header and application count. 2. Application cards with pet photo, name, date, shelter, and status. 3. A View details action. 4. A status filter. 5. An empty state. 6. Optional withdrawal and status history, once the underlying logic exists."
  It built items 1–5 with sample data in my-applications.js. Item 6 waits for the backend, because withdrawal and status history need schema changes.
  I kept it as generated.

- Claude Code (same setup, frontend agent): built the Pets page.
  Prompt: "@agent-frontend Implement a complete, polished Pets page that allows visitors to browse available pets and view their details. Create an attractive, responsive Pets page with the following sections. A. Page header (…) B. Search and filters (…) Search and filters should work together. Include a way to clear/reset all filters. Show a helpful message when no pets match the selected filters. Do not show adopted pets as available for adoption. C. Pet listings (…)"
  It created pets.html and pets.js with 12 sample pets, a search by name, four filters that work together, a Clear filters button and an empty state.
  I removed the header it built, because Home and About already have a hero, and asked for pagination with 6 pets per page. I kept the rest as generated.

- Claude Code (same setup): built the pet details page.
  Prompt: "Let's build pet-details next. Include, where available: Larger pet image. Name, species, breed, age, and gender. (…) Do not display fields that have no data, and do not fabricate medical records or claim that a pet is vaccinated unless the sample data explicitly says so. E. Adoption action and roles (…) Vets should be able to add relevant data, and admins should be able to edit the pets' details. Do not add new authentication logic or change the existing role system. (…)"
  Before building, it asked me three questions, and I chose sample health records, the vet and admin forms in modals, and a spot for the breed info. It created pet-details.html and pet-details.js, where vets add vet records and vaccinations and admins edit the pet.
  I kept it as generated.

- Claude Code (same setup): built the Shelters page.
  Prompt: "Let's work on the shelters page. The page should include: Search and filters: Search shelters by name or location, with optional filters for available animal types. Shelter cards: Display each shelter’s name, image or logo, location, short description, contact information, and a “View Details” button. Navigation: Provide a clear way to browse pets from a selected shelter. (…)"
  It created shelters.html and shelters.js with 4 sample shelters, a search, an "Available animals" filter and an empty state. "Browse pets" opens the Pets page filtered to that shelter.
  I kept it as generated.

- Claude Code (same setup): built the shelter details page with a map.
  Prompt: "Let's work on shelter-details first. For this page: Show the shelter’s full description, address, contact details, operating hours (if available), and pets available for adoption. Later on, we could also use the Google Maps API to display a map that shows the "exact location" of the shelter."
  It created shelter-details.html and shelter-details.js. It explained that Google Maps needs an API key with billing, and I chose "We can use OpenStreetMap with the Leaflet library". It added a Leaflet map with a pin and, at my request, added Leaflet to the Technology stack in AGENTS.md.
  I kept it as generated.

- Claude Code (same setup): built the vet dashboard.
  Prompt: "Let's work on the vet dashboard. It should include the following: Welcome header: “Welcome back, Dr. [Name]” with a short overview. Summary cards: Total assigned pets, health records updated, upcoming appointments (only if appointments are implemented), and pets needing follow-up. (…) Notifications or follow-ups: Highlight pets requiring another visit or vaccination when that information exists."
  It created vet-dashboard.html and vet-dashboard.js with summary cards, follow-ups from the vaccinations' next due dates, a pet records table and recent activity. It left out the appointments card, because the project has no appointments.
  I kept it as generated, except that the "Add" buttons later had to stay on the dashboard (see the bug fixes below).

- Claude Code (same setup): built the admin dashboard and the manage pages.
  Prompt: "Let's just create pages for everything we are missing and I will later do a big manual testing session where I will report any bugs that I find. Let's move onto the admin dashboard; you can add whatever makes sense here, but since the home page steps say that "our team reviews your applications", there should probably be and applications table."
  It created the admin dashboard and the manage applications, pets, shelters and users pages. Approving an application marks the pet as adopted, and records that other data points to can't be deleted.
  I kept it as generated.

- Claude Code (same setup): fixed the bugs from my manual testing.
  Prompt: "Here are some bugs / improvements that I've noticed." (with my bug report of 5 items)
  It fixed the bugs I reported, including emails like "a@a" being accepted (see "Where the AI was wrong"). At my request, the vet dashboard's "Add" buttons now open the forms on the dashboard. Before testing, I had also asked for demo accounts on the login card: "for testing Login, add an email and password on the card (for now, will be removed later) so that we can check what a successful login with a correct email and password looks like."

- Claude Code (same setup): fixed the bugs from my second round of manual testing.
  Prompt: "I tested every page in all four roles. The site is in good shape for the first milestone, but I found a few more real bugs. First, please fix the high priority bugs: 1. Three pages crash if a pet goes missing. (…) 2. Pages aren’t protected by role. (…)"
  Pages now show "Unknown pet" instead of crashing, and each role can open only its own pages. Claude Code found the same "button only hidden" problem in 4 more places, and I asked it to fix them too: "Fix the problems that you've found a well". It also asked before doing my two suggestions, and I accepted both.
  I kept it as generated.

- Claude Code (same setup): fixed the medium-priority bugs from my manual testing.
  Prompt: "next, let's work on the following medium priority issues I found: 1. Fields that contain only spaces pass validation everywhere. (…) 2. A pet’s status doesn’t match its applications. (…) 3. The Profile page always shows Lejla Kovač, whether you’re Guest, Vet or Admin, while the dashboards greet Emina or Selma. (…) 4. Phone validation is too loose. (…)"
  It fixed all four (see "Where the AI was wrong"). Claude Code asked what "Pending" should mean, and I chose that others can still apply to a pending pet. After my re-test, it removed the status dropdown in Manage pets, which I rejected: "No, I want the admin to be able to change the status." Now the dropdown stays and warns when the status doesn't match the pet's applications.
  I kept the rest as generated.

### Where the AI was wrong
- The PawFriends logo in the navbar turned black after a click (SPA shell).
  What was wrong: the CSS set the logo's terracotta colour only for its normal and hover states. After a click, the link keeps focus, and Bootstrap's `.navbar-brand:focus` rule (which is more specific than `.site-brand`) coloured it black.
  How I noticed: I clicked PawFriends in the navbar, and its text and icon turned black.
  How I fixed it: I reported it to Claude Code. It found the Bootstrap rule and added `.site-brand:focus` to the logo's colour rule in style.css. It then checked that the focused logo stays terracotta.

- Headings with a Bootstrap size class weren't bold (home view and footer).
  What was wrong: the heading rule in style.css (h1–h6: bold and brown) was weaker than Bootstrap's .h5 and .h6 classes, because a class beats a tag name. So `<h3 class="h5">` (pet card and step titles) and `<h2 class="h6">` (footer titles) had weight 500, and the card titles were grey instead of brown.
  How it was noticed: Claude Code noticed it in a screenshot while testing the router and confirmed it by measuring the styles in the browser.
  How it was fixed: I asked Claude Code to fix it ("Fix the headings first"). It added .h1–.h6 to the heading rule, and the measured styles were bold and brown afterwards.

- The home page said the wrong role approves adoption applications.
  What was wrong: step 3 of "How adoption works" (home.html, written by the frontend agent) said "The shelter team reviews your application and approves or rejects it". In PawFriends the admin approves or rejects applications (AGENTS.md), and there is no shelter-staff role.
  How it was noticed: the reviewer agent found it when I asked it to check the whole project.
  How I fixed it: I rewrote the step myself: "Our team reviews it" and "We will review your application and approve or reject it."

- The footer's social media links jumped to the home page.
  What was wrong: in the SPA shell, Claude Code used href="#" as a placeholder for the Facebook and Instagram links. With our hash router, "#" empties the hash, which the router treats as the home page, so clicking an icon on any page opened Home.
  How it was noticed: the reviewer agent found it when I asked it to check the whole project.
  How I fixed it: I changed the links myself to https://facebook.com and https://instagram.com and added target="_blank", so they open in a new tab.

- The phone menu stayed open when tapping the link of the current page.
  What was wrong: Claude Code's router closed the phone menu only when the hash changed. Tapping the link of the page you are already on (or Log out or the logo while on Home) doesn't change the hash, so the open menu stayed over the page.
  How it was noticed: the reviewer agent found it when I asked it to check the whole project.
  How I fixed it: I added a click handler in router.js that closes the open menu below 992px. Claude Code tested my fix and found that it missed dropdown items, Log out and the logo. I widened the selector to `#mainNav a, .navbar-brand`, and the test then passed for all of them.

- Role-specific navbar links flashed on first load.
  What was wrong: in Claude Code's role switcher, every role item was visible in the HTML until roles.js ran (after jQuery and Bootstrap had downloaded), so for a moment the links of every role were shown.
  How it was noticed: the reviewer agent found it when I asked it to check the whole project.
  How I fixed it: I first hid the items with a CSS rule (`[data-roles] { visibility: hidden; }`) and showed them again in roles.js. Claude Code's test showed that role-specific elements inside views loaded later would then stay invisible. I removed that, and asked Claude Code to start every role item with class="d-none" in index.html and to call showLinksFor(getRole()) in router.js after each view is loaded. Claude Code tested it: each role sees only its own links, no role item is visible before the scripts run, and role-specific elements inside views are shown only to their role.

- The Edit pet details form let the birth date be left empty (pet details).
  What was wrong: Claude Code made the birth date optional in the admin's edit form. The Pets page calculates each pet's age and age group from the birth date, so after clearing it, the Pets list showed "NaN years".
  How it was noticed: Claude Code's own test in headless Chrome, before handing the page over.
  How it was fixed: Claude Code made the birth date required in the form and removed the code that hid Age and Born on the details page.

- The vet dashboard was wider than a phone screen (vet dashboard).
  What was wrong: at phone width (390px) the page was 466px wide and scrolled sideways. The hidden "Actions" header in the pet table uses Bootstrap's visually-hidden class (position: absolute), so it wasn't kept inside the table's scrolling box.
  How it was noticed: Claude Code's own width check at 390px, before handing the page over.
  How it was fixed: Claude Code added position-relative to the table's box.

- Email fields accepted "a@a" (login, register, contact and the other forms).
  What was wrong: the forms relied only on type="email", which accepts addresses without a dot.
  How I noticed: during my manual testing.
  How it was fixed: I reported it, and Claude Code added a pattern to all six email fields that also requires a dot and an ending like .com, with a clearer error message.

- Pages crashed when a pet was missing (manage applications, admin dashboard, My applications, vet dashboard).
  What was wrong: Claude Code's code used findPetById(…).name without checking that the pet exists, so the pages threw a TypeError and showed empty tables. The pet could go missing because the delete check only hid the Delete button (d-none): its click handler didn't check again, so a script could still delete a pet with applications.
  How I noticed: during my manual testing, after I removed Rocky with a script. Claude Code's first fix missed the vet dashboard, and I found it in my next round.
  How it was fixed: I reported it. Claude Code made the pages show "Unknown pet" and made the delete check again in its click handler. It found the same "only hidden" problem in the shelter and user deletes, Approve/Reject and the admin's own role, and fixed those at my request. Then it checked every lookup in the frontend for the same crash.

- Fields made only of spaces passed validation (all forms).
  What was wrong: Claude Code's forms relied on required and minlength, which check the value before it is trimmed. Names, subjects, messages, breeds, addresses and vaccine names of only spaces were accepted, and register accepted a password of eight spaces. Add pet then saved a pet with an empty name ("was added.").
  How I noticed: during my manual testing.
  How it was fixed: I reported it. Claude Code added a check of the trimmed value to every form with text fields (with setCustomValidity), Profile now trims the values it saves, and a new password can't be only spaces.

- A pet's status didn't match its applications (manage applications and the sample data).
  What was wrong: rejecting a pet's only pending application left it "Pending", and in Claude Code's sample data Luna and Rocky were "Available" although they had pending applications.
  How I noticed: during my manual testing (Mia stayed "Pending" after I rejected her only application).
  How it was fixed: I reported it. Claude Code made the pet available again when its last pending application is rejected, and changed Luna and Rocky to "Pending".

- The phone pattern accepted "+", "++++" and "+++ " (register, Profile and the shelter form).
  What was wrong: the pattern [0-9+ ]+ allows digits, + and spaces in any order. It followed my register spec ("digits, spaces and +") word for word, but Claude Code didn't point out that this doesn't describe a phone number.
  How I noticed: during my manual testing.
  How it was fixed: I reported it, and Claude Code changed the pattern to 6–15 digits with + only at the start.

- Profile always showed Lejla Kovač (Profile page).
  What was wrong: Claude Code gave Profile its own copy of one account, so every role saw Lejla, and renaming her in Manage users didn't change her profile.
  How I noticed: during my manual testing.
  How it was fixed: I reported it, and Claude Code made Profile read the current role's account from the shared list of users.

## Milestone 2

### Tools and tasks
- Claude Code (VS Code extension, agent mode, model Claude Opus 5.5): wrote the database schema, backend/database/pawfriends.sql.
  Prompt: "here is the document you've asked for. keep the 6 tables for now. and add .sql to the file path you suggested." (with the course reading on the DAO layer)
  It created the database paw_friends with the 6 tables from the ERD, their primary and foreign keys, and column lengths taken from the forms' maxlength. The foreign keys use ON DELETE RESTRICT, so a row that other rows point to can't be deleted, the same rule the admin pages show. It tested the file in a temporary database.
  I kept it as generated, and decided not to add users.created_at, because it isn't in the ERD. Later I made the application message optional, because the sample data has an application without one.

- Claude Code (same setup, reviewer agent): reviewed all of Milestone 2 before the pull request.
  Prompt: "@agents-reviewer Check everything for Milestone 2 and see if there are any issues."
  It confirmed that every Milestone 2 requirement is met and found no serious problems, but reported one bug in BaseDao and six smaller issues.
  I fixed five of them myself: the BaseDao bug (see "Where the AI was wrong"), outdated Milestone 1 wording and missing steps in the README's run instructions, a link from the README's entities to the ERD, and a check that stops test-dao.php from running in a browser. I left the other two as they were.

### Where the AI was wrong
- The draft ERD showed five optional fields as required (ERD, found while writing the database schema).
  What was wrong: in the Milestone 1 ERD, written with Claude Code, shelters.description, shelters.latitude, shelters.longitude, pets.description and vet_records.diagnosis had no "optional" mark, although their form fields are not required (the shelter form even labels latitude and longitude "(optional)"). As NOT NULL columns, they would have made those forms fail to save once they are connected to the backend.
  How it was noticed: Claude Code noticed it while writing the database schema, by comparing every column with the forms' required and maxlength attributes.
  How it was fixed: Claude Code made the five columns optional in pawfriends.sql, and at my request ("This needs to be fixed") also marked them as optional in the ERD.

- The schema made the application message required, although the sample data has an application without one (database schema).
  What was wrong: Claude Code made adoption_applications.message required (NOT NULL), as in the ERD, after comparing the columns with the forms. But there is no apply form yet, and the Milestone 1 sample data has an application without a message, which the admin's review page shows as "No message." I had already imported the schema in phpMyAdmin.
  How it was noticed: Claude Code noticed it in the next step, while turning the sample data into INSERT statements, because that application would have failed to import.
  How it was fixed: I chose to make the message optional, and Claude Code changed it in pawfriends.sql and the ERD.

- BaseDao's update() failed when the data contained an id (DAO layer).
  What was wrong: Claude Code took update() from the course reading. When the data included an id, for example a whole row loaded with getById(), the query used the :id placeholder twice, which real prepared statements don't allow, so update() threw a PDOException (HY093). Claude Code's own tests never passed an id, so they didn't catch it.
  How it was noticed: the reviewer agent found it when I asked it to check all of Milestone 2, and Claude Code reproduced the error.
  How I fixed it: I added unset($data['id']) at the start of update(), so the id is only used in the WHERE part. Claude Code then tested that a whole row can be updated.

## Milestone 3

### Tools and tasks
- Claude Code (VS Code extension, agent mode, model Claude Opus 5.5): set up the backend skeleton, following Readings 05 and 06.
  Prompt: "Build the backend skeleton next: composer.json with Flight and swagger-php, .htaccess, and an index.php with the error handlers and one test route. Then check in the browser that Flight answers with JSON."
  It created backend/composer.json (FlightPHP and swagger-php, installed with Composer), the .htaccess that sends every request to index.php, and index.php with one error handler (400 for invalid input, 409 for a broken business rule, 500 with a general message), JSON answers for 404 and 405, and a test route GET /. It installed the libraries with XAMPP's PHP 8.2, because the default PHP on my computer is 8.5 and could have picked versions that don't run under XAMPP. It tested the routes through Apache and the error handler with test routes that throw on purpose.
  I kept it as generated.

- Claude Code (same setup): wrote the services and REST routes for all six entities, following Readings 04 and 05.
  Prompt: "(…) first create BaseService and the first entity end to end which will be ShelterService with ShelterRoutes.php", then one prompt per entity with its rules, e.g. "Create UserService and UserRoutes.php next. Rules: a unique email (409), the password hashed with password_hash(), password_hash never returned by the API, and roles user/vet/admin."
  It created BaseService and one service per entity with validation, an allow-list of fields and the business rules (409 for a broken rule), one routes file per entity with full CRUD, and transactions for applying and reviewing adoption applications. Before each entity it read the M1 forms, which showed that the admin's "Add user" form had no password field; at my request it added one. It tested every route through Apache and restored the database after each test.
  I chose the rules for each entity and kept the code as generated.

- Claude Code (same setup): built the external API feature, the breed info from TheDogAPI and TheCatAPI.
  Prompt: "Build the external API, meaning BreedService and GET /pets/{id}/breed-info, together with filling in breed_api_id for the 12 sample pets. (…)"
  It looked up the breed ids in both APIs, filled them in pawfriends.sql and in the database, and wrote BreedService, which calls the API with a timeout and the key from config.php. If the API fails, the details go to the error log and the user gets a friendly message (503). It tested the 12 pets with the real APIs and every kind of failure with a fake API.
  I kept it as generated.

- Claude Code (same setup): wrote the OpenAPI documentation for every endpoint, with a Swagger UI page, following Reading 06.
  Prompt: "(…) the OpenAPI documentation for every endpoint in one pass. That means backend/public/v1/docs/ with doc_setup.php (the schemas), one *Paths.php file per routes file, swagger.php and the Swagger UI page. Then give me test cases so I can check everything on the page itself by myself."
  It documented all 37 endpoints with their request and response schemas and every status code they can return, checked that every route is documented, and gave me 28 test cases for the page.
  I ran all 28 test cases myself. One expected value in the list was wrong (shelter 1 has 5 pets, not 6); the code was right. I kept the documentation as generated.

- Claude Code (same setup, reviewer agent): reviewed all of Milestone 3 before the pull request.
  Prompt: "(…) @agent-reviewer do your thing."
  It confirmed that all Milestone 3 requirements are met, and reported five problems and several smaller suggestions.
  I fixed two problems myself (cases below) and decided that only users may apply to adopt. Claude Code fixed the rest: the breed id when a pet's species changes, visits and vaccinations dated before the pet's birth, a maximum password length, and a few small points in the documentation. One finding was wrong (see below). I left one rare case (two admins approving at the same moment) for later.

### Where the AI was wrong
- The error handler answered 200 with an empty body (backend skeleton).
  What was wrong: Claude Code wrote the error handler as in Reading 05, with Flight::json(). In FlightPHP 3.19, json() only prepares the answer, and after an exception nothing sends it, so a request with invalid data got 200 and an empty body instead of 400 and the error message.
  How it was noticed: Claude Code suspected it after reading Flight's source code and confirmed it with test routes that throw exceptions on purpose.
  How it was fixed: Claude Code changed the handler to Flight::jsonHalt(), which sends the answer immediately, and tested again: 400, 409 and 500 now come back with the right JSON.

- "Show password" made a valid password block the form (frontend validation).
  What was wrong: the check that ignores spaces at the start and end of text fields, written with Claude Code in Milestone 1, chose the fields by type="text". "Show password" changes a password field to type="text", so a shown password like " 1234567 " counted as 7 characters and was "too short", and the error stayed after hiding it again, so a valid password blocked the form.
  How it was noticed: Claude Code noticed it in Milestone 3 while adding a password field to the admin's user form, and I asked it to fix it.
  How it was fixed: password fields are now recognised by their autocomplete attribute, which doesn't change; Claude Code tested the old and the new version in a browser.

- Wrong-type input answered 500 instead of 400 (services).
  What was wrong: the validation helpers that Claude Code wrote called trim() directly on the request data. When a field was an array or true instead of text, for example {"name": ["Happy Paws"]}, PHP threw a TypeError, so the API answered 500 "Something went wrong on the server" instead of 400 with a clear message.
  How it was noticed: the reviewer agent found it when I asked it to check all of Milestone 3, and Claude Code reproduced it (500, and a TypeError in the error log).
  How I fixed it: I added validateTextValue() to BaseService, which accepts only text or numbers and otherwise throws an InvalidArgumentException (400), and used it in all the helpers and for next_due_date in VaccinationService. Claude Code retested it: arrays and true now get 400, and a missing field still gets "is required".

- PHP errors could show server file paths (index.php).
  What was wrong: Flight's error handler only starts in Flight::start(), after all the require_once lines in index.php. If one of them failed, for example on a fresh clone without config.php, PHP would print the error with the full file path whenever display_errors is on. It's off on my XAMPP, but it could be on another server.
  How it was noticed: the reviewer agent found it in the same review.
  How I fixed it: I added ini_set('display_errors', '0') at the top of index.php, before any require.

- The reviewer agent reported a bug that wasn't there (external API).
  What was wrong: the reviewer agent wrote, from memory and without checking, that the real breed APIs answer an unknown breed id with 200 and an empty object (or 400), so BreedService would answer 503 instead of "breed": null. It also said the breed id and life span in the Swagger schema had a different format than the real answers.
  How it was noticed: Claude Code had tested the real APIs earlier. Both answer 404 for an unknown id, our API returned "breed": null for the id 99999, and the real answers have "id": "149" and "life_span": "10-12".
  How it was fixed: nothing needed to change; I didn't apply the suggested fix.

## Milestone 4

### Tools and tasks
- Claude Code (VS Code extension, agent mode, model Claude Opus 5.5): built register and login with JWT, following Reading 07.
  Prompt: "Changes committed. Let's work on authentication: install firebase/php-jwt, add JWT_SECRET to config.php (with a random value, not committed) and a placeholder to config.example.php. Then build AuthService and AuthRoutes (POST /auth/register, POST /auth/login) with the login and register log lines. The OpenAPI docs and the "Bearer token" security scheme are part of the same step."
  It installed firebase/php-jwt 7 with XAMPP's PHP, added a random secret to my config.php without showing it in the chat, and wrote AuthService and the two routes: register always gives the role user, login answers 401 with the same message for a wrong email and a wrong password, and both return the user with a token that is valid for 24 hours. It documented both routes in Swagger with the Bearer token scheme and tested everything on a temporary copy of the database.
  I kept it as generated.

- Claude Code (VS Code extension, agent mode, model Claude Opus 5.5): protected the API with JWT and role middleware, following Reading 07.
  Prompt: "Changes committed, start step 3.
  New middleware: AuthMiddleware and RoleMiddleware, plus a new ForbiddenException (403).
  .htaccess: the 2 lines that pass the token header through to PHP.
  Routes: every routes file gets the groups from the table, and GET /auth/me is added.
  Ids and ownership: user_id, vet_id and reviewed_by come from the token. The "your own account" and "the vet who wrote it" checks go in the services.
  Docs: Swagger shows which routes need the token, with 401 and 403 on the protected ones.
  Tests: guest, user, vet and admin against every route."
  Before this step I had asked it for a table of who may use each of the 40 routes. I approved the table and decided that only the vet who wrote a vet record or vaccination may change it, and that vets and admins see all of them. It then wrote AuthMiddleware and RoleMiddleware, put each routes file's protected routes in a group, took the user, vet and reviewer ids from the token instead of the request body, added the ownership checks in the services and documented 401/403 in Swagger. It tested every role on every route (191 checks) on a temporary copy of the database and found that on XAMPP the two Authorization lines in .htaccess are needed, or a valid token gets 401.
  I kept it as generated.

### Where the AI was wrong
- Logged-in users were logged as guests on public routes (logging).
  What was wrong: the Logger that Claude Code wrote took the user from Flight::get('user'), which only AuthMiddleware sets. Public routes such as GET /pets don't run AuthMiddleware, so a logged-in user's requests to them were written as "user=- role=guest", although the page sends the token with every request. Reading 07 says every request line has the user and role. Claude Code's earlier tests didn't catch it.
  How it was noticed: Claude Code noticed it in the full log test, when it logged in through the real frontend and compared the log lines with the page's requests.
  How it was fixed: I chose to fix it. Claude Code moved the token check into one method, AuthMiddleware::getUserFromToken(), which the Logger also uses on public routes. A missing, expired or invalid token there is still just a guest, so public pages keep working. It retested every kind of token on public and protected routes and ran the whole log test again.

- Health records and applications couldn't be fully managed in the app (frontend).
  What was wrong: the pages that Claude Code built in Milestone 1 and connected to the API in Milestone 4 had no way to edit or delete a vet record or a vaccination, or to delete an adoption application, and the pet forms had no photo field, although the backend had all these routes. The course requires every entity to be fully manageable through the user interface. Claude Code's tests only checked what the pages already had.
  How it was noticed: the reviewer agent found it when I asked it to check all of Milestone 4.
  How it was fixed: I decided that admins may also edit and delete health records, while only vets add them. Claude Code added Edit and Delete to every health record on the pet's page (for the vet who wrote it and for admins), Delete on the applications page and a photo address in both pet forms, and changed the backend so that an admin's edit keeps the record's vet. It tested every role on a temporary copy of the database.

- Two rejected requests at once broke the return to the page after login (frontend).
  What was wrong: apiRequest(), which Claude Code wrote, logs out and opens #login?next=<this page> when the server rejects the token (401). Pages that send several requests at once, such as a pet's page or the vet dashboard, got a 401 for each, and the second one read the address the first had just set. The address became #login?next=login?next=…, so after logging in I landed on the home page instead of the page I was on.
  How it was noticed: the reviewer agent found it in the same review.
  How I fixed it: apiRequest() now logs out only if the rejected token is still the stored one (getToken() === token), so only the first 401 redirects. Claude Code tested it in a browser with a token the server rejects: a pet's page now goes to #login?next=pet-details%3Fid%3D1 and opens the same pet again after logging in.

- Esc didn't close a dialog after the server refused the action (frontend).
  What was wrong: sendForm(), which Claude Code wrote, disables the form's submit button while the request runs. The button I had clicked had the focus, and a disabled button loses it, so the focus moved to the page, outside the dialog. Bootstrap closes a dialog with Esc only when the focus is inside it, so after an error Esc did nothing. This affected every dialog with a form, for example the 409 when deleting a pet that has applications.
  How it was noticed: my manual test of Milestone 4. In Manage pets, Esc didn't close the Delete dialog after its 409 error, and the Edit dialog then opened on top of it.
  How it was fixed: Claude Code reproduced it in headless Chrome to find the cause. sendForm() now remembers the focused button and gives it the focus back after an error. Tested: after the 409 the focus is on Delete, Esc closes the dialog, and Edit then opens on its own. Claude Code couldn't reproduce the Edit dialog opening on top.

- An old success message stayed next to a new error (frontend).
  What was wrong: on the manage pages, the pet's page and the vet dashboard, the green message of a finished action stayed on screen until I left the page. When the next action failed, the old message was shown next to the new error.
  How it was noticed: my manual test of Milestone 4. In Manage shelters, "Test Shelter D2 was deleted." was still shown above the error for deleting Happy Paws.
  How it was fixed: Claude Code gave the six green messages a shared class (saved-message), and auth.js hides them whenever a dialog opens, because a new action starts there. Tested in headless Chrome.
