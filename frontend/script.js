
const API_URL = "https://dynamic-portfolio-api-r20v.onrender.com/api";
const API_BASE_URL = "http://localhost:5000";

// Default portfolio content
const skills = [
    "C Programming - Beginner",
    "Python - Beginner"
];

const projects = [
    {
        title: "Voyara",
        description: "A travel planning and discovery platform."
    },
    {
        title: "Personal Portfolio",
        description: "A dynamic personal portfolio website."
    },
    {
        title: "Creative Project",
        description: "An innovative project built using technology."
    }
];

const achievements = [
    "Completed Web Development Basics",
    "Built Personal Projects",
    "Learning Full Stack Development"
];

// Display portfolio cards
function displayCards(containerId, items, type) {
    const container = document.getElementById(containerId);

    if (!container) return;

    container.innerHTML = "";

    items.forEach(item => {
        const card = document.createElement("div");
        card.className = "card";

        if (type === "project") {
            const heading = document.createElement("h3");
            heading.textContent = item.title;

            const description = document.createElement("p");
            description.textContent = item.description;

            card.appendChild(heading);
            card.appendChild(description);
        } else {
            card.textContent = item;
        }

        container.appendChild(card);
    });
}

// Display default content
displayCards("skills-container", skills, "skill");
displayCards("projects-container", projects, "project");
displayCards("achievements-container", achievements, "achievement");

// Load profile from backend
async function loadPublicProfile() {
    try {
        const response = await fetch(`${API_URL}/profile`);

        if (!response.ok) {
            throw new Error("Unable to load profile");
        }

        const profile = await response.json();

        // Update navigation name
        const brand = document.querySelector("header nav h2");

        if (brand) {
            brand.textContent = profile.name + ".";
        }

        // Display uploaded photo INSIDE the profile frame
        const profileFrame = document.querySelector(".profile-frame");

        if (profileFrame && profile.profileImage) {

            // Remove any previously misplaced photo
            document.querySelectorAll(
                ".hero-visual > .uploaded-profile-photo"
            ).forEach(photo => photo.remove());

            let profilePhoto = profileFrame.querySelector(
                ".uploaded-profile-photo"
            );

            if (!profilePhoto) {
                profilePhoto = document.createElement("img");
                profilePhoto.className = "uploaded-profile-photo";
                profilePhoto.alt = profile.name + " profile photo";
                profileFrame.prepend(profilePhoto);
            }

            profilePhoto.src =
                `${API_BASE_URL}${profile.profileImage}`;

            profilePhoto.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                object-fit: cover;
                object-position: center;
                z-index: 0;
            `;

            profileFrame.style.position = "relative";
            profileFrame.style.overflow = "hidden";
            profileFrame.style.isolation = "isolate";

            // Keep frame text above the photo
            profileFrame.querySelectorAll(
                ":scope > *:not(.uploaded-profile-photo)"
            ).forEach(element => {
                element.style.position = "relative";
                element.style.zIndex = "3";
            });
        }

        // Update profile name
        const profileName = document.querySelector(
            ".profile-caption h3"
        );

        if (profileName) {
            profileName.textContent = profile.name + ".";
        }

        // Update professional title
        const title = document.querySelector(".floating-note strong");

        if (title) {
            title.textContent = profile.title;
        }

        // Update hero description
        const heroDescription = document.querySelector(
            ".hero-description"
        );

        if (heroDescription) {
            heroDescription.textContent = profile.about;
        }

        // Update About section
        const aboutEducation = document.getElementById("about-education");
        const aboutDescription = document.getElementById("about-description");

        if (aboutEducation) {
            aboutEducation.textContent = profile.education;
        }

        if (aboutDescription) {
            aboutDescription.textContent = profile.about;
        }

        // Update contact email
        const contactSection = document.getElementById("contact");

        if (contactSection) {
            const emailParagraph = contactSection.querySelector("p");

            if (emailParagraph) {
                emailParagraph.textContent =
                    "Email: " + (profile.email || "Email not added yet");
            }
        }

        // Update social links
        const socialLinks = document.querySelectorAll(".hero-socials a");

        if (socialLinks.length >= 2) {
            socialLinks[0].href = profile.github || "#";
            socialLinks[1].href = profile.linkedin || "#";
        }

        console.log("Public profile loaded successfully!");

    } catch (error) {
        console.error("Profile loading error:", error);
    }
}

// Load public profile
loadPublicProfile();


// =================================
// LOAD DYNAMIC PORTFOLIO CONTENT
// =================================

async function loadPortfolioContent() {
    try {
        const response = await fetch(`${API_URL}/portfolio`);

        if (!response.ok) {
            throw new Error("Unable to load portfolio content");
        }

        const data = await response.json();

        // Display skills
        displayCards(
            "skills-container",
            data.skills || [],
            "skill"
        );

        // Display projects
        displayCards(
            "projects-container",
            data.projects || [],
            "project"
        );

        // Display achievements
        displayCards(
            "achievements-container",
            data.achievements || [],
            "achievement"
        );

        console.log("Portfolio content updated successfully!");

    } catch (error) {
        console.error("Portfolio content error:", error);
    }
}

// Load all dynamic content
loadPortfolioContent();
