Jacob Allen: jalleno5
Simon Tougas: sftougas
Ann Marie Nguyen: annmarienguyen
Ceana Tran: ccstu00

- There will be mandatory meetings Monday 6PM. Additional meetings can be arranged if issues arise.
- "done" means that a PR has been reviewed by at least one teammate, preferably all.
- Meetings will scheduled for major disagreements, whilst minor disagreements will be resolved via Discord

WHAT IS THIS PROJECT?:

This project is a website specifically for UMass students to post and find items and services. Students can use the website to buy and sell, advertise different services, and find a sense of community. The goal is to give students a place to advertise and find things on campus without relying solely on social media.

HOW TO RUN LOCALLY:

PREREQUISITES:

- Node.js 20.6 or newer (You can check this with `node -v`)
- Git

In your terminal:

1. git clone https://github.com/ccstu00/team-12.git
2. cd team-12
3. run these commands in the terminal:
   - cp .env.example .env
   - open .env and set SESSION_SECRET to a random string
   - dc-up mongo
4. npm install
5. npm run build:css
6. npm start

The server should be on http://localhost:3000 in your browser.

## HOW TO USE:

### Sign up

1. Go to http://localhost:3000/signup
2. Enter in an email and create a password
3. Click the sign up button

### Log in

1. Go to http://localhost:3000/login
2. Enter your email and password
3. Click the log in button
4. The navigation bar will display the user who is logged in

### Admin Account

1. Go to .env file, changing the admin email and password to your choosing
   (Current placeholder are: email: abc@gmail.com, password: 123)
2. Create an admin credential with this command: npm run seed
3. Try logging in through the app with the newly created account

### Posting a listing:

1. Go to http://localhost:3000/listings
2. Fill in the form:
   - Listing (required): the name of what you're selling, like "Desk lamp"
   - Amount (required): the price, 0 or more. Extra decimals past 2 get dropped
   - Description (optional): any details
3. Click "Add listing"

The page reloads and your listing shows up in the list below the form. If you leave out the name or put in a bad price, the server sends back an error message instead of saving it.

Each listing has an Edit button (change the name, price or description, then click Save) and a Delete button (asks you to confirm first, then removes the listing without reloading the page, using HTMX).

### Searching listings:

1. Go to http://localhost:3000/search
2. Type a word into the search bar, like "lamp"
3. Click "Search"

You'll see what you searched and how many results came back, then every listing whose name or description contains that word. It isn't case sensitive and matches partial words, so "lam" finds "Desk lamp". If nothing matches, it says "Sorry, no listings found." Opening /search before searching anything just shows all listings.

## SPRINT 3 CHANGES:

### MongoDB

Listings are stored in MongoDB through Mongoose. The schema is in `repositories/postListingRepository.js` (`listing` and `amount` required, `description` optional), and the repository uses per-record operations: `getAll`, `findById`, `create`, `updateById` and `removeById`. Search reuses the same `Entry` model in `repositories/searchRepository.js`. No other layer had to change, and there was no array-index id to fix, since the views already used the MongoDB `_id` from Sprint 2.

To run it, open the project in the dev container and start Mongo before starting the server:

```
dc-up mongo
npm install
npm run build:css
npm start
```

The server connects to `mongodb://dev:devpassword@mongo:27017/devdb` by default, or to `MONGODB_URI` if it's set.

Routes that hit MongoDB:

- `GET /listings`: loads every listing
- `POST /listings/classic`: saves a new listing from the form
- `PUT /listings/:id` and `DELETE /listings/:id`: edit or delete one listing by its MongoDB id
- `GET /search?q=`: loads listings to search through

To check it's really in the database: add a listing, stop the server with Ctrl+C, run `npm start` again, and the listing is still there.

### Tests

for postListing: Added `__tests__/postListingService.test.js`, in `services/postListingService.js`. The repository is mocked with `jest.unstable_mockModule`, so the tests doesn't need a running server or MongoDB connection and leave no data behind.

Run `__tests__/postListingService.test.js` to for postListing tests

To run only this file, run
`npm install`
`npm test -- postListingService`

To run every test file in `__tests__`, including the search tests, use `npm test`.

for search implementation: Added Jest tests for the service layer. The repository is mocked with `jest.unstable_mockModule`, so the tests don't need the database running.

To run them (`npm install` is only needed the first time, to install Jest):

```
npm install
npm test
```

This runs every test file in the `__tests__` folder:

- `__tests__/searchService.test.js`: checks that search rejects input that isn't text (400), returns every listing for a blank search, matches listing names regardless of case, and matches descriptions

- `__tests__/postListingService.test.js`: checks that posting rejects a missing listing name or a bad amount (400), that editing or deleting a listing that doesn't exist returns a 404, and that valid listings save correctly

### Tailwind Visual Design

The input file is src/input.css. In order to build the css, you must run the command: `npm run build:css`, or `npm run watch:css` for ongoing changes. All the different design choices were made using utility class within the views ejs files. The website can now be viewed in different screen sizes including desktop and mobile devices. For devices like phones the title of the pages stack above the nav links. The site switches to one row at the sm breakpoint 640 px. This can be found in views/partials/header.ejs. This is possible because of the viewport tag in both search.ejs and postListing.ejs.

Some of the stylistic changes include:

- Overall Layout
  - All displayed listings and content are centered. This is the case for both the listings and search features.
- Button Style Changes
  - Search, add listing, and save are blue with a hover color.
  - Edit and cancel are outlined in gray
  - Delete is outlined in red
- Header Style Changes
  - Bolded font
  - Changed Spacing
- Listings
  - colored white
  - black borders
  - Spacing between them

### HTMX

The Delete button on `/listings` uses HTMX instead of a hand-written fetch and a full page reload. The button in `views/postListing.ejs` has `hx-delete`, `hx-target` and `hx-swap`, so after you confirm, it sends `DELETE /listings/:id` and only that listing gets removed from the page.

To check it: add a listing on `/listings`, click Delete and confirm. The listing disappears without the page reloading, and the Network tab shows one `DELETE` request.

## SPRINT 4 Changes:

### Accessibility Audit

For the audit the team checked the home, search, and listing pages using only the keyboard and a contrast checker. Every control could be reached with Tab, but there was no clear focus outline, focus was lost after editing, saving, or deleting a listing, and the search page had no link. Two hover colors also fell just under the 4.5:1 contrast requirement.

#### Issues found and fixed

**1. No clear focus outline**

- **Found:** Buttons and links had no clear focus indicator.
- **Fix:** A blue 2px visible outline was added to every button and nav link.
- **Check:** Tab through each page. Each button and link shows a visible outline in turn.

**2. Search page and home page navigation**

- **Found:** Could not navigate to `/search` from any of the pages, and home was a plain text page.
- **Fix:** A Search link is now in the header, and the home page `/` is now a real page with the header.
- **Check:** Open the home page `/`, press Tab to reach Search, and press Enter to open it.

**3. Focus lost after Delete**

- **Found:** After deleting a listing, focus was lost to the top of the page.
- **Fix:** On the HTMX swap, focus moves to the next listing's Delete button, or the previous one, or the Listing field if no listings remain.
- **Check:** Tab to Delete, press Enter, and confirm the deletion. The visible outline will be on a neighboring Delete button.

**4. Focus lost after Edit or Cancel**

- **Found:** After editing or canceling, the focus got lost.
- **Fix:** The Edit button now moves the focus to the first field of the edit form. The Cancel button now returns the focus to that listing's Edit button.
- **Check (Edit):** Press Enter on the Edit button. The focus will be on the Listing field.
- **Check (Cancel):** Press Enter on the Cancel button. The visible outline will be on that listing's Edit button.

**5. Focus lost after Save**

- **Found:** After saving a listing, the focus went to the top of the page.
- **Fix:** The saved listing's id is remembered across the reload and the focus is returned to its Edit button.
- **Check:** Edit a listing, then press Enter on Save. The visible outline appears around the edited listing's Edit button.

**6. Inputs had no labels**

- **Found:** None of the inputs had a label.
- **Fix:** Every input and textarea is now wrapped in a `<label>` with an `sr-only` span.
- **Check:** Select any input in DevTools and open the Accessibility tab. "Name" shows the label text.

**7. Hover contrast**

- **Found:** The Delete hover and nav link hover measured about 4.4:1, under the 4.5:1 requirement.
- **Fix:** Their colors were changed from `red-600` to `red-700`.
- **Check:** Hover over Delete and each nav link and measure the text against its background with a contrast checker. The nav link hover now measures 5.91:1 and the Delete hover measures 5.86:1.

**8. Login and Signup Tailwind Implementation**

- **Found:** The login and signup pages didn’t load Tailwind, the new nav links had no focus ring, and the header hover had reverted to red-600.
- **Fix:** Linked output.css, matched the inputs and buttons to the rest of the site, added focus rings, and restored red-700.
- **Check:** Tab through /login and /signup, logged out and logged in.

#### Checked, no change needed

- Body text
- Blue buttons and their hover
- Edit and Cancel hovers
- Search and Add listing are full page loads, so the focus starts at the top of the new page.

### Health check

`GET /health` returns a small JSON status so you can check the app is running. It's mounted in `server.js` before the other routes, so it works without logging in.

- **Check:** With the server running, run `curl -i http://localhost:3000/health`. It returns a `200` with `Content-Type: application/json` and a body like `{"status":"ok","uptime":3.69}`.

### Authentication

We chose session-based authentication using express session and connect mongo because it allows for server side revocation

### Authorization

Updated so that anyone can view site listings. Logged in users can post, modify, or edit their own postings, with admins/moderators being able to modify anything that the users can make.

To create an admin/ moderator: Signup always creates a `member`. A `role` field sent with the signup form is ignored. To make an admin, sign up then go to:

```
mongosh "mongodb://dev:devpassword@mongo:27017/devdb?authSource=admin" --eval 'db.users.updateOne({ email: "ann@umass.edu" }, { $set: { role: "admin" } })'
```

The new role will be applied after the user's next request. For tests, the tests for creating usernames (and one admin) are as follows:

```
curl -X POST http://localhost:3000/signup -H "Content-Type: application/json" -d '{"email":"simon@umass.edu","password":"simontougs"}'
curl -X POST http://localhost:3000/signup -H "Content-Type: application/json" -d '{"email":"jacob@umass.edu","password":"jacoba11en67"}'
curl -X POST http://localhost:3000/signup -H "Content-Type: application/json" -d '{"email":"ann@umass.edu","password":"annmarienguy3n"}'
```

Given these criteria, tests for the users and admins should return the following:

1. **NO account: `401`:**
   `curl -i -X POST http://localhost:3000/listings -H "Content-Type: application/json" -d '{"listing":"lamp","amount":5}'`
2. **Jacob creates a listing: `201`.** Copy the `id` from the response:
   `curl -c jacob.txt -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"email":"jacob@umass.edu","password":"jacoba11en67"}'`
   `curl -b jacob.txt -X POST http://localhost:3000/listings -H "Content-Type: application/json" -d '{"listing":"lamp","amount":5}'`
3. **Simon tries to edit and delete it: `403` both instances:**
   `curl -c simon.txt -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"email":"simon@umass.edu","password":"simontougs"}'`
   `curl -i -b simon.txt -X PUT http://localhost:3000/listings/<id> -H "Content-Type: application/json" -d '{"listing":"mine now","amount":1}'`
   `curl -i -b simon.txt -X DELETE http://localhost:3000/listings/<id>`
   Open `/listings` to confirm the lamp is still there, unchanged.
4. **Ann deletes it: `200`:**
   `curl -c ann.txt -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"email":"ann@umass.edu","password":"annmarienguy3n"}'`
   `curl -i -b ann.txt -X DELETE http://localhost:3000/listings/<id>`

In the browser: log in as Jacob in one window and as Simon in a private window, and have each add a listing. Each user sees Edit and Delete only on their own listing. Logged in as Ann (the admin), you see them on every listing.

To test: run `npm test`, which runs `__tests__/postListingService.test.js` (`describe("authorization")`) with the repositories mocked and no database needed. A nonowner gets the `403` on update and delete, the owner and an admin succeed, and the owner always comes from the logged-in user.

DESIGN DECISIONS:

- Ceana Tran(Sprint 2): I can account for the postListing features’ layering. Transparently, I followed the Unit 11’s split for this feature’s layout, but there was an aspect of the code I modified to better fit the goals of this website which is in postListingRepository.js, with the entrySchema. In our team’s view, a marketplace listing typically requires two fields: the name of the listing and its price. The description is useful but unnecessary for the item to be posted on the marketplace. This version is better than forcing sellers to write an item description, because if there’s too many requirements in the way of posting the item, people wouldn’t be incentivized to post on our website as opposed to other marketplace sites. We could have also made the entry only require a title, but that means that the buyer has to message the seller about the price, which seems inefficient if a marketplace can’t display the price of the item on the posting itself. The schema rules live inside the postListingRepository because it must interact with the MongoDB database since it interacts with the entire marketplace’s database of listings, and the postListingRepository is the only file that imports MongoDB. A credible alternative to MongoDB is simply using JSON files. With JSON files, we can read and write data directly without having to connect to MongoDB or establishing an internet connection at all . This falls short to our current choice of using MongoDB, because the users must interact with one another on an established connection, and marketplace listings will be revised or posted on many machines, so at scale, reading and writing to JSON files would cause lost data under a website refresh, so if two people were to buy an item at the same time, it would cause unnecessary user complaints on lost money and ownership of the sold item.

Ceana Tran(Sprint 3): I used mockRepository because we'd have to run a real database live, and there's also the additional step of removing the test listings after the test cases have been run in the database, which can be tedious. The mockRepository is a throwaway repository and doesn't leave anything behind to remove later, which makes it faster to test. For the truncating cents update, this is more optimal because the alternative, which was rounding the decimal place if the decimal place was 5 or greater, doesn't make sense because it should cap at 2 decimals which make the other numbers invalid. Next sprint, I'll make it so that the user can only type up to 2 decimals instead of dropping decimals, because it's strange to be able to type more than 2 decimals for cash. If a seller saw the rounding policy, it would be strange because it would be different from other marketplaces that cannot have greater than 2 decimal places, and for the user, they would be confused if they show the price for more than what they typed in, say 3.456 to 3.46 instead.

Ceana Tran (Sprint 4): I put the check for who can edit or delete a listing inside postListingService.js instead of making a separate middleware on the route. The alternative was a requireOwner middleware that looks up the listing before the controller runs, which would also stop Simon from deleting Jacob's listing. I went with the service because updateEntry and deleteEntry already look up the listing to send a 404 if it doesn't exist, so checking the owner right after that doesn't need another trip to the database, and the 404 and the 403 come back the same way. It also made it easy to test, since we already mock the repository from Sprint 3, so the test just has to check that a non-owner gets a 403 and the owner and the admin don't, without running a real database. requireLogin still goes on the route, because checking if someone is logged in doesn't need the listing at all. If we had used the middleware, every edit and delete would look up the listing twice, and if someone added a new route later and forgot the middleware, any logged-in user could change anyone's listing, which is a bigger problem for a marketplace where people's prices and items are on the line. Next sprint, I'd like to show the user a clearer message on the page when they get a 403 instead of just an alert, because it's confusing to click something and have nothing happen.

- Jacob Allen (Sprint 2): Blank search shows everything. If someone searches with nothing typed in, the service returns every listing instead of an error. The other option was treating a blank search like bad input and sending back a 400 saying a search term is required. I went with showing everything because going to the search page with nothing typed should just be a 'browsing' mode, not an error. The 400 version would make users type something just to see what’s for sale, and the frontend would need extra handling for that error, so ultimately having a blank search show everything was the way to go for our application.

- Jacob Allen (Sprint 3): Search tests use a mocked repository instead of a real database. The other option was testing against a real MongoDB with test listings inserted. I went with the mock because the tests only need to check the search rules, and they run instantly with no database. The real database version would make everyone run Mongo just to run npm test and would leave test listings behind in the database.

- Jacob Allen (Sprint 4): I gave the health check its own route and controller instead of just writing app.get("/health") in server.js. The inline version would be fewer files, but every other feature in our app has its own route and controller, and server.js only mounts routers. Putting it inline would make server.js the only file with route logic in it, so anyone looking for how a route works would have to check two places instead of just controllers/.

- Simon Tougas(Sprint 2): We chose to put validation of entry field rules for posting listings into only the service layer. The alternative to this would be to split the validation between the service and controller layers for the post feature. Entry validation in the controller layer could benefit the service layer by rejecting bad input before it reaches the service layer. We kept the rules in the service layer because it will help us moving forward when it comes to testing the feature. A service function only needs to pass an object for the programmer to test the results, whereas the controller needs to build test req and res objects in order to test validation. Keeping validation of entry fields avoids the need for building convoluted tests. Also, create and createClassic both call createEntry, if the rules were in the controller, each rule would have to be written twice. If a programmer forgot to write them twice, create and createClassic would quietly enforce different sets of rules.

- Simon Tougas (Sprint 3): A design decision the team made for the Tailwind restyle was gitignoring output.css. The alternative to this would be to commit public/output.css to main which would allow a fresh clone to run. The version the team chose is better than the alternative because during the process of completing this sprint multiple people will be working with style classes. If a person forgets to update output.css problems such as an unstyled page will arise when an out of date output.css is merged into main. Problems would also come up when it came time for merging branches, any two branches that change styling would risk a merge conflict in output.css, a file that is not designed to be read. The conflict would not be fixed by deleting a couple lines, a group member would have to delete it and run the build command again. Overall, the direction the team decided is better to avoid potential problems with the main drawback being running an extra command.

- Simon Tougas (Sprint 4): Labels are used to help screen readers announce each field. I chose to use only sr-only labels which kept the labels hidden from view. I could have used visible labels above every field such as displaying the labels with bolded font. I believe my choice fits the app better because the placeholders for search and add-listing fields already show the same words. In the edit form, which has no placeholders, the fields are prefilled with the listing’s current name, price and description, so a user can still tell what each field is for. If I had used the visible labels there would have been duplicate text on screen and the layout of the forms would have changed. For example, the edit form would be taller for each listing card.

- Ann Marie Nguyen: Our team used includes() to match search results. While testing the search bar, I created listings for “hat” and “chair.” Then I searched for “ha” in particular, which returned both listings since both words contain those letters in that order. It made me reconsider whether the search should match the text anywhere or only at the beginning, which is the difference between using includes() and startsWith(). While both includes() and startsWith() have their own tradeoffs, includes() is more flexible, whereas startsWith() is stricter. For example, an alternative like startsWith() would return “hat” for the search “ha,” but a search for “hat” would miss a listing like “green hat” because the listing starts with “green.” The tradeoff with using includes() would be returning unrelated listings like “chair” and as the number of posts increases, this can become an issue in terms of scaling. Even though includes() means some listings might not match what a user is looking for, it’s better to see everything and skip those listings manually than to use startsWith(), which would completely hide relevant listings just because they don’t match the start exactly.

Ann Marie Nguyen (Sprint 3): Decided to add the delete operation using HTMX because it removes listings without refreshing the whole page and reduces the amount of manual javascript. For an app like our marketplace where users can create multiple listings, it's not necessary to reload the entire page when only one post needs to be removed, making this version better than the original version, which reloads the entire page every time a listing is deleted. Using HTMX allows for specific parts of the page to be updated without affecting anything else. HTMX also replaces several lines of code with short and simple attributes, such as hx-confirm for the confirmation dialogue, hx-delete for the delete request, and hx-target and hx-swap for removing the listing. The cost of the alternative (writing client side javascript) is that it required over 20 lines of code in public/app.js to listen for clicks, find the button clicked and ID for the listing, confirm the deletion, use fetch() to send the request, handle errors, and reload the page.

Ann Marie Nguyen (Sprint 4): Decided on session-based authentication and the alternative would've been token-based authentication. The benefit of using sessions is immediate revocation whereas a JWT token is valid until it expires. This is helpful as it helps prevent unauthorized access since the server is the source of truth and deleting a session would log out users immediately. This is valuable for the application as the target group is the UMass community, meaning students would be interacting through a browser frequently and sometimes on shared devices. Because tokens are valid until they expire, revoking them earlier would mean having to reintroduce the shared server side state.

## System Diagram

```
            Browser (home.ejs, login.ejs, signup.ejs, postListing.ejs, search.ejs)
                 |                      |                   |
          /listings                 /search?q=            /health
                 |                      |                   |
                 v                      v                   v
            server.js (renders home.ejs for /, mounts the routers, error handler)
            + express-session with connect-mongo (signed cookie, SESSION_SECRET)
            + attachUser middleware (reads req.session.userId, sets req.user)
                 |                      |                   |
Routes      postListing.js         search.js          health.js
            (requireLogin on            |                   |
             POST/PUT/DELETE)           |                   |
                 |                      |                   |
Controller  postListingController   searchController    healthController
                 |                      |             (sends {"status":"ok"},
                 |                      |              no service or database)
                 |                      |
Service     postListingService      searchService      <-- Jest tests (__tests__/)
             (validates listing,    (validates            postListingService.test.js
              isOwnerOrAdmin        search, filters)      (incl. owner/admin 403 tests)
              check -> 403)             |                 searchService.test.js
                 |                      |                 repos mocked with jest,
                 |                      |                 no database
Repository  postListingRepository <- searchRepository
            (Entry has ownerId)    (uses the same Entry model)
                 |
                 v
              MongoDB (listings, users, sessions)


        Browser -> server.js -> Auth (/signup, /login, /logout, /me)
                      |
Routes            auth.js
                      |
Controller        authController    (starts the session on signup and login,
                      |              destroys it on logout, /me reads
                      |              usersRepository directly)
                      |
Service           authService       (bcrypt.hash on signup, bcrypt.compare on
                      |              login, role always defaults to member)
                      |
Repository        usersRepository   <-- also used by attachUser, by
                      |                 postListingService to look up admin role,
                      |                 and by postListingService + searchService
                      |                 to get poster emails (findEmailsByIds)
                      |
Model             models/userModel.js (User: email, passwordHash,
                      |                role member or admin, default member)
                      v
            MongoDB (same database as above)


  The response goes back up the same path and the
  controller renders the page (or sends a 400 if
  validation fails, a 401 from requireLogin if not
  logged in, or a 403 from the service if you don't
  own the listing and aren't an admin).


    Helpers: asyncHandler.js (wraps routes), result.js + dtos/entryDto.js
  + dtos/userDto.js (used by services), views/partials/header.ejs,
  public/app.js (browser)
```
