# ✦ Dynamic Personal Portfolio

A modern, responsive and dynamic personal portfolio website built to showcase my profile, technical skills, projects and achievements.

The project includes a secure admin dashboard that allows portfolio content to be managed dynamically without manually editing the website code.

## ✨ Features

- **Modern Portfolio Design** – Elegant dark theme with gold and emerald accents.
- **Dynamic Profile** – Display and update personal information.
- **Skills Management** – Add, edit and delete technical skills.
- **Project Showcase** – Manage project titles and descriptions.
- **Achievements Section** – Dynamically manage achievements.
- **Admin Dashboard** – Dedicated dashboard for managing portfolio content.
- **Admin Authentication** – Password-protected dashboard access.
- **Profile Image Upload** – Upload and update the profile picture.
- **Responsive Layout** – Designed for different screen sizes.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| Node.js | Backend runtime |
| Express.js | REST API |
| Multer | Profile image uploads |
| JSON | Portfolio data storage |

## 📁 Project Structure

```text
dynamic-portfolio/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   │
│   └── admin/
│       ├── admin.html
│       ├── admin.css
│       └── admin.js
│
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── package-lock.json
│   ├── data.json
│   └── uploads/
│
├── .gitignore
└── README.md
```

## 🚀 Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/punithrajpunithraj012-tech/dynamic-portfolio.git
```

### 2. Navigate to the project

```bash
cd dynamic-portfolio
```

### 3. Install backend dependencies

```bash
cd backend
npm install
```

### 4. Configure environment variables

Create a `.env` file inside the `backend` folder:

```env
ADMIN_PASSWORD=your_strong_private_password
```

Never upload your `.env` file or share your administrator password publicly.

### 5. Start the backend

```bash
node server.js
```

### 6. Open the portfolio

Open `frontend/index.html` using VS Code Live Server or another local web server.

The backend API runs locally at:

```text
http://localhost:5000
```

## 🔐 Admin Dashboard

The admin dashboard provides password-protected access to portfolio management features.

Dashboard location:

```text
frontend/admin/admin.html
```

Administrators can manage:

- Personal profile information
- Profile photograph
- Technical skills
- Projects
- Achievements

## 🔗 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/portfolio` | Get all portfolio data |
| GET | `/api/profile` | Get profile information |
| PUT | `/api/profile` | Update profile |
| POST | `/api/profile/upload` | Upload profile image |
| GET | `/api/skills` | Get skills |
| POST | `/api/skills` | Add skill |
| PUT | `/api/skills/:index` | Update skill |
| DELETE | `/api/skills/:index` | Delete skill |
| GET | `/api/projects` | Get projects |
| POST | `/api/projects` | Add project |
| GET | `/api/achievements` | Get achievements |

Write operations require administrator authentication.

## 👨‍💻 About the Developer

**Punith Raj**

B.Tech Computer Science and Engineering Student  
University Visvesvaraya College of Engineering

Interested in software development, web technologies and building creative digital experiences.

## 🌐 Connect

- GitHub: [punithrajpunithraj012-tech](https://github.com/punithrajpunithraj012-tech)
- LinkedIn: [Punith Raj](https://www.linkedin.com/in/punith-raj-385795440/)

---

*Built with curiosity, creativity and a passion for technology.*
