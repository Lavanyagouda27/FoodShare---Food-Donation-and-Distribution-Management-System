
const FoodShare = {
    get(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch {
            return [];
        }
    },

    save(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    },

    currentUser() {
        try {
            return JSON.parse(localStorage.getItem("foodshare_user") || "null");
        } catch {
            return null;
        }
    },

    requireLogin() {
        if (!this.currentUser()) {
            window.location.href = "login.html";
            return false;
        }
        return true;
    },

    logout() {
        localStorage.removeItem("foodshare_user");
        window.location.href = "index.html";
    },

    message(form, message) {
        const output = form.querySelector(".form-message");
        if (output) {
            output.textContent = message;
            output.classList.add("show");
        }
    }
};

// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;
        const role = document.getElementById("role").value;

        if (password.length < 8) {
            FoodShare.message(this, "Password must contain at least 8 characters.");
            return;
        }

        const users = FoodShare.get("foodshare_users");

        if (users.some(user => user.email === email)) {
            FoodShare.message(this, "An account with this email already exists.");
            return;
        }

        users.push({ name, email, password, role });
        FoodShare.save("foodshare_users", users);

        FoodShare.message(this, "Account created successfully. You can now log in.");
        registerForm.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1200);
    });
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        const user = FoodShare.get("foodshare_users").find(
            item => item.email === email && item.password === password
        );

        if (!user) {
            FoodShare.message(this, "Invalid email or password. Please register first.");
            return;
        }

        localStorage.setItem("foodshare_user", JSON.stringify({
            name: user.name,
            email: user.email,
            role: user.role
        }));

        window.location.href = user.role === "admin"
            ? "admin_dashboard.html"
            : "dashboard.html";
    });
}

// DONATION
const donationForm = document.getElementById("donationForm");

if (donationForm) {
    donationForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!FoodShare.requireLogin()) return;

        const user = FoodShare.currentUser();

        const donation = {
            id: Date.now(),
            food: document.getElementById("foodName").value.trim(),
            category: document.getElementById("category").value,
            quantity: document.getElementById("quantity").value,
            location: document.getElementById("location").value.trim(),
            expiry: document.getElementById("expiry").value,
            description: document.getElementById("description").value.trim(),
            donor: user.name,
            email: user.email,
            status: "Available",
            date: new Date().toLocaleDateString()
        };

        const donations = FoodShare.get("foodshare_donations");
        donations.unshift(donation);
        FoodShare.save("foodshare_donations", donations);

        FoodShare.message(this, "Your food donation has been added successfully.");
        donationForm.reset();
    });
}

// FOOD REQUEST
const requestForm = document.getElementById("requestForm");

if (requestForm) {
    requestForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!FoodShare.requireLogin()) return;

        const user = FoodShare.currentUser();

        const request = {
            id: Date.now(),
            foodId: document.getElementById("foodId").value,
            quantity: document.getElementById("requestQuantity").value,
            reason: document.getElementById("reason").value.trim(),
            requester: user.name,
            email: user.email,
            status: "Pending",
            date: new Date().toLocaleDateString()
        };

        const requests = FoodShare.get("foodshare_requests");
        requests.unshift(request);
        FoodShare.save("foodshare_requests", requests);

        FoodShare.message(this, "Your food request has been submitted.");
        requestForm.reset();
    });
}

// VOLUNTEER
const volunteerForm = document.getElementById("volunteerForm");

if (volunteerForm) {
    volunteerForm.addEventListener("submit", function (event) {
        event.preventDefault();

        if (!FoodShare.requireLogin()) return;

        const user = FoodShare.currentUser();

        const application = {
            name: user.name,
            email: user.email,
            phone: document.getElementById("phone").value.trim(),
            availability: document.getElementById("availability").value,
            date: new Date().toLocaleDateString()
        };

        const volunteers = FoodShare.get("foodshare_volunteers");
        volunteers.push(application);
        FoodShare.save("foodshare_volunteers", volunteers);

        FoodShare.message(this, "Thank you for volunteering with FoodShare!");
        volunteerForm.reset();
    });
}

// CONTACT
const contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const messages = FoodShare.get("foodshare_messages");

        messages.push({
            name: document.getElementById("contactName").value.trim(),
            email: document.getElementById("contactEmail").value.trim(),
            message: document.getElementById("contactMessage").value.trim(),
            date: new Date().toLocaleDateString()
        });

        FoodShare.save("foodshare_messages", messages);

        FoodShare.message(this, "Thank you. Your message has been saved in this browser demo.");
        contactForm.reset();
    });
}

// FOOD LISTING
const foodList = document.getElementById("foodList");

if (foodList) {
    const donations = FoodShare.get("foodshare_donations");

    if (donations.length === 0) {
        foodList.innerHTML = '<div class="empty-state">No food donations have been listed yet. Please check again later.</div>';
    } else {
        foodList.innerHTML = donations.map(item => `
            <article class="food-result-card">
                <span class="status">${escapeHTML(item.status)}</span>
                <h3>${escapeHTML(item.food)}</h3>
                <p>Category: ${escapeHTML(item.category)}</p>
                <p>Quantity: ${escapeHTML(item.quantity)}</p>
                <p>Location: ${escapeHTML(item.location)}</p>
                <p>Best before: ${escapeHTML(item.expiry)}</p>
                <p>Donated by: ${escapeHTML(item.donor)}</p>
                <a class="button button-primary" href="request_food.html?food=${encodeURIComponent(item.id)}">Request this food</a>
            </article>
        `).join("");
    }
}

// MY DONATIONS
const myDonationList = document.getElementById("myDonationList");

if (myDonationList) {
    if (!FoodShare.requireLogin()) {
        // Redirect is handled by requireLogin.
    } else {
        const user = FoodShare.currentUser();
        const donations = FoodShare.get("foodshare_donations")
            .filter(item => item.email === user.email);

        myDonationList.innerHTML = donations.length
            ? donations.map(item => `
                <tr>
                    <td>${escapeHTML(item.food)}</td>
                    <td>${escapeHTML(item.quantity)}</td>
                    <td>${escapeHTML(item.date)}</td>
                    <td><span class="status">${escapeHTML(item.status)}</span></td>
                </tr>
            `).join("")
            : '<tr><td colspan="4">You have not added any donations yet.</td></tr>';
    }
}

// DASHBOARD
const dashboardName = document.getElementById("dashboardName");

if (dashboardName) {
    const user = FoodShare.currentUser();

    if (!user) {
        window.location.href = "login.html";
    } else {
        dashboardName.textContent = user.name;

        const donations = FoodShare.get("foodshare_donations")
            .filter(item => item.email === user.email);

        const requests = FoodShare.get("foodshare_requests")
            .filter(item => item.email === user.email);

        document.getElementById("donationCount").textContent = donations.length;
        document.getElementById("requestCount").textContent = requests.length;
    }
}

// ADMIN DASHBOARD - DEMO ROLE CHECK
const adminDashboard = document.getElementById("adminDashboard");

if (adminDashboard) {
    const user = FoodShare.currentUser();

    if (!user || user.role !== "admin") {
        alert("Administrator access is required.");
        window.location.href = "login.html";
    } else {
        document.getElementById("adminDonationCount").textContent =
            FoodShare.get("foodshare_donations").length;

        document.getElementById("adminRequestCount").textContent =
            FoodShare.get("foodshare_requests").length;

        document.getElementById("adminVolunteerCount").textContent =
            FoodShare.get("foodshare_volunteers").length;
    }
}

// SAFE HTML OUTPUT
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// REQUEST PAGE - READ FOOD ID FROM URL
const foodIdInput = document.getElementById("foodId");

if (foodIdInput) {
    const selectedFood = new URLSearchParams(window.location.search).get("food");
    if (selectedFood) foodIdInput.value = selectedFood;
}
