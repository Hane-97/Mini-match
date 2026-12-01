const fs = require('fs');
const path = require('path');

// Read files
const htmlContent = fs.readFileSync(path.join(__dirname, 'dist', 'index.html'), 'utf8');
const jsFiles = fs.readdirSync(path.join(__dirname, 'dist', 'assets')).filter(f => f.endsWith('.js'));
if (jsFiles.length === 0) {
    console.error("No JS file found in dist/assets");
    process.exit(1);
}
const jsContent = fs.readFileSync(path.join(__dirname, 'dist', 'assets', jsFiles[0]), 'utf8');

// Extract CSS from htmlContent
const styleStart = htmlContent.indexOf('<style>');
const styleEnd = htmlContent.indexOf('</style>');
if (styleStart === -1 || styleEnd === -1) {
    console.error("No style block found in HTML");
    process.exit(1);
}
const cssContent = htmlContent.substring(styleStart + 7, styleEnd).trim();

// Escape content for safe insertion into a template literal
function escapeTemplateLiteral(str) {
    return str
        .replace(/\\/g, '\\\\')
        .replace(/`/g, '\\`')
        .replace(/\${/g, '\\${');
}

function unicodeEscape(str) {
    return str.replace(/[^\x00-\x7F]/g, function(ch) {
        return '\\u' + ('0000' + ch.charCodeAt(0).toString(16)).slice(-4);
    });
}

const escapedCss = unicodeEscape(escapeTemplateLiteral(cssContent));
const escapedJs = unicodeEscape(escapeTemplateLiteral(jsContent));

// Generate the shortcuts script with unicode-escaped title "ミニマッチ！"
const shortcutsScript = `(function(){try{const css=\`${escapedCss}\`;const js=\`${escapedJs}\`;document.open();document.write(\`<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0,maximum-scale=1.0,user-scalable=no"><title>\\u30df\\u30cb\\u30de\\u30c3\\u30c1\\uff01</title><style>\${css}</style></head><body><div id="root"></div></body></html>\`);document.close();const script=document.createElement('script');script.type='text/javascript';script.textContent=js;document.body.appendChild(script);}catch(e){alert("Error running script: "+e.message);}finally{completion();}})();`;

fs.writeFileSync(path.join(__dirname, 'shortcut_game.js'), shortcutsScript, 'utf8');
fs.writeFileSync(path.join(__dirname, 'shortcut.txt'), shortcutsScript, 'utf8');
console.log("Successfully generated shortcut_game.js and shortcut.txt!");
