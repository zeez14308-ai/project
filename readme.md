<div align="center">

# 🏋️ SPORTS STORE — E-Commerce Web Application

**A clean, dark-themed sports e-commerce web app with a live Admin Dashboard, real-time order tracking, and salted password security.**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Security](https://img.shields.io/badge/Security-Salted%20SHA--256-000000?style=for-the-badge&logo=letsencrypt&logoColor=white)

</div>

---

## 📖 About The Project

**SPORTS STORE** is a complete e-commerce web application built with simple HTML, CSS, JavaScript, and Supabase. Instead of using messy separate code files, the entire project runs on **one CSS file (`style.css`)** and **one JavaScript file (`script.js`)** that automatically detects and powers three pages: **Login**, **Storefront**, and **Admin Dashboard**.

All updates happen in **real time**. When the admin adds a product or changes an order status, the customer sees the change right away without reloading the page.

---

## 🏗️ How It Works

```text
+--------------------------+            +----------------------------+
|     Customer Browser     |            |       Admin Browser        |
|  login.html / index.html |            |         admin.html         |
+------------+-------------+            +-------------+--------------+
             |                                        |
             | Login, Cart, Address,                  | Add/Edit Products,
             | Live Orders & Account Check            | Manage Orders & Users
             v                                        v
+--------------------------------------------------------------------+
|                         SUPABASE BACKEND                           |
|  - Database Tables (products, orders, users)                       |
|  - User Authentication (auth.users)                                |
|  - Live Updates (Supabase Realtime)                                |
|  - Full Delete Function (delete_user_by_email RPC)                 |
+---------------------------------+----------------------------------+
                                  |
                                  v
+--------------------------------------------------------------------+
|                         IMGBB IMAGE HOST                           |
|  - Auto WebP Image Compression in Browser before Upload            |
+--------------------------------------------------------------------+
```

---

## ✨ Key Features

### 🛒 1. Customer Storefront (`index.html`)
- **Clean Dark UI:** Simple black-and-white theme with a smooth grayscale background video banner.
- **Category Filter & Search:** Filter items by sport category (*Cricket, Football, Badminton, Gym & Fitness, Footwear, Accessories*) or search by product name.
- **Shopping Cart Drawer:** Add items, change item quantities, and see the live total price.
- **Auto-Saved Delivery Address:** A simple checkout popup asks for Name, Phone, Street, City, and Pincode. Once entered, it saves automatically in browser `localStorage` so the user does not have to type it again next time.
- **Live Order Tracking:** Customers can open **My Orders** and see status changes (*Pending, Shipped, Delivered, Cancelled*) happen live with instant notifications.

### 🛠️ 2. Admin Dashboard (`admin.html`)
- **Product Management:** Add, edit, and delete products easily using a clean category dropdown.
- **Auto WebP Image Compression:** Before uploading a product photo to **ImgBB**, the browser automatically resizes and converts it to a small **WebP** file for fast loading.
- **Live Order Management:** New orders appear automatically with full customer delivery details. Admins can update order status with one click.
- **User Management:** View all registered users, inspect their **16-Byte Salt** and **Salted SHA-256 Hash**, and permanently delete accounts.
- **Safe API Settings:** No admin API keys are hardcoded in the file. Keys are entered in the **API Settings** popup and saved locally in the browser (with a **Delete Keys** button).

---

## 🔐 Security Highlights

| Security Feature | Simple Explanation |
| :--- | :--- |
| **Salted SHA-256 Hashing** | When a user signs up, the app creates a random **16-byte Salt** and joins it with the password before running **SHA-256**. Even if two users pick the exact same password, their saved hashes look completely different. |
| **Supabase Auth** | Real password login checks are handled safely on the Supabase server. |
| **Live Account Verification** | Before placing an order (and when opening the store), the app checks the server and database to confirm the account still exists. If the admin deleted the user, checkout is blocked and the user is logged out immediately. |
| **Complete Account Deletion** | Clicking **Delete User** in the Admin Dashboard runs a custom SQL function (`delete_user_by_email`) that deletes the user from **both** `public.users` and `auth.users`, so deleted users cannot log in again. |

---

## 🧰 Tech Stack

| Part | Technology Used |
| :--- | :--- |
| **Frontend** | HTML5, CSS3 (`style.css`), Vanilla JavaScript (`script.js`) |
| **Backend & Database** | Supabase (PostgreSQL, Authentication, Realtime, SQL RPC) |
| **Image Hosting** | ImgBB API + Browser Canvas WebP Compression |
| **Browser Storage** | `localStorage` (Cart Items, Saved Delivery Address, Admin API Keys) |

---

## 📁 Project Structure

```text
sports-store/
├── login.html     # Sign In and Register page with background video
├── index.html     # Customer store, cart, address checkout, and live orders
├── admin.html     # Admin panel for products, orders, users, and API keys
├── style.css      # Single CSS file for all 3 pages
├── script.js      # Single JS file that runs all 3 pages automatically
├── video.mp4      # Background video for Login and Storefront
└── README.md      # Project documentation
```

---

## ⚙️ Database Setup (Supabase SQL)

Run this SQL script once in **Supabase → SQL Editor** to set up delivery columns, live updates, and full user deletion:

```sql
-- 1. Add delivery address fields to orders table
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS customer_name text,
  ADD COLUMN IF NOT EXISTS customer_phone text,
  ADD COLUMN IF NOT EXISTS shipping_address text;

-- 2. Turn on Realtime updates for orders and products
ALTER PUBLICATION supabase_realtime ADD TABLE orders;
ALTER PUBLICATION supabase_realtime ADD TABLE products;

-- 3. Function to permanently delete a user from both public.users and auth.users
CREATE OR REPLACE FUNCTION public.delete_user_by_email(target_email text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  db_count int;
  auth_count int;
BEGIN
  DELETE FROM public.users WHERE lower(email) = lower(target_email);
  GET DIAGNOSTICS db_count = ROW_COUNT;

  DELETE FROM auth.users WHERE lower(email) = lower(target_email);
  GET DIAGNOSTICS auth_count = ROW_COUNT;

  RETURN json_build_object(
    'db_deleted', db_count,
    'auth_deleted', auth_count
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.delete_user_by_email(text) TO anon, authenticated;
NOTIFY pgrst, 'reload schema';
```

---

## 🚀 How to Run

1. **Download or Clone** this project folder to your computer.
2. **Setup Supabase:** Create the `products`, `orders`, and `users` tables in Supabase, then run the SQL script above in the **SQL Editor**.
3. **Add Store Keys:** Open `script.js` and put your Supabase URL and Publishable Key in `STORE_SUPABASE_URL` and `STORE_SUPABASE_KEY`.
4. **Open Customer Site:** Open `login.html` in your browser, create an account, and start shopping.
5. **Open Admin Panel:** Open `admin.html`, click **API Settings**, and enter your Supabase URL, Supabase Key, and ImgBB API Key.

---

<div align="center">

**Simple, fast, and secure e-commerce web application built with Vanilla JS and Supabase.**

</div>
