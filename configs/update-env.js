const fs = require('fs');
const path = require('path');

const envFiles = [
    'env.js',
    'env-dev.js',
    'env-dev-pt.js',
    'env-sit.js',
    'env-sit-pt.js',
    'env-uat.js',
    'env-uat-pt.js',
    'env-prod.js',
];

const version = process.env.GIT_TAG || '1.0.0-SNAPSHOT';

envFiles.forEach(file => {
    const filePath = path.join(__dirname, file);
    let content = fs.readFileSync(filePath, 'utf8');
    content = content.replace(/window\.env\s*=\s*{([^}]*)}/, `window.env = {$1 "REACT_APP_VERSION": "${version}"}`);
    fs.writeFileSync(filePath, content, 'utf8');
});