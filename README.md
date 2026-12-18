# SPORTS STORE — E-Commerce Web Application

A clean, dark-themed sports e-commerce web application built with HTML, CSS, JavaScript, and Supabase. It includes a customer storefront, a secure login system, and a live admin dashboard.

---

## Key Features

### 1. Customer Storefront (`index.html`)
- **Modern Dark UI:** Minimal black-and-white design with a background video hero section.
- **Browse & Search:** Filter products by category and search items instantly.
- **Shopping Cart:** Add items, update quantities, and view the live total price.
- **Smart Checkout:** Simple delivery address popup that saves the user's address automatically in the browser for future orders.
- **Live Order Tracking:** Users can view their orders and see status updates (*Pending, Shipped, Delivered, Cancelled*) in real time without refreshing the page.

### 2. Admin Dashboard (`admin.html`)
- **Product Management:** Add, edit, and delete products with category dropdowns.
- **Auto Image Optimization:** Uploaded product images are automatically compressed to **WebP** format and hosted via the ImgBB API.
- **Order Management:** View customer delivery details and update order statuses live.
- **User Management:** View registered users along with their unique **Salt** and **Salted SHA-256 Hash**, and permanently delete user accounts.
- **Secure API Settings:** No hardcoded admin keys—API keys are entered in the dashboard and stored safely in browser `localStorage`.

---

## Security Highlights

- **Salted SHA-256 Password Hashing:** When a user registers, a random **16-byte Salt** is generated and combined with the password before hashing with **SHA-256**. Even if two users choose the same password, their hashes are completely different.
- **Supabase Authentication:** Real login verification is handled securely by Supabase Auth.
- **Live Account Verification:** Before placing an order (or when opening the store), the app checks the server and database to confirm the account still exists. If an admin deleted the account, the user is blocked from ordering and automatically logged out.
- **Complete Account Deletion:** Deleting a user from the Admin Dashboard uses a custom Supabase SQL RPC function (`delete_user_by_email`) to remove the user from both the database table and Supabase Auth.

---

## Tech Stack

- **Frontend:** HTML5, CSS3 (Unified `style.css`), Vanilla JavaScript (Unified `script.js`)
- **Backend & Database:** Supabase (PostgreSQL, Authentication, Realtime)
- **Image Hosting:** ImgBB API (with client-side WebP compression)

---

## Project Structure

```text
├── login.html     # Sign In & Registration portal
├── index.html     # Main customer storefront
├── admin.html     # Admin dashboard (Products, Orders, Users)
├── style.css      # Single unified stylesheet for all pages
├── script.js      # Single unified JavaScript file with auto page routing
└── video.mp4      # Background video for Login & Storefront
