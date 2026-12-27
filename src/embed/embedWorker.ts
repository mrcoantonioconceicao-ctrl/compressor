import { WidgetWorkerError } from '../widget/workerClient';

export function resolveCurrentScriptBaseUrl(): string | undefined {
  if (typeof document === 'undefined') return undefined;
  const current = document.currentScript;
  if (current && 'src' in current && typeof current.src === 'string' && current.src.length > 0) {
    return current.src;
  }
  return undefined;
}

function getEmbeddedWorkerCode(): string {
  return typeof __CLD1_WORKER_CODE__ === 'string' ? __CLD1_WORKER_CODE__ : '';
}

export function createEmbedWorker(
  scriptBaseUrl?: string,
  workerCodeOverride?: string
): Worker {
  if (typeof Worker === 'undefined') {
    throw new WidgetWorkerError(
      'WORKER_INDISPONIVEL',
      'Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.'
    );
  }

  const code = workerCodeOverride ?? getEmbeddedWorkerCode();

  if (code.length > 0 && typeof Blob !== 'undefined' && typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function') {
    const blob = new Blob([code], { type: 'text/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    let revoked = false;
    const revoke = () => {
      if (revoked) return;
      revoked = true;
      URL.revokeObjectURL(blobUrl);
    };

    try {
      const worker = new Worker(blobUrl);
      const originalTerminate = worker.terminate.bind(worker);
      worker.terminate = () => {
        revoke();
        originalTerminate();
      };
      return worker;
    } catch (blobErr) {
      revoke();
      if (scriptBaseUrl) {
        try {
          const fallbackUrl = new URL('compressor-worker.js', scriptBaseUrl).toString();
          return new Worker(fallbackUrl);
        } catch {
          // Segue para erro claro explicando o bloqueio de Blob URL / CSP
        }
      }
      throw new WidgetWorkerError(
        'WORKER_ERRO',
        blobErr instanceof Error
          ? `Falha ao iniciar o Web Worker embutido (verifique se a CSP permite worker-src blob:): ${blobErr.message}`
          : 'Falha ao iniciar o Web Worker embutido (verifique se a CSP permite worker-src blob:).'
      );
    }
  }

  if (scriptBaseUrl) {
    return new Worker(new URL('compressor-worker.js', scriptBaseUrl).toString());
  }

  throw new WidgetWorkerError(
    'WORKER_ERRO',
    'Worker embutido não disponível neste bundle (verifique o build embed ou a URL do script).'
  );
}
