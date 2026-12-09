import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';

const root = resolve(process.argv[2] ?? '.');

function htmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory() && !entry.name.startsWith('.') && entry.name !== 'node_modules') {
      return htmlFiles(path);
    }
    return entry.isFile() && /\.html?$/i.test(entry.name) ? [path] : [];
  });
}

function hasNoindex(path) {
  const html = readFileSync(path, 'utf8').replace(/<!--[\s\S]*?-->/g, '');
  const head = html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? '';
  const tags = head.replace(/<(script|style|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const directives = (tags.match(/<meta\b(?:[^>"']|"[^"]*"|'[^']*')*>/gi) ?? []).flatMap((tag) => {
    const attributes = new Map(Array.from(tag.matchAll(/\s([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g),
      ([, name, double, single, unquoted]) => [name.toLowerCase(), (double ?? single ?? unquoted).toLowerCase()]));
    return attributes.get('name')?.trim() === 'robots'
      ? (attributes.get('content') ?? '').split(/[\s,]+/)
      : [];
  });
  return directives.includes('noindex') && !directives.includes('index') && !directives.includes('all');
}

const files = htmlFiles(root);
const invalid = files.filter((path) => !hasNoindex(path)).map((path) => relative(root, path));
if (!files.length || invalid.length) {
  console.error(files.length ? `Missing or conflicting robots noindex:\n${invalid.join('\n')}` : 'No HTML pages found.');
  process.exitCode = 1;
} else {
  console.log(`Verified robots noindex on ${files.length} HTML pages.`);
}
