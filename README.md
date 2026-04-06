# 🚀 Smart Student Assistant

A full-stack productivity web application designed to help students manage tasks, stay focused, and improve daily performance with an intelligent workflow.

---

## ✨ Overview

**Smart Student Assistant** is more than a to-do app — it’s a structured productivity system.

It combines:

* task management
* focus sessions
* smart prioritization

to help users **decide what to do next and actually get it done**.

---

## 🧠 Key Features

### 🔐 Authentication

* Secure user registration and login
* Protected routes with authentication middleware

### 📋 Task Management

* Create, edit, delete tasks
* Add:

  * priorities (low, medium, high)
  * due dates
  * categories/tags
* Track progress with subtasks

### 📊 Dashboard

* Overview of tasks and progress
* Visual summary of productivity
* Organized layout for quick access

### ⚡ Focus Mode (Core Feature)

A guided productivity system built into the app:

* Smart task recommendation based on urgency
* Manual task selection
* Pomodoro-style focus timer
* Custom session duration
* Interactive checklist (subtasks)
* Real-time progress tracking

---

## 🛠️ Tech Stack

### Frontend

* React
* Modern UI with responsive design

### Backend

* Node.js
* Express.js

### Database

* MongoDB Atlas
* Mongoose ODM

---

## 🏗️ Architecture

```bash
/client     # React frontend
/server     # Express backend
  /controllers
  /routes
  /models
  /middleware
```

* RESTful API design
* JWT-based authentication
* Modular backend structure

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/smart-student-assistant.git
cd smart-student-assistant
```

### 2. Install dependencies

```bash
# frontend
cd client
npm install

# backend
cd ../server
npm install
```

### 3. Environment variables

Create a `.env` file in `/server`:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 4. Run the app

```bash
# backend
cd backend
npm run dev

# frontend
cd fronted
npm run dev
```

---

## 📸 Screenshots

*Add your app screenshots here (Dashboard, Tasks, Focus Mode)*

---

## 🚀 Future Improvements

* 🤖 AI-powered task breakdown
* 📅 Calendar integration
* 🔔 Smart reminders & notifications
* 📈 Advanced productivity analytics
* 🤝 Collaboration features (shared tasks)

---

## 🎯 Motivation

This project was built to solve a real problem:

> Students don’t struggle with writing tasks — they struggle with deciding what to do and staying focused.

Smart Student Assistant bridges that gap by combining **planning + execution** in one system.

---

## 👨‍💻 Author

**Sopheakpanha Um**

* Computer Science Student
* Passionate about building real-world applications
* Focused on full-stack development and productivity systems

---

## 📄 License

This project is open-source and available under the MIT License.
