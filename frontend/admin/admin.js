
const API_BASE_URL = "https://dynamic-portfolio-api-r20v.onrender.com";
const API_URL = `${API_BASE_URL}/api`;

let adminToken = sessionStorage.getItem("adminToken");

const loginScreen = document.getElementById("admin-login-screen");
const loginForm = document.getElementById("admin-login-form");
const dashboard = document.querySelector(".dashboard");
const loginStatus = document.getElementById("login-status");

const profileForm = document.getElementById("profile-form");
const skillForm = document.getElementById("skill-form");
const projectForm = document.getElementById("project-form");
const achievementForm = document.getElementById("achievement-form");

const profileImageInput = document.getElementById("profile-image");
const profilePreview = document.getElementById("profile-preview");
const uploadImageButton = document.getElementById("upload-image-btn");
const imageStatus = document.getElementById("image-status");

let currentSkills = [];
let currentProjects = [];
let currentAchievements = [];

// =================================
// LOGIN AND DASHBOARD DISPLAY
// =================================

function showDashboard() {
    if (loginScreen) loginScreen.style.display = "none";
    if (dashboard) dashboard.style.display = "flex";
}

function showLogin() {
    if (loginScreen) loginScreen.style.display = "flex";
    if (dashboard) dashboard.style.display = "none";
}

// =================================
// API REQUEST HELPER
// =================================

async function apiFetch(url, options = {}) {
    const headers = {
        ...(options.headers || {})
    };

    if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
    }

    const response = await fetch(url, {
        ...options,
        headers
    });

    if (response.status === 401 && adminToken) {
        adminToken = null;
        sessionStorage.removeItem("adminToken");
        showLogin();
    }

    return response;
}

async function readResponse(response) {
    return response.json().catch(() => ({}));
}

// =================================
// ADMIN LOGIN
// =================================

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const passwordInput = document.getElementById("admin-password");
        const password = passwordInput?.value || "";

        if (!password) {
            loginStatus.textContent = "Please enter your password.";
            return;
        }

        try {
            loginStatus.textContent = "Verifying password...";

            const response = await fetch(`${API_URL}/admin/login`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ password })
            });

            const result = await readResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Login failed.");
            }

            if (!result.token) {
                throw new Error("The server did not return a login token.");
            }

            adminToken = result.token;
            sessionStorage.setItem("adminToken", adminToken);

            passwordInput.value = "";
            loginStatus.textContent = "";

            showDashboard();
            loadAllDashboardData();

        } catch (error) {
            loginStatus.textContent =
                error.message || "Unable to connect to the server.";
        }
    });
}

// =================================
// SIDEBAR NAVIGATION
// =================================

const navigationLinks = document.querySelectorAll(".sidebar nav a");

navigationLinks.forEach(link => {
    link.addEventListener("click", function () {
        navigationLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});

// =================================
// PROFILE MANAGEMENT
// =================================

const statusMessage = document.createElement("p");
statusMessage.id = "status-message";

if (profileForm) {
    profileForm.appendChild(statusMessage);
}

async function loadProfile() {
    if (!profileForm) return;

    try {
        const response = await apiFetch(`${API_URL}/profile`);

        if (!response.ok) {
            throw new Error("Could not load profile.");
        }

        const profile = await readResponse(response);

        ["name", "title", "education", "about", "email", "github", "linkedin"]
            .forEach(id => {
                const field = document.getElementById(id);
                if (field) field.value = profile[id] || "";
            });

        if (profile.profileImage && profilePreview) {
            profilePreview.src = `${API_BASE_URL}${profile.profileImage}`;
            profilePreview.style.display = "block";
        }

    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.style.color = "#ff7777";
    }
}

if (profileForm) {
    profileForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const profileData = {};

        ["name", "title", "education", "about", "email", "github", "linkedin"]
            .forEach(id => {
                profileData[id] =
                    document.getElementById(id)?.value.trim() || "";
            });

        if (!profileData.name) {
            statusMessage.textContent = "Please enter your name.";
            statusMessage.style.color = "#ff7777";
            return;
        }

        try {
            statusMessage.textContent = "Saving your profile...";

            const response = await apiFetch(`${API_URL}/profile`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(profileData)
            });

            const result = await readResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Profile update failed.");
            }

            statusMessage.textContent = "âœ“ Profile saved successfully!";
            statusMessage.style.color = "#d4b477";

        } catch (error) {
            statusMessage.textContent = error.message;
            statusMessage.style.color = "#ff7777";
        }
    });
}

// =================================
// SKILLS MANAGEMENT
// =================================

const skillInput = document.getElementById("skill-input");
const skillsList = document.getElementById("skills-list");
const skillStatus = document.getElementById("skill-status");

async function loadSkills() {
    if (!skillsList) return;

    try {
        const response = await apiFetch(`${API_URL}/skills`);

        if (!response.ok) throw new Error("Unable to load skills.");

        currentSkills = await readResponse(response);
        displaySkills();

    } catch (error) {
        if (skillStatus) skillStatus.textContent = error.message;
    }
}

function displaySkills() {
    if (!skillsList) return;

    skillsList.innerHTML = "";

    currentSkills.forEach((skill, index) => {
        const item = document.createElement("div");
        item.className = "skill-item";

        const name = document.createElement("span");
        name.textContent = skill;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            const updated = prompt("Edit skill:", skill);

            if (updated && updated.trim()) {
                updateSkill(index, updated.trim());
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            if (confirm("Delete this skill?")) {
                deleteSkill(index);
            }
        });

        item.append(name, editButton, deleteButton);
        skillsList.appendChild(item);
    });

    loadDashboardStats();
}

if (skillForm) {
    skillForm.addEventListener("submit", async event => {
        event.preventDefault();

        const skill = skillInput?.value.trim();
        if (!skill) return;

        try {
            const response = await apiFetch(`${API_URL}/skills`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ skill })
            });

            const result = await readResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Unable to add skill.");
            }

            currentSkills = result.skills;
            displaySkills();
            skillForm.reset();

            if (skillStatus) {
                skillStatus.textContent = "Skill added successfully!";
                skillStatus.style.color = "#d4b477";
            }

        } catch (error) {
            if (skillStatus) skillStatus.textContent = error.message;
        }
    });
}

async function updateSkill(index, skill) {
    try {
        const response = await apiFetch(`${API_URL}/skills/${index}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ skill })
        });

        const result = await readResponse(response);

        if (!response.ok) throw new Error(result.message || "Update failed.");

        currentSkills = result.skills;
        displaySkills();

        if (skillStatus) skillStatus.textContent = "Skill updated successfully!";

    } catch (error) {
        if (skillStatus) skillStatus.textContent = error.message;
    }
}

async function deleteSkill(index) {
    try {
        const response = await apiFetch(`${API_URL}/skills/${index}`, {
            method: "DELETE"
        });

        const result = await readResponse(response);

        if (!response.ok) throw new Error(result.message || "Delete failed.");

        currentSkills = result.skills;
        displaySkills();

        if (skillStatus) skillStatus.textContent = "Skill deleted successfully!";

    } catch (error) {
        if (skillStatus) skillStatus.textContent = error.message;
    }
}

// =================================
// PROJECT MANAGEMENT
// =================================

const projectTitle = document.getElementById("project-title");
const projectDescription = document.getElementById("project-description");
const projectsList = document.getElementById("projects-list");
const projectStatus = document.getElementById("project-status");

async function loadProjects() {
    if (!projectsList) return;

    try {
        const response = await apiFetch(`${API_URL}/projects`);

        if (!response.ok) throw new Error("Unable to load projects.");

        currentProjects = await readResponse(response);
        displayProjects();

    } catch (error) {
        if (projectStatus) projectStatus.textContent = error.message;
    }
}

function displayProjects() {
    if (!projectsList) return;

    projectsList.innerHTML = "";

    currentProjects.forEach((project, index) => {
        const card = document.createElement("div");
        card.className = "project-item";

        const heading = document.createElement("h3");
        heading.textContent = project.title;

        const description = document.createElement("p");
        description.textContent = project.description;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            const newTitle = prompt("Edit project title:", project.title);
            if (newTitle === null) return;

            const newDescription = prompt(
                "Edit project description:",
                project.description
            );

            if (newDescription === null) return;

            if (newTitle.trim() && newDescription.trim()) {
                updateProject(index, newTitle.trim(), newDescription.trim());
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            if (confirm("Delete this project?")) deleteProject(index);
        });

        card.append(heading, description, editButton, deleteButton);
        projectsList.appendChild(card);
    });

    loadDashboardStats();
}

if (projectForm) {
    projectForm.addEventListener("submit", async event => {
        event.preventDefault();

        const project = {
            title: projectTitle?.value.trim() || "",
            description: projectDescription?.value.trim() || ""
        };

        if (!project.title || !project.description) return;

        try {
            const response = await apiFetch(`${API_URL}/projects`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(project)
            });

            const result = await readResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Unable to add project.");
            }

            currentProjects = result.projects;
            displayProjects();
            projectForm.reset();

            if (projectStatus) {
                projectStatus.textContent = "Project added successfully!";
                projectStatus.style.color = "#d4b477";
            }

        } catch (error) {
            if (projectStatus) projectStatus.textContent = error.message;
        }
    });
}

async function updateProject(index, title, description) {
    try {
        const response = await apiFetch(`${API_URL}/projects/${index}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, description })
        });

        const result = await readResponse(response);

        if (!response.ok) throw new Error(result.message || "Update failed.");

        currentProjects = result.projects;
        displayProjects();

        if (projectStatus) projectStatus.textContent = "Project updated successfully!";

    } catch (error) {
        if (projectStatus) projectStatus.textContent = error.message;
    }
}

async function deleteProject(index) {
    try {
        const response = await apiFetch(`${API_URL}/projects/${index}`, {
            method: "DELETE"
        });

        const result = await readResponse(response);

        if (!response.ok) throw new Error(result.message || "Delete failed.");

        currentProjects = result.projects;
        displayProjects();

        if (projectStatus) projectStatus.textContent = "Project deleted successfully!";

    } catch (error) {
        if (projectStatus) projectStatus.textContent = error.message;
    }
}

// =================================
// ACHIEVEMENTS MANAGEMENT
// =================================

const achievementInput = document.getElementById("achievement-input");
const achievementsList = document.getElementById("achievements-list");
const achievementStatus = document.getElementById("achievement-status");

async function loadAchievements() {
    if (!achievementsList) return;

    try {
        const response = await apiFetch(`${API_URL}/achievements`);

        if (!response.ok) throw new Error("Unable to load achievements.");

        currentAchievements = await readResponse(response);
        displayAchievements();

    } catch (error) {
        if (achievementStatus) achievementStatus.textContent = error.message;
    }
}

function displayAchievements() {
    if (!achievementsList) return;

    achievementsList.innerHTML = "";

    currentAchievements.forEach((achievement, index) => {
        const card = document.createElement("div");
        card.className = "achievement-item";

        const name = document.createElement("p");
        name.textContent = achievement;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            const updated = prompt("Edit achievement:", achievement);

            if (updated && updated.trim()) {
                updateAchievement(index, updated.trim());
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            if (confirm("Delete this achievement?")) {
                deleteAchievement(index);
            }
        });

        card.append(name, editButton, deleteButton);
        achievementsList.appendChild(card);
    });

    loadDashboardStats();
}

if (achievementForm) {
    achievementForm.addEventListener("submit", async event => {
        event.preventDefault();

        const achievement = achievementInput?.value.trim();
        if (!achievement) return;

        try {
            const response = await apiFetch(`${API_URL}/achievements`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ achievement })
            });

            const result = await readResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Unable to add achievement.");
            }

            currentAchievements = result.achievements;
            displayAchievements();
            achievementForm.reset();

            if (achievementStatus) {
                achievementStatus.textContent = "Achievement added successfully!";
                achievementStatus.style.color = "#d4b477";
            }

        } catch (error) {
            if (achievementStatus) achievementStatus.textContent = error.message;
        }
    });
}

async function updateAchievement(index, achievement) {
    try {
        const response = await apiFetch(`${API_URL}/achievements/${index}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ achievement })
        });

        const result = await readResponse(response);

        if (!response.ok) throw new Error(result.message || "Update failed.");

        currentAchievements = result.achievements;
        displayAchievements();

        if (achievementStatus) {
            achievementStatus.textContent = "Achievement updated successfully!";
        }

    } catch (error) {
        if (achievementStatus) achievementStatus.textContent = error.message;
    }
}

async function deleteAchievement(index) {
    try {
        const response = await apiFetch(`${API_URL}/achievements/${index}`, {
            method: "DELETE"
        });

        const result = await readResponse(response);

        if (!response.ok) throw new Error(result.message || "Delete failed.");

        currentAchievements = result.achievements;
        displayAchievements();

        if (achievementStatus) {
            achievementStatus.textContent = "Achievement deleted successfully!";
        }

    } catch (error) {
        if (achievementStatus) achievementStatus.textContent = error.message;
    }
}

// =================================
// DASHBOARD STATISTICS
// =================================

async function loadDashboardStats() {
    try {
        const response = await apiFetch(`${API_URL}/portfolio`);

        if (!response.ok) {
            throw new Error("Unable to load dashboard statistics.");
        }

        const data = await readResponse(response);

        const counts = {
            "skills-count": data.skills || [],
            "projects-count": data.projects || [],
            "achievements-count": data.achievements || []
        };

        Object.entries(counts).forEach(([id, items]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = String(items.length).padStart(2, "0");
            }
        });

    } catch (error) {
        console.error("Dashboard statistics error:", error);
    }
}

// =================================
// PROFILE IMAGE PREVIEW
// =================================

if (profileImageInput && profilePreview) {
    profileImageInput.addEventListener("change", function () {
        const file = this.files[0];

        if (file) {
            profilePreview.src = URL.createObjectURL(file);
            profilePreview.style.display = "block";
        }
    });
}

// =================================
// PROFILE IMAGE UPLOAD
// =================================

if (uploadImageButton && profileImageInput) {
    uploadImageButton.addEventListener("click", async function () {
        const file = profileImageInput.files[0];

        if (!file) {
            if (imageStatus) imageStatus.textContent = "Please select an image first.";
            return;
        }

        if (!file.type.startsWith("image/")) {
            if (imageStatus) imageStatus.textContent = "Please select a valid image.";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            if (imageStatus) imageStatus.textContent = "Image must be smaller than 5 MB.";
            return;
        }

        const formData = new FormData();
        formData.append("profileImage", file);

        try {
            uploadImageButton.disabled = true;
            if (imageStatus) imageStatus.textContent = "Uploading image...";

            const response = await apiFetch(`${API_URL}/profile/upload`, {
                method: "POST",
                body: formData
            });

            const result = await readResponse(response);

            if (!response.ok) {
                throw new Error(result.message || "Image upload failed.");
            }

            if (profilePreview) {
                profilePreview.src = `${API_BASE_URL}${result.profileImage}`;
                profilePreview.style.display = "block";
            }

            if (imageStatus) {
                imageStatus.textContent = "Profile photo uploaded successfully!";
            }

        } catch (error) {
            if (imageStatus) imageStatus.textContent = error.message;
        } finally {
            uploadImageButton.disabled = false;
        }
    });
}

// =================================
// LOAD ALL DASHBOARD DATA
// =================================

function loadAllDashboardData() {
    loadProfile();
    loadSkills();
    loadProjects();
    loadAchievements();
    loadDashboardStats();
}

// =================================
// INITIAL PAGE CHECK
// =================================

if (adminToken) {
    showDashboard();
    loadAllDashboardData();
} else {
    showLogin();
}

