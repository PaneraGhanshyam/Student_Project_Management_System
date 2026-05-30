const jwt = require('jsonwebtoken');

const token = jwt.sign({
  email: 'ghanshyam@example.com', 
  sub: 3,
  role: 'STUDENT',
  name: 'Ghanshyam'
}, 'SECRET_KEY_FOR_JWT');

async function test() {
  try {
    const res = await fetch('http://localhost:4001/api/students/profile', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    console.log(data);
  } catch (err) {
    console.error(err);
  }
}
test();
