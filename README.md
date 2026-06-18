# LogiTrack Enterprise Scheduler 🚚

A Full-Stack, enterprise-grade delivery slot management system featuring role-based access control, real-time database syncing, and geographic "Eco-Routing" logic.

**Live Customer Portal:** https://logitrack-scheduler.vercel.app/
**Live Admin Dashboard:** https://logitrack-scheduler.vercel.app/admin

*(Note: The backend API is hosted on Render's free tier, which spins down after 15 minutes of inactivity. Please allow 45-60 seconds for the initial data fetch to wake the server upon your first visit).*

## 🛠 Architecture & Tech Stack

This project was engineered using a separated client-server model to ensure horizontal scalability:

* **Frontend Environment:** React (Vite), Tailwind CSS v4, React Router, Lucide Icons.
* **Backend Environment:** Node.js, Express.js, CORS.
* **State Management:** Memoized component architecture (`useMemo`) to prevent unnecessary re-renders during heavy array manipulation.
* **Real-time Synchronization:** The Admin panel implements an automated polling cycle, ensuring the dispatch matrix stays 100% synchronized with live customer bookings without requiring manual browser refreshes.

## 🔐 Role-Based Access Control (RBAC)
The application utilizes simulated JWT token logic for routing protection. 

**Demo Credentials:**
* **Admin Access:** `admin` / `admin123` (Full CRUD operations, matrix resets, live-sync dashboard)
* **Customer Access:** `user` / `user123` (Booking operations, AI sorting)

## 🌱 Core Feature Highlight: The Eco-Optimizer Algorithm
To demonstrate product-minded engineering, the logistics arrays include geographic clustering indicators (`isEco`). When the "Smart Sorting" AI is toggled, the application actively pushes time slots where delivery vans are *already scheduled to be in that neighborhood* to the top of the queue. This mimics real-world enterprise logic (used by logistics giants) to increase route density, save fuel, and reduce the overall carbon footprint.

## 🤖 AI Development Notes
During this sprint, I actively leveraged LLMs as a pair-programming partner. I primarily used AI to accelerate the boilerplate scaffolding (Tailwind v4 integration) and to brainstorm the complex `useMemo` dependency arrays required to sync the filtering system with the capacity tracking metrics. This workflow allowed me to dedicate my engineering hours entirely to application architecture, user experience, and full-stack deployment.
