# EduMerge - Modern Admission Management System

EduMerge is a complete, real-time MERN stack (MongoDB, Express, React, Node) application designed to strictly map and execute multi-step university admissions. It securely handles Master Setup hierarchies (Institutions → Campuses → Departments → Programs), rigid Seat Matrix caps, and applicant tracking all the way through atomic allocation blocks and final fee confirmation handshakes.

---

## 🚀 Features & The Storyboard Flow

The system architecture follows a linear, heavily protected 6-screen flow:

1. **Master Setup (Admin Only)**
   Construct the physical and organizational layout of the university. Map Institutions downwards to Academic Programs (e.g., Computer Science B.Tech).
2. **Dashboard Overview**
   A dynamic top-level command center calculating total incoming intake constraints, pipeline counts, and flag errors (like pending documents).
3. **Seat Matrix Generator**
   For every academic year, map specific physical seat limits per quota (e.g., `KCET = 50 seats`, `Management = 30 seats`). This powers the strict overbooking walls in the admissions phase.
4. **Applicant Form (Registration)**
   Capture prospective student profiles securely. Generates a unique zero-padded ID (e.g., `APP-2026-0001`) and registers basic arrays of required submission documents.
5. **Applicant Desk**
   The real-time operational list where officers can filter by Status (Applied, Seat_Allocated, Confirmed) to hunt for active bottlenecks.
6. **Admissions Workspace (Atom Logic)**
   The core atomic powerhouse. Officers inspect real students, check off required documents, map remaining Quota availability dynamically, and execute allocations locking available seats.

## 🔐 Roles & Access Control 
The system employs `localStorage` mapped JWT strings assigning layout gates based on two major operational levels:

### `admin` (System Architect)
* Has absolute layout power to enter `Master Setup` and `Seat Matrix` pages.
* Can view the Dashboard, review Applicant grids, and see system-wide summaries.
* Built to structure the overarching rules and boundaries.

**Test Admin Credentials:**
> *Email*: `admin@ams.com`
> *Password*: `admin123`

### `admission_officer` (Operational Executor)
* Can NOT alter or edit Seat Matrices or Master definitions (guarantees system safety).
* Has the primary rights inside the **Admissions Workspace** (Screen 6).
* Only users with this active role can physically press the **Lock & Allocate Seat** button or natively change a student's Fee Status to **Paid** before final confirmation!

**Test Officer Credentials:**
> *Email*: `officer@ams.com`
> *Password*: `admin123`

### `management` (Optional Stakeholder bounds)
* Can be created to view specialized dashboards based on management-quota limits.

**Test Management Credentials:**
> *Email*: `mgmt@ams.com`
> *Password*: `admin123`

## 🛠 Tech Stack
* **Frontend:** React 19 (Vite), React Router v7, Tailwind CSS (Vanilla utilities), Remix Icons.
* **Backend:** Node.js, Express.js.
* **Database Base:** MongoDB / Mongoose ODM (Strict Schema mapping).

## 🧭 How to Test the Final Admission Workflow
To experience the atomic pipeline we engineered:
1. Log in as an **Admin** to securely setup an active program and lock a `Seat Matrix` map with physical seat availability on it (e.g. KCET: 1).
2. Add a new prospective Applicant mapped to that Exact Program & Quota.
3. Once registered, log out and Log back in as an **Admission Officer** (`role: "admission_officer"`).
4. Jump to the **Applicants** tracker on the sidebar, find your newly submitted applicant, and click the **Inspect Flow** button on the far right.
5. Inside the Admissions workspace:
   * First, toggle all **Document Array fields** to `Verified`.
   * Next, watch the Seat Quota visual bar pull the live limit securely. Press **Lock & Allocate Seat**.
   * Switch the financial dropdown natively to **Paid**.
   * Finally, press the illuminated **Confirm & Issue Admission** bottom wrapper to close the loop!

## ⛔ Strict Failures & Bounds
We built strict fail-safes into the MongoDB logic directly evaluating math before writing data:
* **Anti-Overbooking:** If an Officer tries to allocate a seat in a quota currently showing `50 / 50` booked, the Backend natively denies the promise request throwing a `400 Error`. It is physically impossible to overbook a target block.
* **Format Generator:** Completing the entire loop above will trigger the back-end to mint standard string hierarchies generating format ID values identically to `INST/2026/UG/CSE/KCET/0001`!

## ⚙️ Setup Instructions
1. `cd /server` 
2. Ensure you have your `.env` configured with `MONGO_URI` and `JWT_SECRET`.
3. `npm install` followed by `npm run dev`.
4. Run `cd ../client`, execute `npm install` and jump into `npm run dev`.
