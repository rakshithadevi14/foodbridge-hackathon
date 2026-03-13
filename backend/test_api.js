const API_URL = "http://localhost:5001/api";

// Color codes for console output
const colors = {
    reset: "\x1b[0m",
    green: "\x1b[32m",
    red: "\x1b[31m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    cyan: "\x1b[36m"
};

const log = (msg, color = colors.reset) => console.log(`${color}${msg}${colors.reset}`);

async function testBackend() {
    log("\n🚀 Starting Backend API Test Sequence...\n", colors.cyan);

    let restaurantToken = "";
    let ngoToken = "";
    let foodId = "";

    // ---------------------------------------------------------
    // 1. Register Restaurant
    // ---------------------------------------------------------
    log("1️⃣  Testing Restaurant Registration...", colors.blue);
    const restEmail = `test_rest_${Date.now()}@example.com`;
    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test Restaurant",
                email: restEmail,
                password: "password123",
                role: "restaurant",
                gstNumber: "GST999"
            })
        });
        const data = await res.json();

        if (res.ok) log("   ✅ Registration Successful", colors.green);
        else log(`   ❌ Registration Failed: ${data.message}`, colors.red);

    } catch (e) {
        log(`   ❌ Error: ${e.message}`, colors.red);
    }

    // ---------------------------------------------------------
    // 2. Login Restaurant
    // ---------------------------------------------------------
    log("\n2️⃣  Testing Restaurant Login...", colors.blue);
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: restEmail,
                password: "password123"
            })
        });
        const data = await res.json();

        if (res.ok && data.token) {
            restaurantToken = data.token;
            log("   ✅ Login Successful (Token received)", colors.green);
        } else {
            log(`   ❌ Login Failed: ${data.message}`, colors.red);
            return; // Stop if login fails
        }
    } catch (e) {
        log(`   ❌ Error: ${e.message}`, colors.red);
        return;
    }

    // ---------------------------------------------------------
    // 3. Donate Food
    // ---------------------------------------------------------
    log("\n3️⃣  Testing Food Donation...", colors.blue);
    try {
        const res = await fetch(`${API_URL}/food`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${restaurantToken}`
            },
            body: JSON.stringify({
                foodName: "Test Pasta",
                quantity: 10,
                location: "Test City",
                gst: "GST999",
                condition: "edible"
            })
        });
        const data = await res.json();

        if (res.ok) {
            log("   ✅ Donation Successful", colors.green);
            if (data.food && data.food._id) foodId = data.food._id;
        } else {
            log(`   ❌ Donation Failed: ${data.message}`, colors.red);
        }
    } catch (e) {
        log(`   ❌ Error: ${e.message}`, colors.red);
    }

    // ---------------------------------------------------------
    // 4. Register NGO
    // ---------------------------------------------------------
    log("\n4️⃣  Testing NGO Registration...", colors.blue);
    const ngoEmail = `test_ngo_${Date.now()}@example.com`;
    try {
        const res = await fetch(`${API_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test NGO",
                email: ngoEmail,
                password: "password123",
                role: "ngo"
            })
        });
        const data = await res.json();
        if (res.ok) log("   ✅ NGO Registration Successful", colors.green);
        else log(`   ❌ NGO Registration Failed: ${data.message}`, colors.red);
    } catch (e) { log(`   ❌ Error: ${e.message}`, colors.red) }

    // ---------------------------------------------------------
    // 5. Login NGO
    // ---------------------------------------------------------
    log("\n5️⃣  Testing NGO Login...", colors.blue);
    try {
        const res = await fetch(`${API_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: ngoEmail, password: "password123" })
        });
        const data = await res.json();
        if (res.ok && data.token) {
            ngoToken = data.token;
            log("   ✅ NGO Login Successful", colors.green);
        } else {
            log(`   ❌ NGO Login Failed`, colors.red);
            return;
        }
    } catch (e) { log(`   ❌ Error: ${e.message}`, colors.red); return; }

    // ---------------------------------------------------------
    // 6. View Food (NGO)
    // ---------------------------------------------------------
    log("\n6️⃣  Testing View Available Food...", colors.blue);
    try {
        const res = await fetch(`${API_URL}/food/ngo/all`, {
            headers: { "Authorization": `Bearer ${ngoToken}` }
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data)) {
            log(`   ✅ Fetch Successful. Found ${data.length} items.`, colors.green);
            const found = data.find(f => f._id === foodId);
            if (found) {
                log(`   ✅ Newly donated food found in list. Condition: ${found.condition}`, colors.green);
            }
            else log("   ⚠️ Newly donated food NOT found in list (maybe delayed?).", colors.yellow);
        } else {
            log(`   ❌ Fetch Failed: ${data.message}`, colors.red);
        }
    } catch (e) { log(`   ❌ Error: ${e.message}`, colors.red) }

    // ---------------------------------------------------------
    // 7. Claim Food (NGO)
    // ---------------------------------------------------------
    if (foodId) {
        log(`\n7️⃣  Testing Claim Food (ID: ${foodId})...`, colors.blue);
        try {
            const res = await fetch(`${API_URL}/food/claim/${foodId}`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${ngoToken}` }
            });
            const data = await res.json();
            if (res.ok) log("   ✅ Claim Successful", colors.green);
            else log(`   ❌ Claim Failed: ${data.message}`, colors.red);
        } catch (e) { log(`   ❌ Error: ${e.message}`, colors.red) }
    } else {
        log("\n⚠️ Skipping Claim Test (No Food ID captured)", colors.yellow);
    }

    log("\n🏁 Test Sequence Complete.\n", colors.cyan);
}

testBackend();
