const https = require('https');

const data = JSON.stringify({
  name: 'Ahmed Bahnasy',
  username: 'Bahnasy202222',
  email: 'bahnasyd20222@gmail.com',
  dateOfBirth: '2000-01-01',
  gender: 'male',
  password: 'Aa@123456',
  rePassword: 'Aa@123456'
});

const options = {
  hostname: 'route-posts.routemisr.com',
  path: '/users/signup',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(data)
  }
};

const req = https.request(options, (res) => {
  let body = '';
  res.on('data', chunk => body += chunk);
  res.on('end', () => {
    console.log('Status Code:', res.statusCode);
    try {
      const parsed = JSON.parse(body);
      console.log('Response:', JSON.stringify(parsed, null, 2));
    } catch (e) {
      console.log('Response:', body);
    }
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.write(data);
req.end();
