# Database Schema

This directory contains the data blueprint for the application's Firebase backend.

The single source of truth for the data schema is `backend.json`. This file provides a machine-readable definition of all data entities (like Tours, Posts, etc.) and how they are structured within the Firestore database.

## `backend.json`

This file is an Intermediate Representation (IR) that defines two main things:

1.  **`entities`**: A collection of JSON Schema definitions for each data model used in the application. This is the "what" – it describes the properties, types, and requirements for each piece of data (e.g., a `Tour` must have a `title` and a `price`).

2.  **`firestore`**: A map that links the abstract entities to concrete paths in your Firestore database. This is the "where" – it specifies that documents matching the `Tour` entity schema will be stored in the `/tours/{tourId}` collection.

Refer to this file as the canonical source for understanding the application's data structure and its relationship with the database.
