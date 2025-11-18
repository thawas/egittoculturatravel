
# Project Brief: Egitto Cultura Travel Website Rebuild

## 1. Project Overview

This document outlines the architecture, data structures, and requirements for rebuilding the "Egitto Cultura Travel" website. The goal is to create a modern, performant, and multilingual travel agency website using a Next.js frontend and a Firebase backend.

The application is designed to be managed within Firebase Studio, leveraging its integrated development environment and tools.

## 2. Technology Stack

*   **Framework**: [Next.js](https://nextjs.org/) (v15+ with App Router)
*   **Language**: [TypeScript](https://www.typescriptlang.org/)
*   **Backend & Database**: [Firebase](https://firebase.google.com/) (Firestore, Firebase Authentication)
*   **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **Internationalization**: `@formatjs/intl-localematcher` & `negotiator`

## 3. Project Structure

The project follows a standard Next.js App Router structure.

```
.
├── src
│   ├── app
│   │   ├── (main)                # Route group for public-facing pages
│   │   │   ├── [lang]            # Dynamic route for language
│   │   │   │   ├── tours
│   │   │   │   │   └── [slug]
│   │   │   │   │       └── page.tsx  # Tour detail page
│   │   │   │   ├── layout.tsx    # Layout for main pages (Header, Footer)
│   │   │   │   └── page.tsx      # Homepage
│   │   │   └── layout.tsx        # Root layout for the (main) group
│   │   ├── (admin)               # Route group for admin pages
│   │   │   └── admin
│   │   │       ├── tours         # Future: Tour management pages
│   │   │       └── page.tsx      # Admin dashboard homepage
│   │   ├── globals.css           # Global styles and Tailwind directives
│   │   └── layout.tsx            # Root layout for the entire application
│   ├── components
│   │   ├── ui                    # ShadCN UI components
│   │   ├── Footer.tsx
│   │   └── Header.tsx
│   ├── dictionaries              # JSON files for UI translations (en, it, es, fr)
│   ├── firebase
│   │   ├── client-provider.tsx   # Client-side Firebase provider
│   │   ├── config.ts             # Firebase project configuration
│   │   ├── index.ts              # Firebase initialization and SDK exports
│   │   └── provider.tsx          # Core Firebase context provider
│   ├── lib
│   │   ├── data.ts               # Functions for fetching data from Firestore
│   │   ├── definitions.ts        # TypeScript interfaces for data models
│   │   ├── errors.ts             # Custom error classes for the application
│   │   ├── get-dictionary.ts     # Function to load translation files
│   │   └── utils.ts              # Utility functions (e.g., `cn` for classnames)
│   ├── i18n-config.ts            # Configuration for supported locales
│   └── middleware.ts             # Middleware for handling language detection and redirection
├── docs
│   └── backend.json              # Data blueprint for Firestore entities and structure
├── firebase.json                 # Firebase CLI configuration for hosting
├── firestore.rules               # Firestore security rules
└── next.config.ts                # Next.js configuration
```

## 4. Data Models & Firestore

All data structures are defined in `docs/backend.json` and mapped to Firestore collections. This file is the single source of truth for the application's data schema.

### Entities (`docs/backend.json`)

*   **`Tour`**: Represents a travel package.
    *   `title`, `slug`, `description`: Objects with keys for each language (`en`, `it`, `es`, `fr`).
    *   `price`: `number`
    *   `duration`: `string`
    *   `featuredImage`: `string` (URL)
    *   `gallery`: `array` of `string` (URLs)
    *   `itinerary`: `array` of objects with `day`, `title`, and `description`.
*   **`Post`**: Represents a blog post.
    *   `title`, `slug`, `content`: Objects with keys for each language.
    *   `featuredImage`: `string` (URL)
*   **`Category`**: For organizing tours and posts.
    *   `name`, `slug`: Objects with keys for each language.
*   **`Settings`**: For global site settings.
    *   `siteName`, `logoUrl`, `contactEmail`, `phoneNumber`.
*   **`Localization`**: For UI string translations.
    *   `key`: `string` (e.g., "navigation.home")
    *   `translations`: Object with keys for each language.

### Firestore Collections

*   `/tours/{tourId}`: Stores `Tour` documents.
*   `/posts/{postId}`: Stores `Post` documents.
*   `/categories/{categoryId}`: Stores `Category` documents.
*   `/settings/{settingsId}`: Stores a single `Settings` document.
*   `/localization/{localizationId}`: Stores `Localization` documents for UI text.
*   `/users/{userId}`: Stores `UserProfile` information for authenticated users.

### Security Rules (`firestore.rules`)

*   **Public Read**: `tours`, `posts`, `categories`, `settings`, `localization` collections are publicly readable (`allow get, list`).
*   **Authenticated Write**: Write access to the public collections is restricted to authenticated users (`request.auth != null`).
*
*   **Private User Data**: The `/users/{userId}` collection is private, only allowing a user to read or write to their own document.

## 5. Internationalization (i18n)

*   **URL-based Language**: The language is determined by the URL prefix (e.g., `/en`, `/it`).
*   **Middleware**: `src/middleware.ts` detects the user's preferred language from browser settings and redirects them to the appropriate locale if one is not specified in the URL.
*   **UI Translations**: Static UI text (like navigation links) is managed through JSON files in `src/dictionaries`. The `getDictionary` function loads the correct dictionary based on the `lang` parameter.
*   **Content Translations**: Dynamic content (like tour titles and descriptions) is stored in multi-language fields within Firestore documents.

## 6. Routing

*   **Public Routes**: Handled by the `(main)` route group. The primary routes are:
    *   `/[lang]`: Homepage, displays a list of all tours.
    *   `/[lang]/tours/[slug]`: Tour detail page.
*   **Admin Routes**: Handled by the `(admin)` route group.
    *   `/admin`: The main dashboard for site administrators.

## 7. Key Components

*   **`Header` (`src/components/Header.tsx`)**: A client component that displays the logo, navigation links, and a language switcher dropdown. It dynamically constructs URLs based on the current language.
*   **`Footer` (`src/components/Footer.tsx`)**: A simple server component with copyright information.
*   **`Tour Card`**: Implemented directly in `src/app/(main)/[lang]/page.tsx`, this card displays a tour's featured image, title, duration, and price.

## 8. Styling

*   **Tailwind CSS**: Used for all styling.
*   **Theme**: The core theme (colors, radius, etc.) is defined in `tailwind.config.ts` and `src/app/globals.css` using CSS variables, allowing for easy customization and dark mode support.
*   **Components**: UI is built using pre-styled components from `shadcn/ui`.
