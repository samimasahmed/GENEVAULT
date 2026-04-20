const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;
const fs = require('fs');

const files = [
  './src/App.js',
  './src/Home.jsx',
  './src/Login.jsx',
  './src/Signup.jsx',
  './src/Dashboard/DashboardHome.jsx',
  './src/Dashboard/FamilyWorkspace.jsx'
];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  try {
    const ast = parser.parse(content, { sourceType: 'module', plugins: ['jsx'] });
  } catch(e) {
    console.log("Syntax error in", file, e.message);
  }
}
console.log("Done checking ast");
