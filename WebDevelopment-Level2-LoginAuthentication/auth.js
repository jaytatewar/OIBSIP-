
const USERS_KEY = "securelogin_users";
const SESSION_KEY = "securelogin_session";

// Get registered users from Local Storage
function getUsers() {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
}

// Convert password into SHA-256 hash
async function hashPassword(password) {
    const data = new TextEncoder().encode(password);
    const hash = await crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(hash))
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Display message
function showMessage(message, success = false) {
    const messageBox = document.getElementById("message");

    if (messageBox) {
        messageBox.textContent = message;
        messageBox.style.color = success ? "green" : "red";
    }
}

// Registration
const registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim().toLowerCase();
        const password = document.getElementById("password").value;

        if (!username || !email || !password) {
            showMessage("Please fill in all fields.");
            return;
        }

        if (password.length < 8 || !/[0-9]/.test(password)) {
            showMessage("Password must have at least 8 characters and 1 number.");
            return;
        }

        const users = getUsers();

       const existingUser = users.find(function(user) {
    return user.email === email ||
           user.username.toLowerCase() === username.toLowerCase();
});

        if (existingUser) {
            showMessage("This email is already registered.");
            return;
        }

        try {
            const hashedPassword = await hashPassword(password);

            const newUser = {
                username: username,
                email: email,
                password: hashedPassword
            };

            users.push(newUser);

            localStorage.setItem(USERS_KEY, JSON.stringify(users));

            showMessage("Registration successful! Please login.", true);

            registerForm.reset();

            setTimeout(function() {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {
            showMessage("Registration could not be completed.");
        }
    });
}

// Login
const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        if (!email || !password) {
            showMessage("Please fill in all fields.");
            return;
        }

        try {
            const users = getUsers();
            const hashedPassword = await hashPassword(password);

            const user = users.find(function(item) {
                return item.email === email &&
                       item.password === hashedPassword;
            });

            if (!user) {
                showMessage("Invalid email or password.");
                return;
            }

            // Create login session
            localStorage.setItem(SESSION_KEY, JSON.stringify({
                email: user.email,
                username: user.username
            }));

            window.location.href = "dashboard.html";

        } catch (error) {
            showMessage("Login could not be completed.");
        }
    });
}

// Protect dashboard page
const userName = document.getElementById("userName");

if (userName) {
    const session = localStorage.getItem(SESSION_KEY);

    if (!session) {
        window.location.replace("login.html");
    } else {
        try {
            const loggedInUser = JSON.parse(session);
            userName.textContent = loggedInUser.username;
        } catch (error) {
            localStorage.removeItem(SESSION_KEY);
            window.location.replace("login.html");
        }
    }
}

// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", function() {
        localStorage.removeItem(SESSION_KEY);
        window.location.replace("login.html");
    });
}
