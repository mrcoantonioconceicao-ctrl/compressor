import crypto from 'node:crypto';
import fs from 'node:fs';
import { buildEmbedBundle, embedBundlePath } from './build-embed.mjs';

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

async function main() {
  if (!fs.existsSync(embedBundlePath)) {
    console.error(
      'ERRO: dist-embed/compressor-widget.js não encontrado. Execute `npm run build:embed`.'
    );
    process.exit(1);
  }

  const diskCode = fs.readFileSync(embedBundlePath, 'utf8');
  const { bundleCode } = await buildEmbedBundle({ write: false, logLevel: 'silent' });

  const diskHash = sha256(diskCode);
  const freshHash = sha256(bundleCode);

  if (diskHash !== freshHash) {
    console.error('ERRO: dist-embed/compressor-widget.js está defasado em relação ao fonte.');
    console.error(`  em disco: ${diskHash}`);
    console.error(`  esperado: ${freshHash}`);
    console.error('Execute `npm run build:embed` e faça commit do bundle atualizado.');
    process.exit(1);
  }

  console.log(`OK: dist-embed/compressor-widget.js sincronizado (sha256: ${diskHash}).`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
