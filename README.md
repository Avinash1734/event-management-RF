# Reliance Foundation Event Lab Coordinator Platform

This is a centralized, secure internal platform designed for coordinators managing the **Emotions Lab** event at **NMACC** (Nita Mukesh Ambani Cultural Centre) for ~150 children from various NGO partners.

## Key Features

1.  **Central Event Dashboard**: High-level telemetry displaying target children count, actual turnout checked-in, remaining children, schedule of events at NMACC, and live transport tracking status.
2.  **NGO Registry & Turnout Gap Analysis**: Tracks committed attendance against actual turnout to capture gaps (e.g. sometimes NGOs commit 100 children but turnout is 60-70). Toggles to edit committed/actual stats and track progress.
3.  **Live Transport & Route Logging**: Coordinates buses (Bus A, B, C, D) with status toggles (`Scheduled` -> `En Route to NGO` -> `En Route to NMACC` -> `Arrived` -> `Completed`) and links with NGO statuses.
4.  **WhatsApp Coordination Templates**: One-click formatting of critical templates (e.g. Bus Dispatch, Safe Arrival, Turnout Variance Flags, Session starts) which open WhatsApp Web with prefilled details and mobile numbers.
5.  **Central Coordinator phonebook**: Click-to-call directory of Transport Head, F&B Manager, NMACC Security, Kokilaben Hospital Medical Standby, and Volunteer Lead.
6.  **Interactive Checklists & Do's/Don'ts**: Pre-loaded safety, transport, F&B, and execution checklists with progress bars and child protection guidelines.

## Security Controls

The portal is restricted to internal stakeholders. Access is protected by an authorization passcode page.
*   **Default Passcode**: `1932` (Founder's birth year).

## How to Run the Application

This is a modern Single Page Application (SPA) designed to run with zero dependencies and database setup. It runs entirely on the browser and saves event states locally using `localStorage`.

### Option 1: Double-Click
Simply double-click the `index.html` file in this directory to launch the dashboard in your default browser.

### Option 2: Local Web Server (Recommended)
To run using a lightweight local development server:

*   **Using Node.js**:
    ```bash
    npx http-server ./
    ```
*   **Using Python 3**:
    ```bash
    python -m http.server 8080
    ```
    Then navigate to `http://localhost:8080` in your web browser.
