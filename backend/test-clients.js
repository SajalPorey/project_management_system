async function testClientsAPI() {
  console.log('Testing Clients API...');
  try {
    // 1. Login as Manager to get the token cookie
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'manager@company.com', password: 'Password@123' })
    });
    
    if (!loginRes.ok) throw new Error('Login failed: ' + loginRes.statusText);
    const loginData = await loginRes.json();
    console.log('✅ Logged in successfully as Manager');
    
    // Extract the cookie. The backend might be setting it via Set-Cookie, or returning in JSON.
    // Assuming cookie is set, we need to extract it to send it back.
    const rawCookies = loginRes.headers.get('set-cookie');
    let cookieStr = '';
    if (rawCookies) {
      cookieStr = rawCookies.split(';')[0];
    } else {
      // If no cookie header, check if token is returned in data
      if (loginData.token) {
        cookieStr = `token=${loginData.token}`;
      } else {
        throw new Error('No token or cookie received');
      }
    }

    // 2. Fetch Clients
    const clientsRes = await fetch('http://localhost:5000/api/clients', {
      headers: { 
        'Cookie': cookieStr 
      }
    });

    if (!clientsRes.ok) throw new Error('Failed to fetch clients: ' + clientsRes.statusText);
    
    const clientsData = await clientsRes.json();
    console.log('\n✅ Clients Fetch Success!');
    console.log(JSON.stringify(clientsData, null, 2));

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

testClientsAPI();
