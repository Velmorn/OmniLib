**OmniLib** is a personal media library web application designed for organizing, tracking, and reviewing movies, TV series, and video games in one unified space. Developed as a team project for the university **Software Engineering** course, the platform also features custom curated collections and lightweight social features for sharing recommendations with friends.

---

## Key Features

### Personal Media Library
* **Unified Media Catalog:** Manage personal collections of movies, TV series, and video games within a single library.
* **External Metadata Search:** Search and fetch rich metadata for movies & TV series via **TMDB API** and video games via **IGDB API** (with built-in timeout handling and `503 Service Unavailable` resilience).
* **Progress & Status Tracking:** Organize titles by status (`WANT_TO_WATCH` / `WANT_TO_PLAY`, `IN_PROGRESS`, `COMPLETED`, `ABANDONED`), track watch/play progress, and mark favorites.
* **Multi-Criteria Filtering & Sorting:** Filter library items by status, release year, rating, genre, director/developer, or favorites, and sort in ascending or descending order.

### Ratings, Reviews & Custom Collections
* **Ratings & Reviews:** Rate titles on a `1–10` scale and publish text reviews with optional spoiler flags.
* **Curated Lists:** Build custom lists restricted to specific media types with configurable visibility levels, preventing duplicate entries.

### Authentication & Privacy
* **Email & Password Registration:** Account registration with 15-minute OTP email verification via Brevo and password recovery.
* **Google OAuth 2.0:** Quick sign-in and automatic account provisioning.
* **Granular Privacy Controls:** Customize profile details, upload avatars via Supabase Storage, and set visibility (`PUBLIC`, `FRIENDS_ONLY`, `PRIVATE`) independently for movies, TV series, and games.

### Social & Recommendations
* **Friend System:** Search users, manage friend requests, and block/unblock accounts.
* **Direct Recommendations:** Recommend specific titles or custom lists to friends, supported by an in-app notification inbox.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Backend** | Java, Spring Boot, Spring Security (JWT + OAuth2), Spring Data JPA / Hibernate, Apache Maven |
| **Frontend** | React, Vite, JavaScript, SCSS |
| **Database** | PostgreSQL |
| **External Integrations** | TMDB API, IGDB API (Twitch OAuth), Google OAuth 2.0, Brevo (Transactional Email), Supabase Storage |
