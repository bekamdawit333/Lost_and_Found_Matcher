# Software Requirements Specification: Lost and Found Matcher

**Reporting, matching and returning lost items on campus**

| Field | Value |
| :--- | :--- |
| **Project** | Lost and Found Matcher |
| **Document** | Software Requirements Specification |
| **Version** | 1.0 |
| **Date** | November 22, 2026 |
| **Development team** | 4 members |
| **Prepared for** | The project development team |

---

## Contents

1. [Introduction](#1-introduction)
2. [Problem Statement and Objectives](#2-problem-statement-and-objectives)
3. [Users and Roles](#3-users-and-roles)
4. [Functional Requirements](#4-functional-requirements)
5. [Business Rules](#5-business-rules)
6. [Data Requirements](#6-data-requirements)
7. [Non-Functional Requirements](#7-non-functional-requirements)
8. [Acceptance Checklist](#8-acceptance-checklist)
9. [Work Areas and Delivery Checklist](#9-work-areas-and-delivery-checklist)
10. [Assumptions](#10-assumptions)

---

## 1. Introduction

### 1.1 Purpose

This document sets out the requirements for the Lost and Found Matcher, a system that lets people on a campus report lost items, post found items, see likely matches, and have an item returned to its owner after a verified claim.

It is written for the four-member team that will build the system. It also serves as the reference against which the finished work is reviewed and tested.

### 1.2 Scope

The system covers the following areas.

- Accounts, sign-in and role-based access
- Categories and campus locations maintained by administrators
- Lost reports and found item postings
- Match suggestions between lost reports and found items
- Claims on found items, with verification and a decision by the finder
- Automatic expiry of old reports and postings
- Limits that discourage careless or repeated misuse
- Browsing and searching of found items

The following are outside the scope of this document.

- Screens or any visual interface. The system is checked through test requests only.
- Photographs or other file uploads
- Email or phone notifications
- Messaging between users
- Tracking of the physical handover beyond marking the item as returned

### 1.3 Definitions

| Term | Meaning |
| :--- | :--- |
| **Lost report** | A record made by a person who has lost an item, describing the item and where and when it was lost. |
| **Found item** | A record made by a person who has found an item and is keeping it for its owner. |
| **Finder** | The person who posted a found item. |
| **Claimant** | A person who says a found item belongs to them. |
| **Verification question** | A question set by the finder that only the true owner could answer, such as a detail inside a bag. |
| **Claim** | A claimant's answer to the verification question, submitted for the finder to judge. |
| **Match score** | A number from 0 to 100 showing how closely a found item fits a lost report. |
| **Keeping place** | Where the finder is holding the item, for example an office or a library desk. |
| **Expiry** | The automatic retirement of a report or posting that has stayed open too long. |

---

## 2. Problem Statement and Objectives

### 2.1 The problem

When something is lost on campus, the usual response is a message in a group chat or a visit to an office. A person who finds an item does much the same. The two sides rarely meet.

This causes the following difficulties.

- Posts are buried in busy chats within hours, and nobody can search them later.
- Nothing connects a lost report to a found item. People compare descriptions by hand, if they compare them at all.
- Anyone can say an item is theirs. Finders have no reliable way to check before handing it over.
- Items that nobody claims stay on a shelf or in a list long after anyone is looking for them.
- A few people post carelessly or make repeated false claims, and nothing limits them.

### 2.2 Objectives

The system is intended to meet the following objectives.

- Give every lost and found report one place where it can be searched.
- Suggest likely matches so that owners and items find each other sooner.
- Release an item only after the finder has checked the claimant's answer.
- Keep the register current by retiring entries that are no longer active.
- Limit repeated or careless use.

---

## 3. Users and Roles

| Role | Description | Main permissions |
| :--- | :--- | :--- |
| **Visitor** | A person who has not signed in. | Can register and sign in. Nothing else. |
| **User** | Any registered, active person on the campus. | Files lost reports. Posts found items. Views match suggestions for their own reports. Submits claims. Decides claims on their own found items. |
| **Administrator** | A person who looks after the register. | Manages categories, locations and accounts. Removes posts that break the rules. Reviews any claim and sets its outcome. Views expired entries. |

Finder and claimant are not roles. They are the positions a user holds in relation to a particular found item. A user can be a finder of one item and a claimant of another.

---

## 4. Functional Requirements

Priority shows whether a requirement must be delivered (Must) or should be delivered if time allows (Should).

### 4.1 Accounts and Access

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-AC-01** | A visitor can register with a full name, email address, password and contact phone number. | Must |
| **FR-AC-02** | The email address must be unique. The password must have at least 8 characters and include a letter and a number. | Must |
| **FR-AC-03** | A registered, active user can sign in with email and password and receives a session that expires after a period of inactivity set by the administrator. | Must |
| **FR-AC-04** | A user can renew an expiring session for up to 7 days without entering the password again. | Should |
| **FR-AC-05** | A user can sign out, after which the ended session can no longer be used. | Must |
| **FR-AC-06** | After 5 consecutive failed sign-in attempts on one account, further attempts on that account are refused for 15 minutes. | Must |
| **FR-AC-07** | A user can change their own password by supplying the current password. | Must |
| **FR-AC-08** | An administrator can grant the Administrator role and can deactivate or reactivate an account. | Must |
| **FR-AC-09** | Every operation checks the role of the person making it and refuses it when the role does not permit it. | Must |

### 4.2 Categories and Locations

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-CL-01** | An administrator can create, rename and deactivate item categories, such as phones, wallets, keys, bags, identity cards, books, clothing and other. | Must |
| **FR-CL-02** | An administrator can create, rename and deactivate campus locations, such as buildings, libraries, cafeterias and sports fields. | Must |
| **FR-CL-03** | Category names and location names must be unique, regardless of capital letters. | Must |
| **FR-CL-04** | A lost report or found item must use an active category and an active location. | Must |
| **FR-CL-05** | A deactivated category or location stays visible on records that already use it. | Should |

### 4.3 Lost Reports

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-LR-01** | A user can file a lost report with a title, description, category, location last seen, date lost and, optionally, distinguishing marks. | Must |
| **FR-LR-02** | The date lost cannot be in the future. | Must |
| **FR-LR-03** | A lost report has one of four statuses: Open, Recovered, Closed or Expired. The owner can edit or close their own open report. | Must |
| **FR-LR-04** | A user can mark their own report as Recovered. | Should |
| **FR-LR-05** | A user can list their own reports and filter them by status. | Must |
| **FR-LR-06** | A lost report is visible only to its owner and to administrators. | Must |

### 4.4 Found Items

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-FI-01** | A user can post a found item with a title, description, category, location found, date found, the keeping place, and a verification question together with its correct answer. | Must |
| **FR-FI-02** | The date found cannot be in the future. | Must |
| **FR-FI-03** | A found item has one of four statuses: Available, Returned, Expired or Withdrawn. | Must |
| **FR-FI-04** | A finder can edit or withdraw their own available item. | Must |
| **FR-FI-05** | The verification question is shown to a user who is making a claim. The correct answer, the keeping place and the finder's contact details stay hidden from everyone except the finder and administrators until a claim is approved. | Must |
| **FR-FI-06** | Signed-in users can browse Available found items, filter them by category, location and date range, and search them by keyword. Results are paged. | Must |
| **FR-FI-07** | No list or search result ever shows the hidden details. | Must |

### 4.5 Match Suggestions

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-MT-01** | For each of their open lost reports, a user can request a ranked list of Available found items that may match. | Must |
| **FR-MT-02** | Each found item receives a match score calculated as set out in rule BR-05. | Must |
| **FR-MT-03** | Items that score below the minimum are not shown. | Must |
| **FR-MT-04** | Each suggestion shows its score and the reasons for it: same category, same location, closeness of dates and shared words. | Should |
| **FR-MT-05** | Suggestions are worked out from current information, so editing a report changes its list. | Must |
| **FR-MT-06** | A user's own found items never appear in their suggestions. | Must |

### 4.6 Claims

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-CM-01** | A user can submit a claim on an Available found item by answering its verification question, with an optional note. | Must |
| **FR-CM-02** | A claim has one of four statuses: Pending, Approved, Rejected or Withdrawn. | Must |
| **FR-CM-03** | A user cannot claim their own found item. | Must |
| **FR-CM-04** | A user can have only one pending claim on a given item. | Must |
| **FR-CM-05** | The finder can see the claimant's name, answer and note, and decides whether to approve or reject. | Must |
| **FR-CM-06** | On approval, the item becomes Returned, every other pending claim on it is rejected, and the keeping place and finder's contact details become visible to the approved claimant. All of this happens in one step. | Must |
| **FR-CM-07** | A claimant can withdraw their own pending claim. | Must |
| **FR-CM-08** | An administrator can review any claim and set its outcome, so that disputes can be settled. | Should |
| **FR-CM-09** | Each decision records who made it and when. A rejection can carry a short note. | Must |

### 4.7 Expiry

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-EX-01** | Once a day, the system retires old entries. Available found items older than 30 days and Open lost reports older than 60 days become Expired. | Must |
| **FR-EX-02** | Expired entries are hidden from normal lists and from suggestions but remain in the records. | Must |
| **FR-EX-03** | The owner of an entry can renew it once, which restarts its period. | Should |
| **FR-EX-04** | An administrator can view expired entries. | Should |
| **FR-EX-05** | Returned items never expire. A found item with a pending claim does not expire until that claim is decided. | Must |

### 4.8 Limits on Misuse

| ID | Requirement | Priority |
| :--- | :--- | :--- |
| **FR-AB-01** | A user can submit at most 3 claims in one day. | Must |
| **FR-AB-02** | After 3 rejected claims on the same item, the user can no longer claim that item. | Must |
| **FR-AB-03** | A user can post at most 10 lost reports and found items in one day, counted together. | Should |
| **FR-AB-04** | An administrator can remove a post that breaks the community rules and must record a reason. | Must |
| **FR-AB-05** | When a limit is reached, the user is told when they can try again. | Should |

---

## 5. Business Rules

| ID | Rule |
| :--- | :--- |
| **BR-01** | Hidden details. The correct answer to a verification question is visible only to the finder and administrators. The keeping place and the finder's contact details are visible to the finder, to administrators and, after approval, to the approved claimant. They are visible to no one else. |
| **BR-02** | A found item can have only one approved claim. Once a claim is approved, the item cannot be claimed again. |
| **BR-03** | A lost report is visible only to its owner and to administrators. |
| **BR-04** | Approving a claim and rejecting the other pending claims on the same item succeed together or not at all. |
| **BR-05** | Match score, out of 100. The category must be the same, otherwise the item is not a match. Location: 30 points when the location is the same. Dates: the item must have been found on or after the date it was lost, otherwise it is not a match; 30 points when found within 3 days, 15 points when found 4 to 14 days afterwards, none after that. Words: up to 40 points, in proportion to the share of words in the lost report's title and description that also appear in the found item's title and description, ignoring common words. An item must score at least 40 to be shown. |
| **BR-06** | Expiry periods are counted from the day of posting or the day of the last renewal: 30 days for found items and 60 days for lost reports. |
| **BR-07** | A user may submit at most 3 claims per day. After 3 rejected claims on the same item, that user can no longer claim that item. |
| **BR-08** | A deactivated account cannot sign in or post. Its records are kept. |
| **BR-09** | A claim that stays pending for more than 7 days can be decided by an administrator. |
| **BR-10** | All dates and daily limits follow East Africa Time. |

---

## 6. Data Requirements

The system keeps the following records.

| Record | Information held |
| :--- | :--- |
| **User** | Full name, email address, protected password, contact phone number, role, active status, date registered. |
| **Category** | Name and active status. |
| **Location** | Name and active status. |
| **Lost report** | The owner, title, description, category, location last seen, date lost, distinguishing marks, status, date filed and date last renewed. |
| **Found item** | The finder, title, description, category, location found, date found, keeping place, verification question, correct answer, status, date posted and date last renewed. |
| **Claim** | The found item, the claimant, the answer given, the note, the status, the date sent, and the decision maker, decision date and decision note once decided. |
| **Removal record** | The post removed, the administrator, the reason and the date. |

---

## 7. Non-Functional Requirements

| ID | Requirement |
| :--- | :--- |
| **NFR-01** | Passwords are stored only in protected form and are never shown or returned in any response. |
| **NFR-02** | Role and ownership are checked on every operation before any change is made. A refused operation returns a clear message that reveals no protected information. |
| **NFR-03** | All submitted information is checked for completeness, length and format. Error messages name the field and the problem. |
| **NFR-04** | Changes that belong together are saved together or not at all. |
| **NFR-05** | A list or search over up to 5,000 records returns within 2 seconds under normal use. |
| **NFR-06** | Lists return at most 50 entries at a time and state the total number available. |
| **NFR-07** | Every error is reported in one consistent form with a code, a message and, where relevant, the field concerned. |
| **NFR-08** | Every operation is described with its purpose, the information it needs, its possible results and an example, so that a person outside the team can use the system. |
| **NFR-09** | The team prepares sample records that are enough to demonstrate every workflow in this document. |
| **NFR-10** | Decisions that change the status of a request, claim or project record who made them and when. |
| **NFR-11** | All dates and times are kept and compared in East Africa Time. |

---

## 8. Acceptance Checklist

Each check is ticked once the behavior described has been demonstrated and has passed.

### 8.1 Accounts and access

- [ ] A new user can register, and the same email address cannot be registered a second time.
- [ ] A weak password is refused, and five failed sign-in attempts lock the account for 15 minutes.
- [ ] After sign-out, the earlier session no longer works.
- [ ] A user who is not an administrator is refused every administrator action.

### 8.2 Reports and found items

- [ ] A lost report cannot be filed without a category, a location and a date, and a future date is refused.
- [ ] A found item cannot be posted without a verification question and its answer.
- [ ] No list or search result shows the correct answer, the keeping place or the finder's contact details.
- [ ] A lost report cannot be seen by any user other than its owner and administrators.
- [ ] Found items can be filtered by category, location and date range, and searched by keyword.
- [ ] Expired and withdrawn items are absent from the default list.

### 8.3 Match suggestions

- [ ] A found item in a different category from the lost report never appears as a suggestion.
- [ ] A found item dated before the loss never appears as a suggestion.
- [ ] Suggestions are ordered from the highest score to the lowest, and those below 40 are not shown.
- [ ] Editing a lost report changes its suggestions.
- [ ] A user's own found items do not appear among their suggestions.

### 8.4 Claims

- [ ] A user can claim an Available item by answering its verification question.
- [ ] A user cannot claim their own item and cannot hold two pending claims on the same item.
- [ ] The finder sees the claimant's answer and can approve or reject.
- [ ] Approval marks the item Returned and rejects all other pending claims on it in the same step.
- [ ] After approval, the keeping place and the finder's contact details are visible to the approved claimant and to no other user.
- [ ] A fourth claim by the same user on the same day is refused.
- [ ] After 3 rejections on one item, the same user cannot claim it again.
- [ ] An administrator can set the outcome of any claim, including one pending for more than 7 days.

### 8.5 Expiry

- [ ] An Available found item older than 30 days with no pending claim becomes Expired after the daily process runs.
- [ ] An Open lost report older than 60 days becomes Expired after the daily process runs.
- [ ] An item with a pending claim does not expire until the claim is decided.
- [ ] An owner can renew an expired or expiring entry once, and a second renewal is refused.
- [ ] Expired entries remain in the records and are visible to administrators.

---

## 9. Work Areas and Delivery Checklist

Each member is responsible for the area listed against their name. Items are ticked as they are completed.

### 9.1 Member 1: Access, Accounts and Limits

*Covers: FR-AC, FR-AB, rules BR-07 and BR-08*

- [ ] Registration, sign-in, sign-out and session renewal work as specified.
- [ ] Password rules and the 15-minute lock are in place.
- [ ] Role checks are applied to every operation in the system.
- [ ] The daily claim limit, the three-rejection block and the daily posting limit are enforced.
- [ ] Administrators can remove posts and deactivate accounts, with reasons recorded.
- [ ] All checks in section 8.1 pass.

### 9.2 Member 2: Categories, Locations, Lost Reports and Found Items

*Covers: FR-CL, FR-LR, FR-FI (except browsing), rules BR-01 and BR-03*

- [ ] Categories and locations can be managed and are enforced on every report and item.
- [ ] Lost reports can be filed, edited, closed and listed by their owner.
- [ ] Found items can be posted, edited and withdrawn.
- [ ] Hidden details stay hidden in every response, according to rule BR-01.
- [ ] All checks in section 8.2, except browsing and filtering, pass.

### 9.3 Member 3: Matching and Search

*Covers: FR-MT, browsing and search in FR-FI, rule BR-05*

- [ ] Browsing, filtering by category, location and date range, and keyword search are complete.
- [ ] The match score follows rule BR-05 exactly.
- [ ] Suggestions show scores and reasons, and exclude the user's own items.
- [ ] Sample records are prepared: at least 20 users, 30 lost reports, 30 found items.
- [ ] All checks in sections 8.2 (browsing and filtering) and 8.3 pass.

### 9.4 Member 4: Claims, Expiry and Records

*Covers: FR-CM, FR-EX, rules BR-02, BR-04, BR-06 and BR-09*

- [ ] The claim flow works through all four statuses.
- [ ] Approval, the return of the item and the rejection of other claims happen together or not at all.
- [ ] The daily expiry process and one-time renewal are complete.
- [ ] Administrator review of claims is complete.
- [ ] The description of every operation is written and checked against the finished system.
- [ ] All checks in sections 8.4 and 8.5 pass.

### 9.5 Whole team

- [ ] Every requirement marked Must has been delivered.
- [ ] Every check in section 8 has been ticked.
- [ ] The documentation of all operations is complete and reviewed by someone outside the member who wrote it.
- [ ] The whole system has been demonstrated from a lost report through to an approved claim and an expiry.

---

## 10. Assumptions

- The system serves one campus. There is a single register for everyone.
- Users register themselves. The first administrator account is created when the system is set up.
- The finder is trusted to judge the claimant's answer. The system does not mark an answer right or wrong.
- The score values in rule BR-05 and the time limits and counts in this document are starting values and may be adjusted before delivery.
