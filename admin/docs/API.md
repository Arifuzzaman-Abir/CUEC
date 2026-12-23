# City University Events & Clubs (CUEC) - API Documentation

The CUEC Backend provides RESTful APIs for club management, wing leadership, event registration, circular ticker notices, application processing, and user authorization.

Base URL: `/api`

---

## 1. System & Statistics
- **GET `/api/health`**: Returns system health status and version.
- **GET `/api/stats`**: Returns overall count of clubs, wings, active events, notices, registered users, and pending applications.

---

## 2. Clubs & Wings
- **GET `/api/clubs`**: Retrieve list of all clubs (Computer Club, Events & Clubs) with nested wings and conveners.
- **GET `/api/clubs/:id`**: Retrieve specific club details by ID.
- **PUT `/api/clubs/:id`**: Update club information (Administrator only).
- **POST `/api/clubs/:id/wings`**: Add a new wing under a club (Administrator only).
- **PUT `/api/clubs/:id/wings/:wingId`**: Update wing details (conveners, schedules, descriptions).
- **DELETE `/api/clubs/:id/wings/:wingId`**: Remove a wing (Administrator only).

---

## 3. Events & Registrations
- **GET `/api/events`**: Retrieve events with query filters:
  - `clubId`: filter by club (`computer_club`, `events_and_clubs`, or `all`)
  - `wingSlug`: filter by wing (`programming`, `cyber_security`, `research`, `sports`, `cultural`, `tour`, or `all`)
  - `status`: filter by status (`upcoming`, `ongoing`, `completed`)
  - `search`: full-text search across titles, descriptions, and venues
- **GET `/api/events/:id`**: Retrieve single event details.
- **POST `/api/events`**: Create a new event (Administrator / Controller).
- **PUT `/api/events/:id`**: Update event details (Administrator / Controller).
- **DELETE `/api/events/:id`**: Remove an event (Administrator / Controller).
- **POST `/api/events/:id/register`**: Register a student for an event and generate verified digital ticket code.
- **POST `/api/events/:id/approve-application`**: Directly approve / admit student application into event.
- **PATCH `/api/events/:id/registrations/:regId/reject`**: Reject event registration.
- **DELETE `/api/events/:id/registrations/:regId`**: Delete registration record.

---

## 4. Circulars & Announcements
- **GET `/api/announcements`**: Fetch circular announcements sorted by pinned status and published date.
- **POST `/api/announcements`**: Publish a new circular notice (Administrator / Controller).
- **PUT `/api/announcements/:id`**: Edit announcement.
- **DELETE `/api/announcements/:id`**: Remove announcement.

---

## 5. Gallery
- **GET `/api/gallery`**: Fetch university campus event photos.
- **POST `/api/gallery`**: Upload or add single/batch photo URLs to wing album.
- **POST `/api/gallery/:id/like`**: Upvote/like a photo.
- **DELETE `/api/gallery/:id`**: Remove a photo (Admin / Controller).

---

## 6. Joining Applications
- **GET `/api/applications`**: Retrieve club membership and controller applications.
- **POST `/api/applications`**: Submit a new membership application.
- **POST `/api/applications/direct-admit`**: Directly admit and approve student into club and wing.
- **PATCH `/api/applications/:id/approve`**: Approve pending application.
- **PATCH `/api/applications/:id/reject`**: Reject pending application.
- **DELETE `/api/applications/:id`**: Delete application record.

---

## 7. Authentication & User Management
- **GET `/api/users`**: List all members, controllers, and administrators.
- **POST `/api/users`**: Admin create new student / controller.
- **PUT `/api/users/:id`**: Admin update student / controller role or details.
- **DELETE `/api/users/:id`**: Admin remove user account.
- **POST `/api/auth/login`**: Quick switch / login with email or student ID.
- **POST `/api/auth/register`**: Register new user account.
