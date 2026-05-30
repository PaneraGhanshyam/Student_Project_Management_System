const jwt = require('jsonwebtoken');

const token = jwt.sign({
  email: 'ghanshyam@gmail.com', 
  sub: 3,
  role: 'STUDENT',
  name: 'Ghanshyam'
}, 'SECRET_KEY_FOR_JWT');

async function test() {
  try {
    const res = await fetch('http://localhost:4001/api/project-groups', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    console.log("ALL GROUPS:", data);
  } catch (err) {
    console.error(err);
  }
}
test();
