# VODFLIX - Video on Demand Platform

A modern, full-stack video streaming application inspired by Netflix. Built with a React (Next.js) frontend and a custom PHP/MySQL backend.

## 🚀 Features

*   **Modern UI/UX**: Netflix-style interface with dark mode, smooth animations, and responsive design.
*   **Content Library**: Browse Movies and TV Series with sorting (Popular, Latest, Rating, A-Z).
*   **Video Player**: Custom video player with quality selection (360p, 720p, 1080p), volume control, and fullscreen mode.
*   **Search**: Instant search with overlay modal for finding content quickly.
*   **Watchlist**: Add your favorite movies and shows to a personal watchlist.
*   **Authentication**: Secure user registration and login system with JWT.
*   **Admin Dashboard**: Manage videos, episodes, users, and view platform statistics.
*   **Watch History**: Tracks viewing progress and resumes playback where you left off.

## 🛠️ Tech Stack

### Frontend
*   **Framework**: [Next.js 14](https://nextjs.org/) (React)
*   **Styling**: [Tailwind CSS](https://tailwindcss.com/)
*   **Icons**: [Lucide React](https://lucide.dev/)
*   **HTTP Client**: Fetch API with custom wrapper

### Backend
*   **Language**: PHP 8.x
*   **Server**: Built-in PHP server (or Apache via XAMPP)
*   **Database**: MySQL
*   **Architecture**: MVC (Model-View-Controller) with custom Router
*   **Auth**: JWT (JSON Web Tokens)

## 📋 Prerequisites

*   **Node.js**: v18.0.0 or higher
*   **PHP**: v8.0 or higher
*   **MySQL**: v5.7 or higher (Recommended: Use XAMPP)
*   **Composer** (Optional, for backend dependencies if added later)

## ⚙️ Installation & Setup

### 1. Database Setup
1.  Start MySQL (e.g., via XAMPP Control Panel).
2.  Create a new database named `vodflix`.
3.  Import the schema file located at `backend/database_schema.sql` into your database.
    ```bash
    mysql -u root -p vodflix < backend/database_schema.sql
    ```
    *(Default admin user: `admin@vod.com` / `admin123`)*

### 2. Backend Setup
1.  Navigate to the backend directory:
    ```bash
    cd backend
    ```
2.  Configure database connection in `.env` (copy `.env.example` if needed):
    ```ini
    DB_HOST=localhost
    DB_DATABASE=vodflix
    DB_USERNAME=root
    DB_PASSWORD=
    ```
3.  Start the PHP server:
    ```bash
    php -S localhost:8000
    ```
    The API will be available at `http://localhost:8000/api/v1`.

### 3. Frontend Setup
1.  Open a new terminal and navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```
4.  Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🔑 Default Credentials

**Admin Account**
- **Email**: `admin@vod.com`
- **Password**: `admin123`

## 📁 Project Structure

```
moviehub/
├── backend/            # PHP Backend API
│   ├── controllers/    # API Controllers
│   ├── core/           # Framework Core (Router, DB)
│   ├── index.php       # Entry Point
│   └── database_schema.sql
│
├── frontend/           # Next.js Frontend
│   ├── app/            # App Router Pages
│   ├── components/     # UI Components
│   ├── lib/            # Utilities & API Client
│   └── types/          # TypeScript Definitions
```

## 📝 License

This project is open-source and available under the [MIT License](LICENSE).
