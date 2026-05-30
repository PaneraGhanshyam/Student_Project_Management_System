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

const files = walk('d:/AWT_Student_Project_Management_System/SPMS/spms_frontend/app/(student)');
const componentsToFix = ['PageHeader', 'Spinner', 'Button', 'Select', 'Input', 'DataTable'];

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let changed = false;
    
    componentsToFix.forEach(comp => {
       const regex = new RegExp(`import\\s+\\{\\s*${comp}\\s*\\}\\s+from\\s+(['"].*${comp}['"]);`, 'g');
       if (regex.test(content)) {
           content = content.replace(regex, `import ${comp} from $1;`);
           changed = true;
       }
    });
    
    if (changed) {
        fs.writeFileSync(file, content, 'utf8');
        console.log('Fixed imports in', file);
    }
});
