
const API_BASE_URL = "https://dynamic-portfolio-api-r20v.onrender.com";
const API_BASE_URL = "http://localhost:5000";

let adminToken = sessionStorage.getItem("adminToken");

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

    // Handle expired or invalid login tokens
    if (response.status === 401 && adminToken) {
        adminToken = null;
        sessionStorage.removeItem("adminToken");
        showLogin();
    }

    return response;
}

// =================================
// ADMIN LOGIN ELEMENTS
// =================================

const loginScreen = document.getElementById("admin-login-screen");
const loginForm = document.getElementById("admin-login-form");
const dashboard = document.querySelector(".dashboard");
const loginStatus = document.getElementById("login-status");

function showDashboard() {
    loginScreen.style.display = "none";
    dashboard.style.display = "block";
}

function showLogin() {
    loginScreen.style.display = "flex";
    dashboard.style.display = "none";
}

// =================================
// SIDEBAR NAVIGATION
// =================================

const navigationLinks = document.querySelectorAll(".sidebar nav a");

navigationLinks.forEach(link => {
    link.addEventListener("click", function () {
        navigationLinks.forEach(item => {
            item.classList.remove("active");
        });

        this.classList.add("active");
    });
});

// =================================
// PROFILE MANAGEMENT
// =================================

const profileForm = document.getElementById("profile-form");

const statusMessage = document.createElement("p");
statusMessage.id = "status-message";
statusMessage.style.marginTop = "15px";
statusMessage.style.fontSize = "14px";

profileForm.appendChild(statusMessage);

// Load profile
async function loadProfile() {
    try {
        const response = await apiFetch(`${API_URL}/profile`);

        if (!response.ok) {
            throw new Error("Could not load profile");
        }

        const profile = await response.json();

        document.getElementById("name").value = profile.name || "";
        document.getElementById("title").value = profile.title || "";
        document.getElementById("education").value = profile.education || "";
        document.getElementById("about").value = profile.about || "";
        document.getElementById("email").value = profile.email || "";
        document.getElementById("github").value = profile.github || "";
        document.getElementById("linkedin").value = profile.linkedin || "";

        if (profile.profileImage && profilePreview) {
            profilePreview.src = `${API_BASE_URL}${profile.profileImage}`;
            profilePreview.style.display = "block";
        }

    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.style.color = "#ff7777";
    }
}

// Save profile
profileForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const profileData = {
        name: document.getElementById("name").value.trim(),
        title: document.getElementById("title").value.trim(),
        education: document.getElementById("education").value.trim(),
        about: document.getElementById("about").value.trim(),
        email: document.getElementById("email").value.trim(),
        github: document.getElementById("github").value.trim(),
        linkedin: document.getElementById("linkedin").value.trim()
    };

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

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Profile update failed");
        }

        statusMessage.textContent = "✓ Profile saved successfully!";
        statusMessage.style.color = "#d4b477";

    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.style.color = "#ff7777";
    }
});

// =================================
// SKILLS MANAGEMENT
// =================================

const skillForm = document.getElementById("skill-form");
const skillInput = document.getElementById("skill-input");
const skillsList = document.getElementById("skills-list");
const skillStatus = document.getElementById("skill-status");

let currentSkills = [];

// Load skills
async function loadSkills() {
    try {
        const response = await apiFetch(`${API_URL}/skills`);

        if (!response.ok) {
            throw new Error("Unable to load skills");
        }

        currentSkills = await response.json();
        displaySkills();

    } catch (error) {
        skillStatus.textContent = error.message;
        skillStatus.style.color = "#ff7777";
    }
}

// Display skills
function displaySkills() {
    skillsList.innerHTML = "";

    currentSkills.forEach((skill, index) => {
        const item = document.createElement("div");
        item.className = "skill-item";

        const name = document.createElement("span");
        name.textContent = skill;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            const updatedSkill = prompt("Edit skill:", skill);

            if (updatedSkill && updatedSkill.trim()) {
                updateSkill(index, updatedSkill.trim());
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", () => {
            if (confirm("Are you sure you want to delete this skill?")) {
                deleteSkill(index);
            }
        });

        item.append(name, editButton, deleteButton);
        skillsList.appendChild(item);
    });

    loadDashboardStats();
}

// Add skill
skillForm.addEventListener("submit", async event => {
    event.preventDefault();

    const skill = skillInput.value.trim();

    if (!skill) return;

    try {
        const response = await apiFetch(`${API_URL}/skills`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ skill })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to add skill");
        }

        currentSkills = result.skills;
        displaySkills();

        skillInput.value = "";
        skillStatus.textContent = "Skill added successfully!";
        skillStatus.style.color = "#d4b477";

    } catch (error) {
        skillStatus.textContent = error.message;
        skillStatus.style.color = "#ff7777";
    }
});

// Update skill
async function updateSkill(index, skill) {
    try {
        const response = await apiFetch(`${API_URL}/skills/${index}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ skill })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update skill");
        }

        currentSkills = result.skills;
        displaySkills();

        skillStatus.textContent = "Skill updated successfully!";
        skillStatus.style.color = "#d4b477";

    } catch (error) {
        skillStatus.textContent = error.message;
        skillStatus.style.color = "#ff7777";
    }
}

// Delete skill
async function deleteSkill(index) {
    try {
        const response = await apiFetch(`${API_URL}/skills/${index}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete skill");
        }

        currentSkills = result.skills;
        displaySkills();

        skillStatus.textContent = "Skill deleted successfully!";
        skillStatus.style.color = "#d4b477";

    } catch (error) {
        skillStatus.textContent = error.message;
        skillStatus.style.color = "#ff7777";
    }
}

// =================================
// PROJECTS MANAGEMENT
// =================================

const projectForm = document.getElementById("project-form");
const projectTitle = document.getElementById("project-title");
const projectDescription = document.getElementById("project-description");
const projectsList = document.getElementById("projects-list");
const projectStatus = document.getElementById("project-status");

let currentProjects = [];

// Load projects
async function loadProjects() {
    try {
        const response = await apiFetch(`${API_URL}/projects`);

        if (!response.ok) {
            throw new Error("Unable to load projects");
        }

        currentProjects = await response.json();
        displayProjects();

    } catch (error) {
        projectStatus.textContent = error.message;
    }
}

// Display projects
function displayProjects() {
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
            if (confirm("Delete this project?")) {
                deleteProject(index);
            }
        });

        card.append(heading, description, editButton, deleteButton);
        projectsList.appendChild(card);
    });

    loadDashboardStats();
}

// Add project
projectForm.addEventListener("submit", async event => {
    event.preventDefault();

    const project = {
        title: projectTitle.value.trim(),
        description: projectDescription.value.trim()
    };

    try {
        const response = await apiFetch(`${API_URL}/projects`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(project)
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to add project");
        }

        currentProjects = result.projects;
        displayProjects();

        projectForm.reset();
        projectStatus.textContent = "Project added successfully!";
        projectStatus.style.color = "#d4b477";

    } catch (error) {
        projectStatus.textContent = error.message;
        projectStatus.style.color = "#ff7777";
    }
});

// Update project
async function updateProject(index, title, description) {
    try {
        const response = await apiFetch(`${API_URL}/projects/${index}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ title, description })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update project");
        }

        currentProjects = result.projects;
        displayProjects();

        projectStatus.textContent = "Project updated successfully!";
        projectStatus.style.color = "#d4b477";

    } catch (error) {
        projectStatus.textContent = error.message;
        projectStatus.style.color = "#ff7777";
    }
}

// Delete project
async function deleteProject(index) {
    try {
        const response = await apiFetch(`${API_URL}/projects/${index}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete project");
        }

        currentProjects = result.projects;
        displayProjects();

        projectStatus.textContent = "Project deleted successfully!";
        projectStatus.style.color = "#d4b477";

    } catch (error) {
        projectStatus.textContent = error.message;
        projectStatus.style.color = "#ff7777";
    }
}

// =================================
// ACHIEVEMENTS MANAGEMENT
// =================================

const achievementForm = document.getElementById("achievement-form");
const achievementInput = document.getElementById("achievement-input");
const achievementsList = document.getElementById("achievements-list");
const achievementStatus = document.getElementById("achievement-status");

let currentAchievements = [];

// Load achievements
async function loadAchievements() {
    try {
        const response = await apiFetch(`${API_URL}/achievements`);

        if (!response.ok) {
            throw new Error("Unable to load achievements");
        }

        currentAchievements = await response.json();
        displayAchievements();

    } catch (error) {
        achievementStatus.textContent = error.message;
    }
}

// Display achievements
function displayAchievements() {
    achievementsList.innerHTML = "";

    currentAchievements.forEach((achievement, index) => {
        const card = document.createElement("div");
        card.className = "achievement-item";

        const name = document.createElement("p");
        name.textContent = achievement;

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";

        editButton.addEventListener("click", () => {
            const updatedAchievement = prompt(
                "Edit achievement:",
                achievement
            );

            if (updatedAchievement && updatedAchievement.trim()) {
                updateAchievement(index, updatedAchievement.trim());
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

// Add achievement
achievementForm.addEventListener("submit", async event => {
    event.preventDefault();

    const achievement = achievementInput.value.trim();

    if (!achievement) return;

    try {
        const response = await apiFetch(`${API_URL}/achievements`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ achievement })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to add achievement");
        }

        currentAchievements = result.achievements;
        displayAchievements();

        achievementForm.reset();

        achievementStatus.textContent = "Achievement added successfully!";
        achievementStatus.style.color = "#d4b477";

    } catch (error) {
        achievementStatus.textContent = error.message;
        achievementStatus.style.color = "#ff7777";
    }
});

// Update achievement
async function updateAchievement(index, achievement) {
    try {
        const response = await apiFetch(`${API_URL}/achievements/${index}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ achievement })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to update achievement");
        }

        currentAchievements = result.achievements;
        displayAchievements();

        achievementStatus.textContent = "Achievement updated successfully!";
        achievementStatus.style.color = "#d4b477";

    } catch (error) {
        achievementStatus.textContent = error.message;
        achievementStatus.style.color = "#ff7777";
    }
}

// Delete achievement
async function deleteAchievement(index) {
    try {
        const response = await apiFetch(`${API_URL}/achievements/${index}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Unable to delete achievement");
        }

        currentAchievements = result.achievements;
        displayAchievements();

        achievementStatus.textContent = "Achievement deleted successfully!";
        achievementStatus.style.color = "#d4b477";

    } catch (error) {
        achievementStatus.textContent = error.message;
        achievementStatus.style.color = "#ff7777";
    }
}

// =================================
// DASHBOARD STATISTICS
// =================================

async function loadDashboardStats() {
    try {
        const response = await apiFetch(`${API_URL}/portfolio`);

        if (!response.ok) {
            throw new Error("Unable to load dashboard statistics");
        }

        const data = await response.json();

        document.getElementById("skills-count").textContent =
            String((data.skills || []).length).padStart(2, "0");

        document.getElementById("projects-count").textContent =
            String((data.projects || []).length).padStart(2, "0");

        document.getElementById("achievements-count").textContent =
            String((data.achievements || []).length).padStart(2, "0");

    } catch (error) {
        console.error("Dashboard statistics error:", error);
    }
}

// =================================
// PROFILE IMAGE PREVIEW
// =================================

const profileImageInput = document.getElementById("profile-image");
const profilePreview = document.getElementById("profile-preview");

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

const uploadImageButton = document.getElementById("upload-image-btn");
const imageStatus = document.getElementById("image-status");

if (uploadImageButton && profileImageInput) {
    uploadImageButton.addEventListener("click", async function () {
        const file = profileImageInput.files[0];

        if (!file) {
            imageStatus.textContent = "Please select an image first.";
            return;
        }

        if (!file.type.startsWith("image/")) {
            imageStatus.textContent = "Please select a valid image.";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            imageStatus.textContent = "Image must be smaller than 5 MB.";
            return;
        }

        const formData = new FormData();
        formData.append("profileImage", file);

        try {
            uploadImageButton.disabled = true;
            imageStatus.textContent = "Uploading image...";

            const response = await apiFetch(`${API_URL}/profile/upload`, {
                method: "POST",
                body: formData
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Image upload failed");
            }

            profilePreview.src = `${API_BASE_URL}${result.profileImage}`;
            profilePreview.style.display = "block";

            imageStatus.textContent = "Profile photo uploaded successfully!";

        } catch (error) {
            imageStatus.textContent = error.message;
        } finally {
            uploadImageButton.disabled = false;
        }
    });
}

// =================================
// ADMIN LOGIN
// =================================

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const password = document.getElementById("admin-password").value;

    try {
        loginStatus.textContent = "Verifying password...";

        const response = await fetch(`${API_URL}/admin/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ password })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Login failed.");
        }

        adminToken = result.token;
        sessionStorage.setItem("adminToken", adminToken);

        document.getElementById("admin-password").value = "";
        loginStatus.textContent = "";

        showDashboard();
        loadAllDashboardData();

    } catch (error) {
        loginStatus.textContent = error.message;
    }
});

// Load all dashboard data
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
