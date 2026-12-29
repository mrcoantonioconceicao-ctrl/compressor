import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { buildLib, libOutDir } from './build-lib.mjs';

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function listFilesRecursive(baseDir, currentDir = baseDir) {
  const out = [];
  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listFilesRecursive(baseDir, full));
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).split(path.sep).join('/');
      out.push(rel);
    }
  }
  return out.sort();
}

async function main() {
  if (!fs.existsSync(libOutDir)) {
    console.error('ERRO: dist-lib/ não encontrado. Execute `npm run build:lib`.');
    return 1;
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cld1-check-lib-'));
  try {
    await buildLib({ targetDir: tmpDir, logLevel: 'silent', quiet: true });

    const diskFiles = listFilesRecursive(libOutDir);
    const freshFiles = listFilesRecursive(tmpDir);

    const diskSet = new Set(diskFiles);
    const freshSet = new Set(freshFiles);

    const missing = freshFiles.filter((f) => !diskSet.has(f));
    const extra = diskFiles.filter((f) => !freshSet.has(f));
    const changed = [];

    for (const rel of freshFiles) {
      if (!diskSet.has(rel)) continue;
      const diskHash = sha256(fs.readFileSync(path.join(libOutDir, rel)));
      const freshHash = sha256(fs.readFileSync(path.join(tmpDir, rel)));
      if (diskHash !== freshHash) {
        changed.push({ rel, diskHash, freshHash });
      }
    }

    if (missing.length > 0 || extra.length > 0 || changed.length > 0) {
      console.error('ERRO: dist-lib/ está defasado em relação ao fonte.');
      for (const rel of missing) {
        console.error(`  faltando em dist-lib/: ${rel}`);
      }
      for (const rel of extra) {
        console.error(`  sobrando em dist-lib/: ${rel}`);
      }
      for (const { rel, diskHash, freshHash } of changed) {
        console.error(`  conteúdo divergente: ${rel}`);
        console.error(`    em disco: ${diskHash}`);
        console.error(`    esperado: ${freshHash}`);
      }
      console.error('Execute `npm run build:lib` e faça commit dos artefatos atualizados.');
      return 1;
    }

    console.log(`OK: dist-lib/ sincronizado (${diskFiles.length} arquivos verificados).`);
    return 0;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

main()
  .then((code) => {
    process.exitCode = code;
  })
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  });
