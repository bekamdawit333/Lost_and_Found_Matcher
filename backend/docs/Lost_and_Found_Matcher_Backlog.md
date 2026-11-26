# Product Backlog: Lost and Found Matcher

**Work plan for four members, divided by member**

| Field | Value |
| :--- | :--- |
| **Project** | Lost and Found Matcher |
| **Document** | Product Backlog |
| **Version** | 1.0 |
| **Date** | November 25, 2026 |
| **Based on** | Software Requirements Specification, version 1.0 |
| **Development team** | 4 members |
| **Duration** | 10 working days in two sprints of 5 days |
| **Prepared for** | The project development team |

---

## Contents

1. [About This Backlog](#1-about-this-backlog)
2. [Sprint Plan](#2-sprint-plan)
3. [Workload Summary](#3-workload-summary)
4. [Backlog by Member](#4-backlog-by-member)
5. [Hand-offs Between Members](#5-hand-offs-between-members)
6. [Shared Items](#6-shared-items)
7. [Milestones](#7-milestones)
8. [Definition of Done](#8-definition-of-done)

---

## 1. About This Backlog

### 1.1 Purpose

This backlog turns the requirements in the Software Requirements Specification, version 1.0, into work items and divides them between the members of the team. Each member has a work area that matches the work areas in section 9 of the specification, so that every requirement has an owner.

Each member can read their own section on its own. The sections after it show how the work fits together: the sprint plan, the hand-offs between members, the shared items, and the checks that tell the team when an item is done.

### 1.2 How to read it

| Column | Meaning |
| :--- | :--- |
| **Tick box** | Ticked when the item meets the definition of done in section 8. |
| **ID** | The item number. M2-05 is the fifth item of Member 2. Shared items are numbered T-01 and up. |
| **Item** | What to build, with a short description. |
| **Covers** | The requirements the item delivers. FR is a functional requirement, BR a business rule and NFR a non-functional requirement. "SRS 8.2" means the acceptance checks in section 8.2 of the specification. |
| **Pri** | Must items have to be delivered. Should items are delivered if time allows and are dropped first. |
| **Pts** | The size of the item. One point is about one and a half hours of focused work. |
| **Day** | The working day, from 1 to 10, by which the item should be finished. |
| **Needs** | Items, from the same member or another, that must be finished first. |

---

## 2. Sprint Plan

| Sprint | Days | Goal |
| :--- | :--- | :--- |
| **Sprint 1** | 1 to 5 | Accounts and sign-in work. Categories, locations, lost reports and found items can be created, and hidden details are protected. Browsing and sample records are ready. |
| **Sprint 2** | 6 to 10 | Matching, claims, expiry and limits are complete. Checks have passed and the documents are written. |

Until sign-in and the role check are ready on day 3, every member tests their work with a fixed test member agreed at the kickoff. The first demonstration of the work takes place at the end of day 5.

---

## 3. Workload Summary

*Each total includes 6 points of shared items, which every member carries equally.*

| Member | Work area | Items | Must pts | Should pts | Team items | Total pts |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Member 1** | Access, Accounts and Limits | 15 | 33 | 3 | 6 | 42 |
| **Member 2** | Categories, Locations, Lost Reports and Found Items | 14 | 36 | 0 | 6 | 42 |
| **Member 3** | Matching and Search | 13 | 36 | 2 | 6 | 44 |
| **Member 4** | Claims, Expiry and Records | 13 | 32 | 4 | 6 | 42 |

Member totals run from 42 to 44 points. If a member falls behind, the Should items are moved or dropped first, and the team decides together who can take over a Must item.

---

## 4. Backlog by Member

### 4.1 Member 1: Access, Accounts and Limits

*Covers: FR-AC, FR-AB, rules BR-07 and BR-08*

**What you will learn.** Sign-in and sessions, protecting every operation by role, limits on how often something can be done, and removing content with a recorded reason.

#### Sprint 1, days 1 to 5

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **M1-01** | **User and session tables**<br>Design the user and session tables, including the sign-in lock details. | FR-AC-01, 02 | Must | 3 | 1 | None |
| [ ] | **M1-02** | **Registration**<br>Register with name, email, password and phone number. Email unique, password rules checked. | FR-AC-01, 02 | Must | 3 | 2 | M1-01 |
| [ ] | **M1-03** | **Sign-in and sessions**<br>Sign in and receive a session that expires after a period of inactivity. | FR-AC-03 | Must | 3 | 3 | M1-02 |
| [ ] | **M1-04** | **Role check**<br>One check that every operation calls before it acts. Hand it to the team as soon as it works. | FR-AC-09 | Must | 3 | 3 | M1-03 |
| [ ] | **M1-05** | **Sign-out and renewal**<br>Sign-out ends the session. An expiring session can be renewed for up to 7 days. | FR-AC-04, 05 | Must | 2 | 4 | M1-03 |
| [ ] | **M1-06** | **Lock after failed attempts**<br>Refuse sign-in for 15 minutes after 5 failed attempts on one account. | FR-AC-06 | Must | 2 | 4 | M1-03 |
| [ ] | **M1-07** | **Change password**<br>A user changes their own password by giving the current one. | FR-AC-07 | Must | 1 | 5 | M1-03 |

#### Sprint 2, days 6 to 10

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **M1-08** | **Roles and account status**<br>An administrator grants the Administrator role and deactivates or reactivates accounts. A deactivated account cannot sign in or post. | FR-AC-08, BR-08 | Must | 3 | 6 | M1-04 |
| [ ] | **M1-09** | **Daily posting limit**<br>A user can post at most 10 lost reports and found items in one day, counted together. | FR-AB-03 | Should | 2 | 7 | M2-04, M2-06 |
| [ ] | **M1-10** | **Remove a post**<br>An administrator removes a post that breaks the rules and records a reason. | FR-AB-04 | Must | 3 | 7 | M1-04, M2-04 |
| [ ] | **M1-11** | **Daily claim limit**<br>A user can submit at most 3 claims in one day, counted by East Africa Time. | FR-AB-01, BR-07 | Must | 3 | 7 | M4-03 |
| [ ] | **M1-12** | **Block after rejections**<br>After 3 rejected claims on one item, the same user cannot claim it again. | FR-AB-02, BR-07 | Must | 2 | 8 | M4-04 |
| [ ] | **M1-13** | **Tell the user when to retry**<br>When a limit is reached, the message says when the user can try again. | FR-AB-05 | Should | 1 | 8 | M1-11 |
| [ ] | **M1-14** | **Acceptance checks**<br>Write and run the checks for registration, sign-in and limits. | SRS 8.1 | Must | 3 | 9 | None |
| [ ] | **M1-15** | **Operation descriptions**<br>Describe every operation built: its purpose, what it needs, its possible results and an example. | NFR-08 | Must | 2 | 9 | None |

---

### 4.2 Member 2: Categories, Locations, Lost Reports and Found Items

*Covers: FR-CL, FR-LR, FR-FI (except browsing), rules BR-01 and BR-03*

**What you will learn.** Designing related records, keeping private details out of every response, and checking dates and required information.

#### Sprint 1, days 1 to 5

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **M2-01** | **Report and item tables**<br>Design the category, location, lost report and found item tables, including the hidden fields. | FR-LR-01, FR-FI-01, BR-01 | Must | 4 | 1 | None |
| [ ] | **M2-02** | **Categories**<br>An administrator creates, renames and deactivates categories. Names are unique. | FR-CL-01, 03 | Must | 2 | 2 | M2-01 |
| [ ] | **M2-03** | **Locations**<br>An administrator creates, renames and deactivates locations. Names are unique. | FR-CL-02, 03 | Must | 2 | 2 | M2-01 |
| [ ] | **M2-04** | **Post a found item**<br>Post an item with a verification question and its answer, the keeping place and the date found. A future date is refused. | FR-FI-01, 02 | Must | 3 | 3 | M2-01, M2-02, M2-03 |
| [ ] | **M2-05** | **Active categories and locations**<br>Reports and items must use an active category and location. Deactivated ones stay visible on old records. | FR-CL-04, 05 | Must | 2 | 3 | M2-02, M2-03 |
| [ ] | **M2-06** | **File a lost report**<br>File a report with title, description, category, location, date lost and distinguishing marks. A future date is refused. | FR-LR-01, 02 | Must | 3 | 4 | M2-01, M2-02, M2-03 |
| [ ] | **M2-07** | **Report status**<br>A report is Open, Recovered, Closed or Expired. The owner edits or closes their own open report. | FR-LR-03 | Must | 2 | 4 | M2-06 |
| [ ] | **M2-08** | **Recovered and own list**<br>The owner marks a report Recovered and lists their own reports by status. | FR-LR-04, 05 | Must | 2 | 5 | M2-06 |
| [ ] | **M2-09** | **Reports are private**<br>A lost report is visible only to its owner and to administrators. | FR-LR-06, BR-03 | Must | 2 | 5 | M2-06, M1-04 |

#### Sprint 2, days 6 to 10

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **M2-10** | **Found item status**<br>An item is Available, Returned, Expired or Withdrawn. The finder edits or withdraws their own available item. | FR-FI-03, 04 | Must | 3 | 6 | M2-04 |
| [ ] | **M2-11** | **Hidden details**<br>Keep the correct answer, the keeping place and the finder's contact details hidden. Build one reusable way to present an item that the rest of the team must use. | FR-FI-05, BR-01 | Must | 3 | 6 | M2-04 |
| [ ] | **M2-12** | **Check for leaks**<br>Go through every list, search and suggestion and confirm that no hidden detail appears. | FR-FI-07, BR-01 | Must | 3 | 8 | M2-11, M3-03, M4-05 |
| [ ] | **M2-13** | **Acceptance checks**<br>Write and run the checks for reports and found items, except browsing. | SRS 8.2 | Must | 3 | 9 | None |
| [ ] | **M2-14** | **Operation descriptions**<br>Describe every operation built: its purpose, what it needs, its possible results and an example. | NFR-08 | Must | 2 | 9 | None |

---

### 4.3 Member 3: Matching and Search

*Covers: FR-MT, browsing in FR-FI, rule BR-05*

**What you will learn.** Searching and filtering, scoring how well two records match, and keeping a search fast when there are many records.

#### Sprint 1, days 1 to 5

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **M3-01** | **Score on paper**<br>Work out the match score by hand for three sample pairs before building anything. Share the examples with the team. | FR-MT-02, BR-05 | Must | 2 | 1 | None |
| [ ] | **M3-02** | **Sample records**<br>Prepare at least 20 users, 30 lost reports and 30 found items that show matches and non-matches. | NFR-09 | Must | 4 | 3 | M1-02 |
| [ ] | **M3-03** | **Browse found items**<br>List available found items. Expired and withdrawn items are hidden by default. | FR-FI-06 | Must | 3 | 3 | M2-04 |
| [ ] | **M3-04** | **Filter and search**<br>Filter by category, location and date range, search by keyword, and page the results. | FR-FI-06 | Must | 4 | 4 | M3-03 |
| [ ] | **M3-05** | **Category, place and date score**<br>Apply the category rule, the location points, the date rule and the days-apart points from rule BR-05. | FR-MT-02, BR-05 | Must | 4 | 5 | M3-01 |

#### Sprint 2, days 6 to 10

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **M3-06** | **Word score**<br>Score the share of shared words in title and description, ignoring common words, for up to 40 points. | FR-MT-02, BR-05 | Must | 4 | 6 | M3-01 |
| [ ] | **M3-07** | **Total score and cut-off**<br>Add the points and show only items that score at least 40. | FR-MT-02, 03 | Must | 2 | 7 | M3-05, M3-06 |
| [ ] | **M3-08** | **Ranked suggestions**<br>For an open lost report, list matching found items from the highest score. | FR-MT-01 | Must | 3 | 7 | M3-07, M2-06 |
| [ ] | **M3-09** | **Reasons for a match**<br>Show why each item was suggested: category, location, date and shared words. | FR-MT-04 | Should | 2 | 8 | M3-08 |
| [ ] | **M3-10** | **Current and fair suggestions**<br>Work out suggestions from current information, and never suggest a user's own found items. | FR-MT-05, 06 | Must | 2 | 8 | M3-08 |
| [ ] | **M3-11** | **Speed on many records**<br>A list or search over 5,000 records returns within 2 seconds, at most 50 entries at a time. | NFR-05, 06 | Must | 3 | 8 | M3-02, M3-03 |
| [ ] | **M3-12** | **Acceptance checks**<br>Write and run the checks for browsing, filtering and match suggestions. | SRS 8.2, 8.3 | Must | 3 | 9 | None |
| [ ] | **M3-13** | **Operation descriptions**<br>Describe every operation built: its purpose, what it needs, its possible results and an example. | NFR-08 | Must | 2 | 9 | None |

---

### 4.4 Member 4: Claims, Expiry and Records

*Covers: FR-CM, FR-EX, rules BR-02, BR-04, BR-06, BR-09 and BR-10*

**What you will learn.** Claim workflows that change several records at once, daily scheduled work, and handling dates and time zones.

#### Sprint 1, days 1 to 5

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **M4-01** | **Claim table**<br>Design the claim table with its four statuses. | FR-CM-02 | Must | 2 | 2 | M2-01 |
| [ ] | **M4-02** | **East Africa Time**<br>Agree and apply one way of handling dates, expiry periods and daily limits in East Africa Time. | BR-10, NFR-11 | Must | 2 | 2 | None |
| [ ] | **M4-03** | **Submit a claim**<br>Answer the verification question to claim an available item. Refuse a claim on your own item and a second pending claim on the same item. | FR-CM-01, 03, 04 | Must | 4 | 4 | M4-01, M2-04 |
| [ ] | **M4-04** | **Finder decides**<br>The finder sees the claimant's answer and note, then approves or rejects. Record who decided, when, and a rejection note. | FR-CM-05, 09 | Must | 3 | 5 | M4-03 |

#### Sprint 2, days 6 to 10

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **M4-05** | **Approval in one step**<br>Approval marks the item Returned, rejects every other pending claim on it, and shows the keeping place and contact details to the approved claimant. All of it happens together or not at all. | FR-CM-06, BR-02, 04 | Must | 5 | 6 | M4-04, M2-11 |
| [ ] | **M4-06** | **Withdraw a claim**<br>A claimant withdraws their own pending claim. | FR-CM-07 | Must | 1 | 6 | M4-03 |
| [ ] | **M4-07** | **Administrator review**<br>An administrator reviews any claim and sets its outcome, including a claim pending for more than 7 days. | FR-CM-08, BR-09 | Should | 2 | 7 | M4-04 |
| [ ] | **M4-08** | **Daily expiry**<br>Expire available found items after 30 days and open lost reports after 60 days. Skip returned items and items with a pending claim. | FR-EX-01, 05, BR-06 | Must | 5 | 7 | M4-02, M2-04, M2-06 |
| [ ] | **M4-09** | **Run it daily and by hand**<br>Make the daily expiry run on a schedule and be startable by hand for the demonstration. | FR-EX-01 | Must | 2 | 8 | M4-08 |
| [ ] | **M4-10** | **Expired entries**<br>Hide expired entries from normal lists and suggestions. Administrators can view them. | FR-EX-02, 04 | Must | 2 | 8 | M4-08 |
| [ ] | **M4-11** | **Renew once**<br>The owner renews an entry once, which restarts its period. | FR-EX-03 | Should | 2 | 8 | M4-08 |
| [ ] | **M4-12** | **Acceptance checks**<br>Write and run the checks for claims and expiry. | SRS 8.4, 8.5 | Must | 4 | 9 | None |
| [ ] | **M4-13** | **Operation descriptions**<br>Describe every operation built: its purpose, what it needs, its possible results and an example. | NFR-08 | Must | 2 | 9 | None |

---

## 5. Hand-offs Between Members

These are the points where one member waits for another. The member who owns the earlier item tells the others as soon as it is finished.

| Waiting item | Needs | From | Day |
| :--- | :--- | :--- | :---: |
| M4-01 Claim table | M2-01 Report and item tables | Member 2 | 1 |
| M3-02 Sample records | M1-02 Registration | Member 1 | 2 |
| M3-03 Browse found items | M2-04 Post a found item | Member 2 | 3 |
| M4-03 Submit a claim | M2-04 Post a found item | Member 2 | 3 |
| M2-09 Reports are private | M1-04 Role check | Member 1 | 3 |
| M1-09 Daily posting limit | M2-04 Post a found item | Member 2 | 3 |
| M1-10 Remove a post | M2-04 Post a found item | Member 2 | 3 |
| M4-08 Daily expiry | M2-04 Post a found item | Member 2 | 3 |
| M2-12 Check for leaks | M3-03 Browse found items | Member 3 | 3 |
| M1-09 Daily posting limit | M2-06 File a lost report | Member 2 | 4 |
| M1-11 Daily claim limit | M4-03 Submit a claim | Member 4 | 4 |
| M3-08 Ranked suggestions | M2-06 File a lost report | Member 2 | 4 |
| M4-08 Daily expiry | M2-06 File a lost report | Member 2 | 4 |
| M1-12 Block after rejections | M4-04 Finder decides | Member 4 | 5 |
| M4-05 Approval in one step | M2-11 Hidden details | Member 2 | 6 |
| M2-12 Check for leaks | M4-05 Approval in one step | Member 4 | 6 |

---

## 6. Shared Items

Every member takes part in these. The points are counted for each member.

| Done | ID | Item | Covers | Pri | Pts | Day | Needs |
| :---: | :--- | :--- | :--- | :--- | :---: | :---: | :--- |
| [ ] | **T-01** | **Kickoff**<br>Read the specification together. Agree on naming, the standard form of an error message, the fixed test member and how to share work. | | Must | 1 | 1 | None |
| [ ] | **T-02** | **Cross-review**<br>Each member reviews the finished work of the next member, and Member 1 reviews the last. Findings are written down and fixed. | | Must | 2 | 9 | None |
| [ ] | **T-03** | **Whole-team run-through**<br>Walk through the whole-team checks in section 9 of the specification from start to finish on the sample records. | | Must | 2 | 9 | None |
| [ ] | **T-04** | **Demo and hand-in**<br>Demonstrate the finished system, hand in the documents and record what the team would change next. | | Must | 1 | 10 | None |

---

## 7. Milestones

- [ ] **Day 1:** Every member has designed their tables, and the team has agreed on names and the error form.
- [ ] **Day 3:** Sign-in works and the role check is available to every member.
- [ ] **Day 5:** Sprint 1 review. Every member shows their core records being created and listed.
- [ ] **Day 8:** Every item marked Must is finished.
- [ ] **Day 9:** All acceptance checks in section 8 of the specification have been run, and the cross-review is finished.
- [ ] **Day 10:** Demonstration and hand-in.

---

## 8. Definition of Done

*An item is ticked only when all of the following are true.*

- [ ] The behavior matches every requirement the item covers.
- [ ] Roles and ownership are checked, and wrong or missing input is refused with a clear message.
- [ ] The acceptance checks in the specification that relate to the item pass.
- [ ] The operation is described: its purpose, what it needs, its possible results and an example.
- [ ] Another member has looked at the work and agrees it is finished.
