const http = require('http');

const runTest = async () => {
  const staffPayload = JSON.stringify({
    staff_name: 'Super Admin',
    email: 'admin@spms.edu',
    phone: '1234567890',
    password: 'password123',
    staff_role: 'ADMIN',
  });

  const options = {
    hostname: 'localhost',
    port: 4001,
    path: '/api/staff',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(staffPayload),
    },
  };

  const req = http.request(options, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
      console.log('Create Staff Response:', res.statusCode, data);
      
      // Login
      const loginPayload = JSON.stringify({
        email: 'admin@spms.edu',
        password: 'password123',
        roleType: 'STAFF'
      });
      
      const loginOpts = {
        hostname: 'localhost',
        port: 4001,
        path: '/api/auth/login',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(loginPayload),
        },
      };

      const loginReq = http.request(loginOpts, (lRes) => {
        let lData = '';
        lRes.on('data', chunk => lData += chunk);
        lRes.on('end', () => {
          console.log('Login Response:', lRes.statusCode, lData);
          if (lRes.statusCode === 201 || lRes.statusCode === 200) {
            const { access_token } = JSON.parse(lData);
            
            // Get all staff
            const getOpts = {
              hostname: 'localhost',
              port: 4001,
              path: '/api/staff',
              method: 'GET',
              headers: {
                'Authorization': `Bearer ${access_token}`
              }
            };
            const getReq = http.request(getOpts, (gRes) => {
              let gData = '';
              gRes.on('data', chunk => gData += chunk);
              gRes.on('end', () => {
                console.log('Get Staff Response:', gRes.statusCode, gData);
              });
            });
            getReq.end();
          }
        });
      });
      loginReq.write(loginPayload);
      loginReq.end();
    });
  });

  req.write(staffPayload);
  req.end();
};

setTimeout(runTest, 2000); // Wait 2s for server
