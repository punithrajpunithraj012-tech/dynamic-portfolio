
const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const crypto = require("crypto");
require("dotenv").config();

const uploadsDir = path.join(__dirname, "uploads");
fs.mkdirSync(uploadsDir, { recursive: true });

// =================================
// PROFILE IMAGE UPLOAD CONFIGURATION
// =================================

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir);
    },
    filename: function (req, file, cb) {
        const uniqueName = Date.now() + path.extname(file.originalname);
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: function (req, file, cb) {
        if (file.mimetype.startsWith("image/")) {
            cb(null, true);
        } else {
            cb(new Error("Only image files are allowed"));
        }
    }
});

const app = express();
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
const PORT = process.env.PORT || 5000;

const DATA_FILE = path.join(__dirname, "data.json");

app.use(cors());
app.use(express.json());
// =================================
// ADMIN AUTHENTICATION
// =================================

const adminTokens = new Map();

function requireAdmin(req, res, next) {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7)
        : "";

    const expiresAt = adminTokens.get(token);

    if (!token || !expiresAt || expiresAt < Date.now()) {
        adminTokens.delete(token);

        return res.status(401).json({
            message: "Please log in to access this action."
        });
    }

    next();
}

// Protect every API write request.
// Public GET requests remain accessible.
app.use("/api", (req, res, next) => {
    const isWriteRequest = ["POST", "PUT", "DELETE", "PATCH"]
        .includes(req.method);

    if (!isWriteRequest || req.path === "/admin/login") {
        return next();
    }

    requireAdmin(req, res, next);
});

// Admin login endpoint
app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
        return res.status(500).json({
            message: "Admin password is not configured on the server."
        });
    }

    if (typeof password !== "string" || password !== adminPassword) {
        return res.status(401).json({
            message: "Incorrect password."
        });
    }

    const token = crypto.randomBytes(32).toString("hex");

    // Login expires after 8 hours
    adminTokens.set(token, Date.now() + 8 * 60 * 60 * 1000);

    res.json({
        message: "Login successful.",
        token
    });
});

// Read portfolio data
function readData() {
    const fileContent = fs.readFileSync(DATA_FILE, "utf8");
    return JSON.parse(fileContent);
}

// Save portfolio data
function saveData(data) {
    fs.writeFileSync(
        DATA_FILE,
        JSON.stringify(data, null, 2),
        "utf8"
    );
}

// Welcome route
app.get("/", (req, res) => {
    res.json({
        message: "Punith Raj Portfolio API is running!"
    });
});

// Get complete portfolio data
app.get("/api/portfolio", (req, res) => {
    try {
        const data = readData();
        res.json(data);
    } catch (error) {
        res.status(500).json({
            message: "Unable to read portfolio data"
        });
    }
});

// Get profile information
app.get("/api/profile", (req, res) => {
    try {
        const data = readData();
        res.json(data.profile);
    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve profile"
        });
    }
});

// Update profile information
app.put("/api/profile", (req, res) => {
    try {
        const allowedFields = [
            "name",
            "title",
            "education",
            "about",
            "email",
            "github",
            "linkedin",
            "profileImage"
        ];

        const updates = req.body;

        if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
            return res.status(400).json({
                message: "Invalid profile data"
            });
        }

        const invalidFields = Object.keys(updates).filter(
            field => !allowedFields.includes(field)
        );

        if (invalidFields.length > 0) {
            return res.status(400).json({
                message: "Invalid fields",
                fields: invalidFields
            });
        }

        if (
            typeof updates.name !== "undefined" &&
            !updates.name.trim()
        ) {
            return res.status(400).json({
                message: "Name cannot be empty"
            });
        }

        const data = readData();

        data.profile = {
            ...data.profile,
            ...updates
        };

        saveData(data);

        res.json({
            message: "Profile updated successfully!",
            profile: data.profile
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update profile"
        });
    }
});
// =================================
// UPLOAD PROFILE IMAGE
// =================================

app.post("/api/profile/upload", upload.single("profileImage"), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select an image"
            });
        }

        const data = readData();

        data.profile.profileImage = `/uploads/${req.file.filename}`;

        saveData(data);

        res.json({
            message: "Profile image uploaded successfully!",
            profileImage: data.profile.profileImage
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to upload profile image"
        });
    }
});
// GET all skills
app.get("/api/skills", (req, res) => {
    const data = readData();
    res.json(data.skills);
});

// ADD a new skill
app.post("/api/skills", (req, res) => {
    const { skill } = req.body;

    if (typeof skill !== "string" || !skill.trim()) {
        return res.status(400).json({
            message: "Please enter a valid skill"
        });
    }

    const data = readData();
    data.skills.push(skill.trim());
    saveData(data);

    res.status(201).json({
        message: "Skill added successfully",
        skills: data.skills
    });
});

// UPDATE a skill
app.put("/api/skills/:index", (req, res) => {
    const index = Number(req.params.index);
    const { skill } = req.body;
    const data = readData();

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= data.skills.length
    ) {
        return res.status(404).json({
            message: "Skill not found"
        });
    }

    if (typeof skill !== "string" || !skill.trim()) {
        return res.status(400).json({
            message: "Please enter a valid skill"
        });
    }

    data.skills[index] = skill.trim();
    saveData(data);

    res.json({
        message: "Skill updated successfully",
        skills: data.skills
    });
});

// DELETE a skill
app.delete("/api/skills/:index", (req, res) => {
    const index = Number(req.params.index);
    const data = readData();

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= data.skills.length
    ) {
        return res.status(404).json({
            message: "Skill not found"
        });
    }

    data.skills.splice(index, 1);
    saveData(data);

    res.json({
        message: "Skill deleted successfully",
        skills: data.skills
    });
});
// ===============================
// PROJECTS MANAGEMENT API
// ===============================

// GET all projects
app.get("/api/projects", (req, res) => {
    const data = readData();
    res.json(data.projects);
});

// ADD a project
app.post("/api/projects", (req, res) => {
    const { title, description } = req.body;

    if (
        typeof title !== "string" || !title.trim() ||
        typeof description !== "string" || !description.trim()
    ) {
        return res.status(400).json({
            message: "Please enter a project title and description"
        });
    }

    const data = readData();

    const newProject = {
        title: title.trim(),
        description: description.trim()
    };

    data.projects.push(newProject);
    saveData(data);

    res.status(201).json({
        message: "Project added successfully",
        projects: data.projects
    });
});

// UPDATE a project
app.put("/api/projects/:index", (req, res) => {
    const index = Number(req.params.index);
    const { title, description } = req.body;
    const data = readData();

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= data.projects.length
    ) {
        return res.status(404).json({
            message: "Project not found"
        });
    }

    if (
        typeof title !== "string" || !title.trim() ||
        typeof description !== "string" || !description.trim()
    ) {
        return res.status(400).json({
            message: "Please enter a valid title and description"
        });
    }

    data.projects[index] = {
        title: title.trim(),
        description: description.trim()
    };

    saveData(data);

    res.json({
        message: "Project updated successfully",
        projects: data.projects
    });
});

// DELETE a project
app.delete("/api/projects/:index", (req, res) => {
    const index = Number(req.params.index);
    const data = readData();

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= data.projects.length
    ) {
        return res.status(404).json({
            message: "Project not found"
        });
    }

    data.projects.splice(index, 1);
    saveData(data);

    res.json({
        message: "Project deleted successfully",
        projects: data.projects
    });
});
// ===============================
// ACHIEVEMENTS MANAGEMENT API
// ===============================

// GET all achievements
app.get("/api/achievements", (req, res) => {
    const data = readData();
    res.json(data.achievements);
});

// ADD achievement
app.post("/api/achievements", (req, res) => {
    const { achievement } = req.body;

    if (
        typeof achievement !== "string" ||
        !achievement.trim()
    ) {
        return res.status(400).json({
            message: "Please enter a valid achievement"
        });
    }

    const data = readData();
    data.achievements.push(achievement.trim());
    saveData(data);

    res.status(201).json({
        message: "Achievement added successfully",
        achievements: data.achievements
    });
});

// UPDATE achievement
app.put("/api/achievements/:index", (req, res) => {
    const index = Number(req.params.index);
    const { achievement } = req.body;
    const data = readData();

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= data.achievements.length
    ) {
        return res.status(404).json({
            message: "Achievement not found"
        });
    }

    if (
        typeof achievement !== "string" ||
        !achievement.trim()
    ) {
        return res.status(400).json({
            message: "Please enter a valid achievement"
        });
    }

    data.achievements[index] = achievement.trim();
    saveData(data);

    res.json({
        message: "Achievement updated successfully",
        achievements: data.achievements
    });
});

// DELETE achievement
app.delete("/api/achievements/:index", (req, res) => {
    const index = Number(req.params.index);
    const data = readData();

    if (
        !Number.isInteger(index) ||
        index < 0 ||
        index >= data.achievements.length
    ) {
        return res.status(404).json({
            message: "Achievement not found"
        });
    }

    data.achievements.splice(index, 1);
    saveData(data);

    res.json({
        message: "Achievement deleted successfully",
        achievements: data.achievements
    });
});
// Start server
app.listen(PORT, () => {
    console.log(`Portfolio API running at http://localhost:${PORT}`);
});

