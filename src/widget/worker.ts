/// <reference lib="webworker" />

import { CodecSecurityError, comprimir, descomprimir, verificar } from '../core';
import type { WorkerRequest, WorkerResponse } from './protocol';

function toTransferableBuffer(bytes: Uint8Array): ArrayBuffer {
  if (
    bytes.byteOffset === 0 &&
    bytes.byteLength === bytes.buffer.byteLength &&
    bytes.buffer instanceof ArrayBuffer
  ) {
    return bytes.buffer;
  }
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function post(message: WorkerResponse, transfer: Transferable[] = []): void {
  self.postMessage(message, transfer);
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const req = event.data;
  if (!req || typeof req.id !== 'number') {
    return;
  }

  try {
    if (req.tipo === 'comprimir') {
      post({ id: req.id, tipo: 'progresso', fase: 'comprimindo' });
      const input = new Uint8Array(req.buffer);
      const res = await comprimir(input, { compararGzip: req.compararGzip });

      const transfer: Transferable[] = [];
      const compressedBuffer = toTransferableBuffer(res.bytes);
      transfer.push(compressedBuffer);

      let gzipTransfer;
      if (res.gzip) {
        if (res.gzip.suportado && res.gzip.bytes) {
          post({ id: req.id, tipo: 'progresso', fase: 'gzip' });
          const gzipBuffer = toTransferableBuffer(res.gzip.bytes);
          transfer.push(gzipBuffer);
          gzipTransfer = {
            suportado: true,
            buffer: gzipBuffer,
            tamanhoComprimido: res.gzip.tamanhoComprimido,
            taxa: res.gzip.taxa,
            economiaPercentual: res.gzip.economiaPercentual,
            tempoCompressaoMs: res.gzip.tempoCompressaoMs,
            tempoDescompressaoMs: res.gzip.tempoDescompressaoMs,
            sha256Restaurado: res.gzip.sha256Restaurado,
            roundTripOk: res.gzip.roundTripOk,
          };
        } else {
          gzipTransfer = {
            suportado: false,
            erro: res.gzip.erro,
          };
        }
      }

      post({ id: req.id, tipo: 'progresso', fase: 'verificando' });
      post(
        {
          id: req.id,
          tipo: 'resultado-comprimir',
          payload: {
            buffer: compressedBuffer,
            tamanhoOriginal: res.tamanhoOriginal,
            tamanhoComprimido: res.tamanhoComprimido,
            taxa: res.taxa,
            economiaPercentual: res.economiaPercentual,
            modo: res.modo,
            versao: res.versao,
            checksumVerificado: res.checksumVerificado,
            sha256: res.sha256,
            sha256Restaurado: res.sha256Restaurado,
            roundTripOk: res.roundTripOk,
            tempoCompressaoMs: res.tempoCompressaoMs,
            tempoDescompressaoMs: res.tempoDescompressaoMs,
            stats: res.stats,
            gzip: gzipTransfer,
          },
        },
        transfer
      );
      return;
    }

    if (req.tipo === 'descomprimir') {
      post({ id: req.id, tipo: 'progresso', fase: 'descomprimindo' });
      const input = new Uint8Array(req.buffer);
      const res = await descomprimir(input);
      const restoredBuffer = toTransferableBuffer(res.bytes);

      post(
        {
          id: req.id,
          tipo: 'resultado-descomprimir',
          payload: {
            buffer: restoredBuffer,
            texto: res.texto,
            tamanhoComprimido: res.tamanhoComprimido,
            tamanhoOriginal: res.tamanhoOriginal,
            modo: res.modo,
            versao: res.versao,
            checksumVerificado: res.checksumVerificado,
            sha256: res.sha256,
            tempoDescompressaoMs: res.tempoDescompressaoMs,
            dicionarioEntradas: res.dicionarioEntradas,
            refDicionario: res.refDicionario,
            refSequencia: res.refSequencia,
            literais: res.literais,
          },
        },
        [restoredBuffer]
      );
      return;
    }

    if (req.tipo === 'verificar') {
      post({ id: req.id, tipo: 'progresso', fase: 'verificando' });
      const input = new Uint8Array(req.buffer);
      const res = await verificar(input);
      post({ id: req.id, tipo: 'resultado-verificar', payload: res });
    }
  } catch (err) {
    post({
      id: req.id,
      tipo: 'erro',
      codigo: err instanceof CodecSecurityError ? err.code : 'WORKER_ERRO',
      mensagem:
        err instanceof Error
          ? err.message
          : 'Erro inesperado durante o processamento no Web Worker.',
    });
  }
};
