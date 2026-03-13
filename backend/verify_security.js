// using global fetch in Node 18+

const API_URL = 'http://localhost:5001/api/auth'; // Adjust port based on .env
const BASE_URL = 'http://localhost:5001';

async function verifySecurity() {
    console.log('🔒 Verifying Security Enhancements...\n');

    // 1. Check Security Headers
    console.log('1️⃣  Checking Security Headers...');
    try {
        // Make a request to an API endpoint to check for Rate Limit headers
        const res = await fetch(`${API_URL}/register`, { method: 'OPTIONS' }); // or just use the first POST request
        const headers = res.headers;

        // Helmet headers (should be on all routes if app.use(helmet()) is global)
        // checking BASE_URL for helmet is fine, but rate limit is only on /api
        const baseRes = await fetch(BASE_URL);
        if (baseRes.headers.get('x-dns-prefetch-control') || baseRes.headers.get('x-frame-options')) {
            console.log('✅ Helmet headers detected (on root).');
        } else {
            console.log('❌ Helmet headers missing.');
        }

        // Rate Limit headers (on /api)
        // We already make a POST request later, let's use a dummy request here or inspect later.
        // Let's just do a quick check on a likely 404 api route or similar
        const apiRes = await fetch(`${BASE_URL}/api/check-headers`);
        if (apiRes.headers.get('x-ratelimit-limit') || apiRes.headers.get('ratelimit-limit')) {
            console.log('✅ Rate Limit headers detected (on /api).');
        } else {
            console.log(`❌ Rate Limit headers missing on /api. Headers: ${JSON.stringify([...apiRes.headers])}`);
        }
    } catch (err) {
        console.log('❌ Failed to connect to server. Is it running?');
        process.exit(1);
    }

    // 2. Test Admin Registration Protection
    console.log('\n2️⃣  Testing Admin Registration Protection...');
    const randomEmail = `admin_test_${Date.now()}@test.com`;

    // Attempt 1: Unauthorized Admin Signup
    const res1 = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Fake Admin',
            email: randomEmail,
            password: 'password123',
            role: 'admin'
            // No secret
        })
    });

    if (res1.status === 403) {
        console.log('✅ Unauthorized admin signup blocked (403).');
    } else {
        console.log(`❌ Failed: Expected 403, got ${res1.status}.`);
    }

    // Attempt 2: Authorized Admin Signup
    const res2 = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Real Admin',
            email: `real_${randomEmail}`,
            password: 'password123',
            role: 'admin',
            adminSecret: 'secureAdminKey123'
        })
    });

    if (res2.status === 201) {
        console.log('✅ Authorized admin signup succeeded (201).');
    } else {
        // If user already exists, that's fine too for this test logic, but here we use unique emails
        console.log(`❌ Failed: Expected 201, got ${res2.status}. Message: ${(await res2.json()).message}`);
    }

    // 3. Test Input Validation
    console.log('\n3️⃣  Testing Input Validation...');
    const res3 = await fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Bad User',
            email: 'not-an-email', // Invalid email
            password: '123' // Too short
        })
    });

    const data3 = await res3.json();
    if (res3.status === 400 && data3.errors) {
        console.log('✅ Input validation working (caught invalid email/password).');
    } else {
        console.log(`❌ Failed: Expected 400 with errors, got ${res3.status}.`);
    }
}

verifySecurity();
