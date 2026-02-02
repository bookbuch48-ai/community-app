# Database Schema Documentation

## Overview

This document describes the database schema for the Community Web App. The application uses PostgreSQL as the database management system.

## Tables

### users
Stores user account information and profile data.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique user identifier |
| username | VARCHAR(50) UNIQUE | Unique username |
| email | VARCHAR(255) UNIQUE | User email address |
| password_hash | VARCHAR(255) | Hashed password |
| full_name | VARCHAR(100) | Full name |
| bio | TEXT | User biography |
| profession | VARCHAR(100) | User profession |
| skills | TEXT[] | Array of user skills |
| latitude | DECIMAL(10, 8) | Location latitude |
| longitude | DECIMAL(11, 8) | Location longitude |
| location_name | VARCHAR(255) | Human-readable location |
| avatar_url | VARCHAR(500) | Profile picture URL |
| is_active | BOOLEAN | Account active status |
| created_at | TIMESTAMP | Account creation time |
| updated_at | TIMESTAMP | Last update time |

**Indexes:**
- `idx_users_location` on (latitude, longitude)
- `idx_users_profession` on (profession)
- `idx_users_email` on (email)

### groups
Community groups that users can join.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique group identifier |
| name | VARCHAR(100) | Group name |
| description | TEXT | Group description |
| created_by | INTEGER | Creator user ID (FK to users) |
| image_url | VARCHAR(500) | Group image URL |
| is_private | BOOLEAN | Private group flag |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### group_members
Tracks group membership.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique membership ID |
| group_id | INTEGER | Group ID (FK to groups) |
| user_id | INTEGER | User ID (FK to users) |
| role | VARCHAR(20) | Member role (admin/moderator/member) |
| joined_at | TIMESTAMP | Join time |

**Unique constraint:** (group_id, user_id)

### events
Community events.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique event identifier |
| title | VARCHAR(200) | Event title |
| description | TEXT | Event description |
| created_by | INTEGER | Creator user ID (FK to users) |
| group_id | INTEGER | Associated group (FK to groups) |
| location_name | VARCHAR(255) | Event location name |
| latitude | DECIMAL(10, 8) | Location latitude |
| longitude | DECIMAL(11, 8) | Location longitude |
| start_time | TIMESTAMP | Event start time |
| end_time | TIMESTAMP | Event end time |
| image_url | VARCHAR(500) | Event image URL |
| max_attendees | INTEGER | Maximum attendees |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### event_rsvps
Event attendance tracking.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique RSVP ID |
| event_id | INTEGER | Event ID (FK to events) |
| user_id | INTEGER | User ID (FK to users) |
| status | VARCHAR(20) | RSVP status (going/interested/not_going) |
| created_at | TIMESTAMP | RSVP time |

**Unique constraint:** (event_id, user_id)

### marketplace_items
Products and services marketplace.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique item identifier |
| seller_id | INTEGER | Seller user ID (FK to users) |
| title | VARCHAR(200) | Item title |
| description | TEXT | Item description |
| type | VARCHAR(20) | Item type (product/service) |
| category | VARCHAR(50) | Item category |
| price | DECIMAL(10, 2) | Item price |
| currency | VARCHAR(3) | Currency code (default: USD) |
| images | TEXT[] | Array of image URLs |
| location_name | VARCHAR(255) | Item location |
| latitude | DECIMAL(10, 8) | Location latitude |
| longitude | DECIMAL(11, 8) | Location longitude |
| is_active | BOOLEAN | Active listing flag |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### polls
Community polls and voting.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique poll identifier |
| created_by | INTEGER | Creator user ID (FK to users) |
| group_id | INTEGER | Associated group (FK to groups) |
| question | TEXT | Poll question |
| description | TEXT | Poll description |
| allow_multiple | BOOLEAN | Allow multiple choice |
| ends_at | TIMESTAMP | Poll end time |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### poll_options
Options for polls.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique option identifier |
| poll_id | INTEGER | Poll ID (FK to polls) |
| option_text | VARCHAR(255) | Option text |
| created_at | TIMESTAMP | Creation time |

### poll_votes
User votes on polls.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique vote identifier |
| poll_id | INTEGER | Poll ID (FK to polls) |
| option_id | INTEGER | Option ID (FK to poll_options) |
| user_id | INTEGER | User ID (FK to users) |
| created_at | TIMESTAMP | Vote time |

**Unique constraint:** (poll_id, option_id, user_id)

### conversations
Chat conversations (direct or group).

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique conversation identifier |
| type | VARCHAR(20) | Conversation type (direct/group) |
| group_id | INTEGER | Associated group (FK to groups) |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

### conversation_participants
Participants in conversations.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique participant ID |
| conversation_id | INTEGER | Conversation ID (FK to conversations) |
| user_id | INTEGER | User ID (FK to users) |
| joined_at | TIMESTAMP | Join time |
| last_read_at | TIMESTAMP | Last message read time |

**Unique constraint:** (conversation_id, user_id)

### messages
Chat messages.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique message identifier |
| conversation_id | INTEGER | Conversation ID (FK to conversations) |
| sender_id | INTEGER | Sender user ID (FK to users) |
| content | TEXT | Message content |
| attachments | TEXT[] | Array of attachment URLs |
| created_at | TIMESTAMP | Send time |
| updated_at | TIMESTAMP | Last update time |

### connections
User connections/friendships.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique connection identifier |
| user_id | INTEGER | User ID (FK to users) |
| connected_user_id | INTEGER | Connected user ID (FK to users) |
| status | VARCHAR(20) | Connection status (pending/accepted/blocked) |
| created_at | TIMESTAMP | Creation time |
| updated_at | TIMESTAMP | Last update time |

**Unique constraint:** (user_id, connected_user_id)

### notifications
User notifications.

| Column | Type | Description |
|--------|------|-------------|
| id | SERIAL PRIMARY KEY | Unique notification identifier |
| user_id | INTEGER | User ID (FK to users) |
| type | VARCHAR(50) | Notification type |
| title | VARCHAR(200) | Notification title |
| message | TEXT | Notification message |
| data | JSONB | Additional data |
| is_read | BOOLEAN | Read status |
| created_at | TIMESTAMP | Creation time |

## Relationships

```
users (1) ----< (many) groups (created_by)
users (1) ----< (many) group_members
groups (1) ----< (many) group_members
users (1) ----< (many) events (created_by)
groups (1) ----< (many) events (group_id)
events (1) ----< (many) event_rsvps
users (1) ----< (many) event_rsvps
users (1) ----< (many) marketplace_items (seller_id)
users (1) ----< (many) polls (created_by)
groups (1) ----< (many) polls (group_id)
polls (1) ----< (many) poll_options
polls (1) ----< (many) poll_votes
poll_options (1) ----< (many) poll_votes
users (1) ----< (many) poll_votes
conversations (1) ----< (many) conversation_participants
users (1) ----< (many) conversation_participants
conversations (1) ----< (many) messages
users (1) ----< (many) messages (sender_id)
users (1) ----< (many) connections (user_id)
users (1) ----< (many) connections (connected_user_id)
users (1) ----< (many) notifications
```

## Indexes Summary

The schema includes strategic indexes for:
- Location-based queries (latitude, longitude)
- User lookups (email, profession)
- Foreign key relationships
- Frequently queried timestamps
- Status fields (is_active, is_read)

## Data Types Notes

- **SERIAL**: Auto-incrementing integer
- **VARCHAR(n)**: Variable-length string with max length
- **TEXT**: Unlimited length text
- **TEXT[]**: Array of text values
- **DECIMAL(p, s)**: Decimal number with precision and scale
- **BOOLEAN**: True/false value
- **TIMESTAMP**: Date and time
- **JSONB**: Binary JSON data

## Migration

To apply the schema:
```bash
npm run migrate
```

To seed demo data:
```bash
npm run seed
```
