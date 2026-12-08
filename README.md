# Lost and Found Matcher

Backend project for reporting lost items, posting found items, suggesting likely matches, and returning items after a verified claim on a single campus.

> **Project status:** This README describes the requirements in the project's Software Requirements Specification (SRS). The SRS does not document the current implementation status or selected technology stack.

## Contents

- [Overview](#overview)
- [Problem and objectives](#problem-and-objectives)
- [Users and roles](#users-and-roles)
- [Core workflows and features](#core-workflows-and-features)
- [Business rules](#business-rules)
- [Data entities](#data-entities)
- [Security and privacy](#security-and-privacy)
- [Scope and limitations](#scope-and-limitations)
- [Technology stack](#technology-stack)
- [Setup and configuration](#setup-and-configuration)
- [API documentation](#api-documentation)
- [Testing and acceptance criteria](#testing-and-acceptance-criteria)
- [Team work areas](#team-work-areas)
- [Source of truth](#source-of-truth)

## Overview

Lost and Found Matcher provides one searchable register for campus lost reports and found items. Users can manage their own reports and found-item posts, browse available found items, and request ranked match suggestions. A finder decides whether a claim is valid using an answer to a verification question. The system records the decision and, after approval, gives the claimant the approved handover details.

The project is specified as a backend system. Its behavior is to be demonstrated through test requests; a visual interface is outside the SRS.

## Problem and objectives

Lost and found notices are often scattered across busy group chats or handled in separate offices. Notices become difficult to search, lost reports are not connected to found items, ownership is hard to verify, and inactive records can remain visible long after they are useful.

The system aims to:

1. Keep campus lost and found records in one searchable place.
2. Suggest likely matches between lost reports and found items.
3. Require the finder to review a claimant's answer before approving a return.
4. Retire old entries so active lists stay current.
5. Limit repeated or careless use.

## Users and roles

| Role | Permissions |
| --- | --- |
| Visitor | Register and sign in. No other system access. |
| User | Create and manage their own lost reports and found items; browse and search available found items; view suggestions for their own open lost reports; submit claims; decide claims on found items they posted. |
| Administrator | Manage categories, locations, and accounts; remove rule-breaking posts with a recorded reason; review claims and set outcomes; view expired records. |

Finder and claimant describe a user's relationship to a particular found item, not separate account roles. A user may be a finder for one item and a claimant for another.

## Core workflows and features

### Accounts and access

- Self-service registration with full name, unique email, password, and contact phone number.
- Passwords must be at least 8 characters and include a letter and a number.
- Sign-in creates a session that expires after an administrator-configured period of inactivity. Users can sign out and change their password by providing the current password.
- Five consecutive failed sign-in attempts lock the account for 15 minutes.
- An administrator can grant the Administrator role and deactivate or reactivate accounts.
- Every operation checks the caller's role and, where relevant, record ownership.

### Categories and campus locations

Administrators maintain categories and locations. Names are unique without regard to capitalization. New reports and found items must use active categories and locations. Deactivated values remain visible on existing records.

### Lost reports

A user can submit a lost item's title, description, category, last-seen location, date lost, and optional distinguishing marks. The date cannot be in the future. The owner can list and filter their reports, edit or close an open report, and mark a report recovered. A lost report is visible only to its owner and administrators.

### Found items and browsing

A user can post a found item's title, description, category, location found, date found, keeping place, and a verification question with its correct answer. The date cannot be in the future. The finder can edit or withdraw their own available item.

Signed-in users can browse available found items, filter by category, location, and date range, and search by keyword. Results are paged. The keeping place, correct answer, and finder's contact details are excluded from public lists and search results.

### Match suggestions

For each open lost report, its owner can request a ranked list of matching available found items. Suggestions include the score and, where implemented, reasons such as category, location, date closeness, and shared words. Suggestions are based on current record information, exclude the user's own found items, and omit scores below 40.

### Claims and returns

A user can submit one pending claim per item by answering its verification question and optionally adding a note. The finder sees the claimant's name, answer, and note and approves or rejects the claim. Claimants can withdraw their own pending claim. Administrators can review any claim and set its outcome.

Approving a claim changes the item to `Returned`, rejects every other pending claim on that item, and reveals the keeping place and finder's contact details to the approved claimant. These changes must succeed together or not at all. Each decision records who made it and when; a rejection may include a short note.

### Expiry and moderation

A daily process expires available found items after 30 days and open lost reports after 60 days, counted from posting or the last renewal. A pending claim prevents a found item from expiring until the claim is decided. Returned items do not expire. Owners may renew an entry once; expired entries remain in records and are available to administrators.

Administrators can remove posts that break community rules. Each removal records the administrator, reason, and date.

## Business rules

### Match scoring

Category must match, and the found date must be on or after the lost date; otherwise, the item is not a match. Eligible items receive:

| Signal | Score |
| --- | ---: |
| Same location | 30 points |
| Found within 3 days after it was lost | 30 points |
| Found 4 to 14 days after it was lost | 15 points |
| Shared words | Up to 40 points, proportional to the share of words in the lost title and description that also appear in the found title and description, ignoring common words |

An item must score at least 40 to appear. Matching must use current report and found-item details.

### Claims and usage limits

- A found item can have only one approved claim and cannot be claimed again after approval.
- A user cannot claim their own found item or have two pending claims on the same item.
- A user may submit at most 3 claims per day. After 3 rejected claims on the same item, that user cannot claim that item again.
- A pending claim older than 7 days can be decided by an administrator.
- A user may post at most 10 lost reports and found items combined per day (a Should requirement in the SRS).

### Status values

| Record | Statuses |
| --- | --- |
| Lost report | `Open`, `Recovered`, `Closed`, `Expired` |
| Found item | `Available`, `Returned`, `Expired`, `Withdrawn` |
| Claim | `Pending`, `Approved`, `Rejected`, `Withdrawn` |

## Data entities

The SRS identifies these records and their core information. It does not prescribe a database or physical schema.

| Entity | Core information |
| --- | --- |
| User | Full name, email, protected password, contact phone, role, active status, registration date |
| Category | Name, active status |
| Location | Name, active status |
| Lost report | Owner, title, description, category, last-seen location, date lost, distinguishing marks, status, filed date, last-renewed date |
| Found item | Finder, title, description, category, location found, date found, keeping place, verification question and protected answer, status, posted date, last-renewed date |
| Claim | Found item, claimant, submitted answer, optional note, status, sent date, decision maker, decision date, optional decision note |
| Removal record | Removed post, administrator, reason, date |

## Security and privacy

- Store passwords only in protected form. Never return or display a password in a response.
- Enforce role and ownership checks before every operation or change.
- Keep lost reports visible only to their owner and administrators.
- Keep a found item's correct answer, keeping place, and finder's contact details hidden from other users until a claim is approved. Public browse and search responses must never include these details.
- A deactivated account cannot sign in or post; its records are retained.
- Refused operations should return a clear message without revealing protected information.
- Validate required fields, length, and format. Errors use one consistent response form with a code, message, and relevant field when applicable.
- Save related changes together or not at all, including claim approval, item return, and rejection of competing pending claims.

## Scope and limitations

The SRS covers one campus and one shared register. It excludes:

- A visual interface; behavior is checked through test requests.
- Photographs and other file uploads.
- Email or phone notifications.
- Messaging between users.
- Tracking a physical handover beyond marking an item as returned.

The finder is trusted to judge a claimant's answer. The system does not automatically mark the answer right or wrong. The score values, time limits, and count limits are starting values that may be adjusted before delivery. All dates and daily limits follow East Africa Time (EAT).

## Technology stack

The SRS does not specify programming language, framework, database, hosting, or other implementation choices. Fill in this section when the backend stack has been selected.

| Component | Project choice |
| --- | --- |
| Language and runtime | To be documented |
| Backend framework | To be documented |
| Database and migration tool | To be documented |
| Authentication/session approach | To be documented |
| Hosting/deployment | To be documented |

## Setup and configuration

Setup commands and required configuration are not included in the SRS. Add the verified project-specific instructions here once implementation choices are available. Do not commit secrets.

```text
Prerequisites: [document required runtime and services]
Install dependencies: [add verified command]
Configure environment: [document required variables; do not include secret values]
Apply database setup: [add verified command, if applicable]
Run the service: [add verified command]
```

## API documentation

The SRS defines required behavior but does not provide endpoint paths, HTTP methods, request or response schemas, or an API specification file. Document the implemented API here or link the generated API reference when available. The SRS expects each operation to describe its purpose, required information, possible results, and an example.

## Testing and acceptance criteria

The finished system is expected to be demonstrated with test requests and sample records sufficient to cover every workflow. The SRS calls for at least 20 users, 30 lost reports, and 30 found items for matching demonstrations.

Acceptance checks should cover:

- Unique email registration, password rules, five-attempt lockout, sign-out invalidation, and administrator-only actions.
- Required fields and future-date rejection for lost reports and found items.
- Owner-only access to lost reports and exclusion of hidden details from all found-item lists and searches.
- Found-item filtering, keyword search, paging, and exclusion of inactive entries from default lists.
- Exact match rules: category and date eligibility, descending scores, minimum score of 40, refreshed suggestions after edits, and exclusion of a user's own found items.
- Claim ownership and limits, finder decisions, one-claim approval, and atomic rejection of other pending claims.
- Daily expiry, pending-claim protection, one-time renewal, and administrator access to expired entries.
- Consistent validation errors, access checks, and recorded decision/removal details.

Performance and API quality expectations include searches over up to 5,000 records returning within 2 seconds under normal use, pages of at most 50 entries with a total count, and documented operations and error responses.

> **Current test status:** Not provided in the source materials. Update this section with the actual test commands and results after implementation.

## Team work areas

The SRS assigns four areas. These are planned responsibilities, not a statement that the work is complete.

| Area | Responsibilities |
| --- | --- |
| Member 1: Access, accounts, and limits | Registration, sessions, roles, account status, claim/post limits, moderation, and account checks |
| Member 2: Categories, locations, reports, and found items | Category/location management, lost-report and found-item workflows, ownership, and hidden-detail rules |
| Member 3: Matching and search | Browse/filter/search behavior, match scoring, suggestion reasons, and demonstration data |
| Member 4: Claims, expiry, and records | Claim lifecycle, atomic approval, expiry and renewal, administrator review, and operation documentation |

The whole-team delivery target in the SRS is to deliver every Must requirement, pass the acceptance checklist, review operation documentation, and demonstrate a flow from a lost report through an approved claim as well as expiry behavior.

## Source of truth

This README is based on the **Lost and Found Matcher Software Requirements Specification, version 1.0, dated November 22, 2026**. The supplied **Student Project Showcase Product Backlog** describes a different system, with student projects, review and publishing, likes, comments, trending, and featured projects. It is not a source for this README; keep its features and work plan separate from this project's requirements.

## Requirements reference

Refer to the Lost and Found Matcher SRS for full requirement IDs, priority designations (`Must` and `Should`), business rules, and the detailed acceptance checklist.
