import fs from 'node:fs';
import path from 'node:path';

const sourceDir = path.resolve('.output/public');
const targetDir = path.resolve('dist');

if (!fs.existsSync(sourceDir)) {
  throw new Error(`Build output not found: ${sourceDir}`);
}

fs.rmSync(targetDir, { recursive: true, force: true });
fs.mkdirSync(targetDir, { recursive: true });

for (const entry of fs.readdirSync(sourceDir)) {
  const src = path.join(sourceDir, entry);
  const dest = path.join(targetDir, entry);
  fs.cpSync(src, dest, { recursive: true });
}

const assetDir = path.join(targetDir, 'assets');
const entryJs = fs
  .readdirSync(assetDir)
  .find((file) => /^index-[A-Za-z0-9_-]+\.js$/.test(file));

if (!entryJs) {
  throw new Error('Could not find the generated entry script in dist/assets');
}

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="description" content="Submit to Involeap — Events & Opportunities for Students" />
    <title>Involeap</title>
    <base href="./" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./assets/${entryJs}"></script>
  </body>
</html>
`;

fs.writeFileSync(path.join(targetDir, 'index.html'), html);
fs.writeFileSync(path.join(targetDir, '404.html'), html);

for (const file of ['_headers', '_redirects']) {
  const filePath = path.join(targetDir, file);
  if (fs.existsSync(filePath)) {
    fs.rmSync(filePath, { force: true });
  }
}

console.log(`Prepared GitHub Pages build in ${targetDir}`);
