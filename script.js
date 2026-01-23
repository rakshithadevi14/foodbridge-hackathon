/* ===============================
   SESSION + TOGGLE + FORMS
================================ */

document.addEventListener("DOMContentLoaded", function () {

  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const userRole = localStorage.getItem("userRole");
  const page = window.location.pathname;

  /* 🔐 SAFE SESSION CHECK */
  const isAuthPage =
    page.includes("index.html") || page === "/" || page === "";

  if (!isLoggedIn && !isAuthPage) {
    window.location.href = "index.html";
    return;
  }

  /* ===============================
     AUTH TOGGLE (LOGIN / SIGNUP)
  ================================ */
  window.loginBtn = document.getElementById("loginBtn");
  window.signupBtn = document.getElementById("signupBtn");
  window.loginForm = document.getElementById("loginForm");
  window.signupForm = document.getElementById("signupForm");

  if (loginBtn && signupBtn && loginForm && signupForm) {
    loginBtn.addEventListener("click", showLogin);
    signupBtn.addEventListener("click", showSignup);
  }

  /* ===============================
     LOGIN
  ================================ */
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const role = localStorage.getItem("userRole");
      if (!role) {
        showModal("Please sign up first");
        return;
      }

      localStorage.setItem("isLoggedIn", "true");
      showModal("Login successful!");

      setTimeout(() => redirectByRole(role), 1000);
    });
  }

  /* ===============================
     SIGNUP
  ================================ */
  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const role = document.getElementById("role").value;
      if (!role) {
        showModal("Please select a role");
        return;
      }

      localStorage.setItem("userRole", role);
      showModal("Account created successfully! Please login.");

      setTimeout(() => {
        signupForm.reset();
        showLogin();
      }, 1200);
    });
  }

  /* ===============================
     DONOR FORM (RESTAURANT)
  ================================ */
  const donorForm = document.getElementById("donorForm");

  if (donorForm) {
    donorForm.addEventListener("submit", async function (e) {
      e.preventDefault();

      const restaurantName = document.getElementById("restaurantName").value.trim();
      const foodItem = document.getElementById("foodItem").value.trim();
      const quantity = Number(document.getElementById("quantity").value);
      const gst = document.getElementById("gstNumber").value.trim();
      const condition = document.getElementById("condition").value;
      const address = document.getElementById("address").value.trim();

      if (!restaurantName || !foodItem || !address || !condition) {
        showModal("All fields are required");
        return;
      }

      if (isNaN(quantity) || quantity < 3) {
        showModal("Minimum donation quantity is 3 kg");
        return;
      }

      if (!/^[0-9A-Z]{15}$/.test(gst)) {
        showModal("Invalid GST number");
        return;
      }

      try {
        const res = await fetch("http://localhost:5000/api/food/add", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            restaurantName,
            foodItem,
            quantity,
            gst,
            condition,
            address
          })
        });

        const data = await res.json();

        if (!res.ok) {
          showModal(data.message || "Submission failed");
          return;
        }

        showModal("🍱 Food donation submitted successfully!");
        donorForm.reset();

      } catch (err) {
        showModal("Backend not reachable. Is server running?");
      }
    });
  }
});

/* ===============================
   AUTH TOGGLE FUNCTIONS (GLOBAL)
================================ */
function showLogin() {
  if (!loginForm || !signupForm) return;

  loginForm.classList.remove("hidden");
  signupForm.classList.add("hidden");

  loginBtn.classList.add("active");
  signupBtn.classList.remove("active");
}

function showSignup() {
  if (!loginForm || !signupForm) return;

  signupForm.classList.remove("hidden");
  loginForm.classList.add("hidden");

  signupBtn.classList.add("active");
  loginBtn.classList.remove("active");
}

/* ===============================
   HELPERS (GLOBAL)
================================ */
function redirectByRole(role) {
  if (role === "donor") window.location.href = "donor.html";
  if (role === "ngo") window.location.href = "ngo.html";
  if (role === "compost") window.location.href = "compost.html";
}

function showModal(message) {
  const modal = document.getElementById("popupModal");
  const modalMessage = document.getElementById("modalMessage");
  if (!modal || !modalMessage) return;

  modalMessage.innerText = message;
  modal.classList.remove("hidden");
}

function closeModal() {
  const modal = document.getElementById("popupModal");
  if (modal) modal.classList.add("hidden");
}

function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}
