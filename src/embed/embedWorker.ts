import { WidgetWorkerError } from '../widget/workerClient';

function getEmbeddedWorkerCode(): string {
  return typeof __CLD1_WORKER_CODE__ === 'string' ? __CLD1_WORKER_CODE__ : '';
}

const CSP_WORKER_HINT =
  'Verifique se a política CSP permite `worker-src blob:` (o worker é carregado via Blob URL embutida no bundle).';

export function createEmbedWorker(workerCodeOverride?: string): Worker {
  if (typeof Worker === 'undefined') {
    throw new WidgetWorkerError(
      'WORKER_INDISPONIVEL',
      'Web Workers não estão disponíveis neste navegador. O processamento foi recusado para evitar congelar a página.'
    );
  }

  const code = workerCodeOverride ?? getEmbeddedWorkerCode();

  if (code.length === 0) {
    throw new WidgetWorkerError(
      'WORKER_ERRO',
      `Código do Web Worker embutido ausente neste bundle. ${CSP_WORKER_HINT}`
    );
  }

  if (
    typeof Blob === 'undefined' ||
    typeof URL === 'undefined' ||
    typeof URL.createObjectURL !== 'function'
  ) {
    throw new WidgetWorkerError(
      'WORKER_ERRO',
      `Blob URL não está disponível neste ambiente para iniciar o Web Worker. ${CSP_WORKER_HINT}`
    );
  }

  const blob = new Blob([code], { type: 'text/javascript' });
  const blobUrl = URL.createObjectURL(blob);
  let revoked = false;
  const revoke = () => {
    if (revoked) return;
    revoked = true;
    URL.revokeObjectURL(blobUrl);
  };

  try {
    const worker = new Worker(blobUrl, { type: 'module' });
    const originalTerminate = worker.terminate.bind(worker);
    worker.terminate = () => {
      revoke();
      originalTerminate();
    };
    return worker;
  } catch (blobErr) {
    revoke();
    const detail = blobErr instanceof Error && blobErr.message ? ` Detalhe: ${blobErr.message}` : '';
    throw new WidgetWorkerError(
      'WORKER_ERRO',
      `Falha ao iniciar o Web Worker embutido. ${CSP_WORKER_HINT}${detail}`
    );
  }
}
