const fs = require('fs');
const path = require('path');

const root = __dirname;
const template = fs.readFileSync(path.join(root, 'index.template.html'), 'utf8');
const sections = ['home', 'about', 'experience', 'writing', 'projects', 'footer']
  .map((name) => fs.readFileSync(path.join(root, 'sections', name + '.html'), 'utf8'))
  .join('\n');

fs.writeFileSync(path.join(root, 'index.html'), template.replace('<!-- SECTION_CONTENT -->', sections));
console.log('Built index.html from sections/*.html');
