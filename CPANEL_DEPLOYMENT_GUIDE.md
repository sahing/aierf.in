# 🚀 Complete Deployment & Database Options Guide (Career Lift Consultancy)

This document provides a comprehensive breakdown of all available **hosting deployment methods** and **database options** for this Next.js 15 application. Use this guide to choose the exact deployment combination that matches your hosting environment.

---

## 📊 Summary Comparison: Hosting Deployment Options

| Deployment Method | Supported DBs | Setup Complexity | Best Suited For | Key Advantages |
|---|---|---|---|---|
| **Method 1: cPanel "Setup Node.js App"** *(Recommended)* | PostgreSQL, MySQL, Supabase, MongoDB, SQLite | 🟩 Low (GUI based) | Standard Shared cPanel Hosting (Namecheap, Hostinger, GoDaddy, A2) | No SSH required, managed via cPanel interface, automatic SSL. |
| **Method 2: cPanel VPS / SSH + PM2** | PostgreSQL, MySQL, Supabase, MongoDB | 🟧 Medium (Terminal based) | cPanel VPS or Dedicated Servers with SSH access | Full server control, high concurrency performance, process monitoring via PM2. |
| **Method 3: Vercel / Render + Cloud DB** | Supabase, MongoDB Atlas | 🟩 Easy (Git push) | Free cloud hosting fallback if cPanel lacks Node.js support | 100% Free tier, global edge CDN, automatic preview builds. |

---

## 🗄️ Summary Comparison: Database Options

| Database Option | DB Engine | Where it Runs | Setup Time | cPanel Host Support |
|---|---|---|---|---|
| **Option A: cPanel PostgreSQL** | PostgreSQL (Relational) | On your cPanel server (`127.0.0.1:5432`) | 5 mins | High (Most modern cPanel plans) |
| **Option B: cPanel MySQL / MariaDB** | MySQL / MariaDB (Relational) | On your cPanel server (`localhost:3306`) | 5 mins | Universal (99.9% of cPanel hosts) |
| **Option C: Supabase** | Cloud PostgreSQL | Managed Cloud ([supabase.com](https://supabase.com)) | 2 mins | Universal (External Cloud DB) |
| **Option D: MongoDB Atlas** | Cloud NoSQL Document | Managed Cloud ([mongodb.com](https://mongodb.com)) | 3 mins | Universal (External Cloud DB) |
| **Option E: SQLite** | Embedded File | Inside app directory (`./dev.db`) | 0 mins (Instant) | Universal (File based) |

---

## 🛠️ Detailed Breakdown & Schema Files for Databases

> 📁 Dedicated schema files are included inside your `prisma/` folder:
> - [`prisma/schema.postgresql.prisma`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.postgresql.prisma) $\rightarrow$ For PostgreSQL / Supabase
> - [`prisma/schema.mysql.prisma`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.mysql.prisma) $\rightarrow$ For MySQL / MariaDB
> - [`prisma/schema.sql`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.sql) $\rightarrow$ Direct raw SQL dump file for phpMyAdmin import

---

### Option A: cPanel PostgreSQL Database (Recommended for cPanel)
- **How it Works**: Uses cPanel's native PostgreSQL server and Prisma ORM.
- **Active Schema**: Ensure [`prisma/schema.prisma`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.prisma) contains PostgreSQL provider (`provider = "postgresql"`).
- **Connection String Format (`.env`)**:
  ```env
  DATABASE_URL="postgresql://cpaneluser_clcadmin:YOUR_PASSWORD@127.0.0.1:5432/cpaneluser_clc_db?schema=public"
  ```
- **Steps to Create**:
  1. Open cPanel $\rightarrow$ **PostgreSQL Databases** (or Wizard).
  2. Create database `username_clc_db` and user `username_clcadmin`.
  3. Assign user to DB with **ALL PRIVILEGES**.
  4. Run `npx prisma db push` in cPanel Terminal to create tables automatically.

---

### Option B: cPanel MySQL / MariaDB Database (Universal Support)
- **How it Works**: Uses cPanel's native MySQL server. Since 99.9% of cPanel web hosts include MySQL, this works on almost any web host.
- **Active Schema Setup**:
  To switch to MySQL, copy the contents of [`prisma/schema.mysql.prisma`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.mysql.prisma) into [`prisma/schema.prisma`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.prisma):
  ```prisma
  // Inside prisma/schema.prisma
  datasource db {
    provider = "mysql"
  }
  ```
- **Connection String Format (`.env`)**:
  ```env
  DATABASE_URL="mysql://cpaneluser_dbuser:YOUR_PASSWORD@localhost:3306/cpaneluser_dbname"
  ```
- **Steps to Create**:
  1. Open cPanel $\rightarrow$ **MySQL Databases** (or Wizard).
  2. Create database `username_clc_mysql` and user `username_dbuser`.
  3. Assign user to DB with **ALL PRIVILEGES**.

---

## 🚀 Step-by-Step cPanel Deployment Guide

### Step 1: Build the Application Locally
Make sure `output: 'standalone'` is in `next.config.ts` (pre-configured in this repository).

Build the project locally:
```bash
npm run build
```

This creates the optimized production output inside `.next/standalone/`.

---

### Step 2: Create Node.js Application in cPanel

1. Log into **cPanel**.
2. Navigate to **Software** $\rightarrow$ **Setup Node.js App**.
3. Click **Create Application**.
4. Configure parameters:
   - **Node.js Version**: `18.x`, `20.x`, or `22.x`
   - **Application Mode**: `Production`
   - **Application Root**: `career-lift` (or `public_html`)
   - **Application URL**: Select your domain (`https://yourdomain.com`)
   - **Application Startup File**: `app.js`
5. Click **Create**, then click **Stop App** while uploading files.

---

### Step 3: Upload Project Files

Using **cPanel File Manager** or **FTP**:

1. Copy **everything** inside local `.next/standalone/` into your cPanel application root folder.
2. Copy local `.next/static/` into `.next/static/` on cPanel.
3. Copy local `public/` into `public/` on cPanel.
4. Copy local `prisma/` folder into `prisma/` on cPanel.
5. Copy `package.json` into the application root directory on cPanel.

#### 📂 Final Server Folder Layout:
```
/home/username/career-lift/
├── .next/
│   ├── standalone/ ...
│   └── static/          <-- Copied from local .next/static
├── public/              <-- Copied from local public
├── prisma/              <-- Copied from local prisma
│   ├── schema.prisma            <-- Active schema (PostgreSQL or MySQL)
│   ├── schema.postgresql.prisma <-- Ready-made PostgreSQL schema
│   ├── schema.mysql.prisma      <-- Ready-made MySQL schema
│   └── schema.sql               <-- Raw MySQL dump for phpMyAdmin
├── node_modules/        <-- Created after running npm install
├── app.js               <-- Created entry wrapper
├── server.js            <-- Next.js generated standalone server
├── package.json
└── .env
```

---

### Step 4: Create Entry Startup Wrapper (`app.js`)

In your application root folder on cPanel, create `app.js`:

```javascript
// app.js - Startup wrapper for cPanel Phusion Passenger
const port = process.env.PORT || 3000;
process.env.NODE_ENV = 'production';

// Load Next.js standalone server
require('./server.js');
```

---

### Step 5: Set Up Environment Variables

In cPanel **Setup Node.js App** UI (or by creating a `.env` file in the app root), add your environment keys:

```env
# Database Connection (Choose PostgreSQL, MySQL, Supabase, or MongoDB)
DATABASE_URL="mysql://cpaneluser_dbuser:PASSWORD@localhost:3306/cpaneluser_dbname"

# App & Admin Auth
APP_URL="https://yourdomain.com"
ADMIN_USERNAME="admin"
ADMIN_PASSWORD="your-secure-password"

# Email Notifications (Nodemailer)
ADMIN_NOTIFICATION_EMAIL="admissions@careerlift.in"
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="notifications@careerlift.in"
SMTP_PASS="your-app-password"
```

---

### Step 6: How SQL Tables Are Set Up AFTER Deploying Website

You have **2 Easy Methods** to set up SQL tables after uploading your website:

#### ⚡ Method A: Automatic Setup via cPanel Terminal (Recommended)
1. Copy the **Virtual Environment Command** shown at the top of your Node.js App page in cPanel:
   *(Example: `source /home/username/nodevenv/career-lift/20/bin/activate && cd /home/username/career-lift`)*
2. Open **cPanel Terminal** (under Advanced section).
3. Paste the command and run:
   ```bash
   npm install --omit=dev
   npx prisma db push
   npx prisma generate
   ```
   *That single command (`npx prisma db push`) automatically connects to your cPanel database and creates all tables (`Course`, `JobPosting`, `StudentQuery`, `SiteSettings`, `StaffUser`, `CategoryItem`)!*

#### 📥 Method B: Import raw SQL via cPanel phpMyAdmin (Alternative)
1. Log into your **cPanel**.
2. Click **phpMyAdmin** (under Databases section).
3. On the left sidebar, click your database name (e.g. `cpaneluser_dbname`).
4. Click the **Import** tab at the top menu.
5. Click **Choose File** $\rightarrow$ select [`prisma/schema.sql`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.sql) from your project files.
6. Scroll down and click **Go**.
   *All 6 database tables will be created instantly inside your MySQL database!*

---

### Step 7: Fix Static Assets Routing (`.htaccess`)

Ensure Apache routes `/_next/static/*` and images properly by updating `.htaccess` in your domain root (`public_html` or app root):

```apache
<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Serve static files directly if they exist
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]
</IfModule>
```

---

### Step 8: Start Your Application

1. In cPanel **Setup Node.js App**, click **Restart Application**.
2. Open `https://yourdomain.com` in your browser.
3. Test lead submission and the `/admin` portal to confirm database persistence!

---

## 🛠️ Troubleshooting Matrix

| Issue | Root Cause | Solution |
|---|---|---|
| **P1001: Can't connect to database (PostgreSQL/MySQL)** | Wrong host or credentials in `DATABASE_URL` | Check user privileges in cPanel. Use `127.0.0.1:5432` for PostgreSQL or `localhost:3006` for MySQL. |
| **Prisma Engine Type Error on MySQL** | Schema provider mismatch | Copy [`prisma/schema.mysql.prisma`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.mysql.prisma) into [`prisma/schema.prisma`](file:///c:/Users/OMEN/Downloads/career-lift-consultancy/prisma/schema.prisma). |
| **500 Internal Server Error** | Missing environment variable or `app.js` error | View `stderr.log` or Node App logs in cPanel file manager. |
| **Missing CSS/JS or 404 on `_next/static`** | `.next/static` not copied | Verify `.next/static/` exists inside `.next/static/` on the server. |
| **Email notifications fail** | Gmail SMTP port or App Password issue | Generate a 16-digit Google App Password for Gmail SMTP and ensure port `587` is open. |
