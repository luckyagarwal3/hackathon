# Study Group Finder - Full Stack

## Backend (Flask + SQLite)
- Run from the root folder:
  ```bash
  pip install -r requirements.txt
  python app.py
  ```
- API endpoints:
  - `/api/users` (GET, POST)
  - `/api/groups` (GET, POST)
  - `/api/groups/<id>` (PUT, DELETE)
  - `/api/auth/login` (POST)

## Frontend (React)
- Go to `frontend` folder:
  ```bash
  cd frontend
  npm install
  npm start
  ```
- The app runs at http://localhost:3000 and connects to the backend at http://localhost:5000

---

- All data is stored in the backend (SQLite).
- The frontend fetches and updates data via REST API.
- For production, build the React app and serve it with Flask or a static server.

## Features
- User registration and login
- Students can post subjects and create groups
- Students can join existing groups
- Admins can manage all users and groups
- Role-based access control (student/admin)
- SQLite database for storage

## Getting Started

### Prerequisites
- Python 3.8+
- pip (Python package manager)

### Setup
1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
2. Run the application:
   ```bash
   python app.py
   ```
3. Open your browser and go to `http://localhost:5000`

## Project Structure
- `app.py` - Main Flask application
- `models.py` - Database models
- `auth.py` - Authentication routes and logic
- `groups.py` - Group management routes and logic
- `templates/` - HTML templates
- `static/` - CSS and JS files
- `requirements.txt` - Python dependencies

## Access Control
- Students: Register, login, post subjects, join groups
- Admins: All student permissions + manage users/groups

## License
MIT License
