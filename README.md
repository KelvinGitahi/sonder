# Sonder — Psychometric Dating Platform

Welcome to the Sonder codebase! Sonder is a dating platform built around profound psychological alignment and psychometric compatibility matching. 

This guide will walk you through setting up and running the application on your local machine. You don't need extensive development experience to get started, just follow these steps carefully.

---

## 1. Prerequisites

Before starting, you need to install a few tools on your computer:

1. **Docker Desktop**: This runs our database, backend server, and frontend server in isolated containers so you don't have to install complex dependencies manually.
   - Download and install from [docker.com](https://www.docker.com/products/docker-desktop/).
   - Ensure Docker Desktop is running before proceeding.

2. **Git**: Used for version control (downloading the code).
   - Download from [git-scm.com](https://git-scm.com/downloads).

*(Optional but recommended)* **Node.js**: Useful if you want to run the frontend outside of Docker.
   - Download the LTS version from [nodejs.org](https://nodejs.org/).

---

## 2. Initial Setup

### Step 2.1: Open your terminal
Open a terminal (Command Prompt or PowerShell on Windows, Terminal on Mac/Linux) and navigate to the project folder:
```bash
cd f:\CustomBuilds\sonder
```

### Step 2.2: Setup Environment Variables
The application needs configuration settings (like database passwords and API keys) to run. We use a file called `.env` for this.

1. In the project folder, locate the file named `.env.example`.
2. Copy this file and rename the copy to exactly `.env`.
   - *Windows command:* `copy .env.example .env`
   - *Mac/Linux command:* `cp .env.example .env`
3. Open the `.env` file in any text editor. You can leave the default values for local development, but if you want emails and chat to work fully, you will eventually need to add your `RESEND_API_KEY` and `STREAM_API_KEY`.

---

## 3. Running the Application

We use Docker to spin up the entire application stack (Database, Redis, Backend, Celery Worker, and Frontend) with one command.

### Step 3.1: Start Docker Compose
Run the following command in your terminal:
```bash
docker-compose up --build -d
```
*What this does:* 
- `--build` ensures Docker builds the latest version of your code.
- `-d` runs it in "detached" mode so it runs in the background and frees up your terminal.
*Note: The first time you run this, it will take a few minutes to download the necessary images and build the project.*

### Step 3.2: Verify it's running
You can check if everything started correctly by running:
```bash
docker-compose ps
```
You should see 5 services listed with a status of `Up`:
- `sonder-db` (PostgreSQL Database)
- `sonder-redis` (Task Queue Broker)
- `sonder-backend` (FastAPI Server)
- `sonder-worker` (Celery Task Worker)
- `sonder-frontend` (React Interface)

---

## 4. Initialize the Database

Now that the servers are running, we need to create the database tables. We do this by running a "migration" command inside the backend container.

Run this command in your terminal:
```bash
docker-compose exec backend alembic upgrade head
```
*What this does:* It tells the backend server to apply the latest database structure (tables for Users, Matches, Profiles, etc.) to the PostgreSQL database.

---

## 5. Using the App

Everything is now ready! Open your web browser and navigate to:

- **Frontend App**: [http://localhost:5173](http://localhost:5173) 
  *(This is where you can interact with the app, register an account, and take the assessment)*
- **Backend API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
  *(This is an interactive dashboard showing all the backend API endpoints)*

---

## 6. Common Commands & Troubleshooting

### Stopping the app
When you are done working, you can shut everything down to save computer resources:
```bash
docker-compose down
```

### Viewing logs
If something isn't working, you can view the logs to see what went wrong.
- To see all logs: `docker-compose logs -f`
- To see just the backend logs: `docker-compose logs -f backend`
- To see just the frontend logs: `docker-compose logs -f frontend`
*(Press `Ctrl+C` to stop watching the logs)*

### "Port already in use" Error
If you get an error saying a port (like 5173 or 8000) is already in use, you likely have another program running on that port. Stop the other program, or restart your computer if you can't find it.

### Resetting the Database
If you want to completely wipe the database and start fresh:
1. Stop the app and remove the database volume:
   ```bash
   docker-compose down -v
   ```
2. Start the app again:
   ```bash
   docker-compose up --build -d
   ```
3. Re-run the database migrations (Step 4):
   ```bash
   docker-compose exec backend alembic upgrade head
   ```

---

## Architecture Overview for Developers
- **Backend**: Python 3.12, FastAPI, SQLAlchemy 2.0, PostgreSQL, Celery + Redis.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, TanStack Query.
- **Matching Engine**: Uses euclidean distance calculations on OCEAN traits and attachment coordinate planes, weighted to produce a composite compatibility score.
