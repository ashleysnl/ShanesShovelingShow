import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises';

// Classic uses ES modules and reads pixels back from its sprites. Embed those
// scripts and sprites for file://, where both operations can otherwise fail.
async function classicOffline() {
  const original = await readFile('classic/index.html', 'utf8');
  const modules = ['scoring', 'pixelAssets', 'audio', 'input', 'game', 'main'];
  let code = '';
  for (const name of modules) {
    const source = await readFile('classic/src/' + name + '.js', 'utf8');
    code += source.replace(/^import .*$/gm, '').replace(/^export /gm, '') + '\n';
  }
  for (const [path] of code.matchAll(/assets\/[a-zA-Z]+\.webp/g)) {
    const data = await readFile('classic/' + path);
    code = code.replaceAll(path, 'data:image/webp;base64,' + data.toString('base64'));
  }
  const offline = original.replace('<script type="module" src="src/main.js"></script>',
    () => '<script>\n(() => {\n' + code + '})();\n</script>');
  await writeFile('classic/offline.html', offline);
}
await classicOffline();
const entries = ['index.html', 'game', 'classic', 'README.md', 'DESIGN_NOTES.md'];
await rm('dist', { recursive: true, force: true });
await mkdir('dist');
for (const entry of entries) {
  await cp(entry, 'dist/' + entry, { recursive: true, filter: path => !path.endsWith('.DS_Store') && path !== 'classic/test' });
}
console.log('Built the full game and original arcade edition in dist/');
