const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else if (file.endsWith('.tsx') || file.endsWith('.ts')) {
            results.push(file);
        }
    });
    return results;
}

const files = walk('d:/AWT_Student_Project_Management_System/SPMS/spms_frontend/app');
files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;
    
    // Replace template literals: `http://localhost:4001/api/...` -> `${process.env.NEXT_PUBLIC_API_URL}/...`
    if (content.includes('`http://localhost:4001/api')) {
        content = content.replace(/`http:\/\/localhost:4001\/api/g, '`${process.env.NEXT_PUBLIC_API_URL}');
        changed = true;
    }
    
    // Replace double quote strings: "http://localhost:4001/api/..." -> `${process.env.NEXT_PUBLIC_API_URL}/...`
    if (content.includes('"http://localhost:4001/api')) {
        content = content.replace(/"http:\/\/localhost:4001\/api([^"]*)"/g, '`${process.env.NEXT_PUBLIC_API_URL}$1`');
        changed = true;
    }
    
    if (changed) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Updated', file);
    }
});
