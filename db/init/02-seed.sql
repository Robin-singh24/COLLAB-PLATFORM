\c collab_platform;

-- Sample user (password: 'test123')
INSERT INTO "User" (id, email, "displayName", "passwordHash", "createdAt", "updatedAt")
VALUES (
    uuid_generate_v4(),
    'test@example.com',
    'Test User',
    '$2b$10$YFhR8.jKV1yJuKzqHUJZvePQzScQMxM7FJ2IH7Wy',
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
);

-- Add some sample documents
INSERT INTO "Document" (id, title, content, "ownerId", "createdAt", "updatedAt", "versionCount")
SELECT 
    uuid_generate_v4(),
    'Welcome Document',
    'Welcome to the collaborative platform!',
    (SELECT id FROM "User" WHERE email = 'test@example.com'),
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP,
    1;