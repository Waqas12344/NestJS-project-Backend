const http = require('http');

const testSignUp = () => {
  const data = JSON.stringify({
    email: 'test@example.com',
    password: 'SecurePass123!',
    name: 'Test User'
  });

  const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/auth/sign-up',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': data.length
    }
  };

  const req = http.request(options, (res) => {
    console.log(`Status Code: ${res.statusCode}`);
    console.log('Headers:', res.headers);
    
    let body = '';
    res.on('data', (chunk) => {
      body += chunk;
    });
    
    res.on('end', () => {
      console.log('Response Body:', body);
    });
  });

  req.on('error', (error) => {
    console.error('Error:', error);
  });

  req.write(data);
  req.end();
};

// Test GET / first
const testRoot = () => {
  http.get('http://localhost:3000/', (res) => {
    console.log('Root endpoint status:', res.statusCode);
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
      console.log('Root response:', body);
      console.log('\nNow testing sign-up endpoint...\n');
      setTimeout(testSignUp, 1000);
    });
  }).on('error', (err) => {
    console.error('Server not reachable:', err.message);
  });
};

console.log('Testing server...\n');
testRoot();
