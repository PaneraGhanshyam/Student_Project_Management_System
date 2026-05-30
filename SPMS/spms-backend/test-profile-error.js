const jwt = require('jsonwebtoken');

const token = jwt.sign({
  email: 'ghanshyam@gmail.com', 
  sub: 3,
  role: 'STUDENT',
  name: 'Ghanshyam'
}, 'SECRET_KEY_FOR_JWT');

async function test() {
  try {
    const res = await fetch('http://localhost:4001/api/students/profile', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const text = await res.text();
    console.log("RESPONSE:", text);
  } catch (err) {
    console.error(err);
  }
}
test();
