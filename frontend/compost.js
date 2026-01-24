const compostList = document.getElementById("compostList");
const emptyState = document.getElementById("emptyState");

// 🔗 SOCKET CONNECTION
const socket = io("http://localhost:5000");

// 🟢 LOAD EXISTING COMPOST FOOD
async function loadCompostFood() {
  try {
    const res = await fetch("http://localhost:5000/api/food/compost");
    const data = await res.json();
    renderCompost(data);
  } catch (err) {
    console.error("Failed to load compost food", err);
  }
}

// 🟢 RENDER UI
function renderCompost(foodItems) {
  compostList.innerHTML = "";

  if (foodItems.length === 0) {
    emptyState.style.display = "block";
    return;
  }

  emptyState.style.display = "none";

  foodItems.forEach(food => {
    const card = document.createElement("div");
    card.className = "food-card non-edible";

    card.innerHTML = `
      <h3>${food.foodItem}</h3>
      <p><b>Restaurant:</b> ${food.restaurantName}</p>
      <p><b>Quantity:</b> ${food.quantity} kg</p>
      <p><b>Address:</b> ${food.address}</p>
      <button onclick="collectWaste('${food._id}')">
        Collect Waste
      </button>
    `;

    compostList.appendChild(card);
  });
}

// 🟢 COLLECT WASTE
async function collectWaste(id) {
  try {
    await fetch(`http://localhost:5000/api/food/claim/${id}`, {
      method: "PUT"
    });
  } catch (err) {
    console.error("Failed to collect waste", err);
  }
}

// 🔥 REAL‑TIME: NEW COMPOST FOOD
socket.on("foodAdded", (food) => {
  if (food.target === "compost" && food.status === "available") {
    loadCompostFood();
  }
});

// 🔥 REAL‑TIME: FOOD COLLECTED / UPDATED
socket.on("foodUpdated", () => {
  loadCompostFood();
});

// 🚀 INITIAL LOAD
loadCompostFood();
