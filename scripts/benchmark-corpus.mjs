import { createHash } from 'node:crypto';

/**
 * Seed fixa compartilhada para geração determinística dos corpora sintéticos.
 * Qualquer máquina executando Node >= 22 gera exatamente os mesmos bytes e SHA-256.
 */
export const CORPUS_SEED = 20261228;

const encoder = new TextEncoder();

/**
 * PRNG determinístico de 32 bits (mulberry32).
 */
function createMulberry32(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 0x100000000;
  };
}

function pick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function randInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function pad2(n) {
  return String(n).padStart(2, '0');
}

function pad4(n) {
  return String(n).padStart(4, '0');
}

export function sha256Hex(bytes) {
  return createHash('sha256').update(bytes).digest('hex');
}

/**
 * Corpus 1: JSON de licitações sintético (estilo PNCP), ~2,5 MB.
 */
function buildJsonLicitacoes(targetBytes = 2_500_000) {
  const rng = createMulberry32(CORPUS_SEED ^ 0x101);
  const orgaos = [
    { cnpj: '00394460000141', razaoSocial: 'MINISTERIO DA FAZENDA', esferaId: 'F', poderId: 'E' },
    { cnpj: '00394544000185', razaoSocial: 'MINISTERIO DA SAUDE', esferaId: 'F', poderId: 'E' },
    { cnpj: '46395000000139', razaoSocial: 'PREFEITURA MUNICIPAL DE SAO PAULO', esferaId: 'M', poderId: 'E' },
    { cnpj: '42498600000171', razaoSocial: 'PREFEITURA DA CIDADE DO RIO DE JANEIRO', esferaId: 'M', poderId: 'E' },
    { cnpj: '18715615000160', razaoSocial: 'ESTADO DE MINAS GERAIS', esferaId: 'E', poderId: 'E' },
    { cnpj: '00509968000148', razaoSocial: 'TRIBUNAL SUPERIOR DO TRABALHO', esferaId: 'F', poderId: 'J' },
  ];
  const unidades = [
    { codigoUnidade: '170010', nomeUnidade: 'COORDENACAO GERAL DE RECURSOS LOGISTICOS', ufSigla: 'DF', municipioNome: 'Brasília' },
    { codigoUnidade: '250005', nomeUnidade: 'DEPARTAMENTO DE LOGISTICA EM SAUDE', ufSigla: 'DF', municipioNome: 'Brasília' },
    { codigoUnidade: '925003', nomeUnidade: 'SECRETARIA MUNICIPAL DE GESTAO', ufSigla: 'SP', municipioNome: 'São Paulo' },
    { codigoUnidade: '986001', nomeUnidade: 'SUBSECRETARIA DE COMPRAS GOVERNAMENTAIS', ufSigla: 'RJ', municipioNome: 'Rio de Janeiro' },
    { codigoUnidade: '927112', nomeUnidade: 'DIRETORIA DE SUPRIMENTOS E SERVICOS', ufSigla: 'MG', municipioNome: 'Belo Horizonte' },
  ];
  const modalidades = [
    { id: 6, nome: 'Pregão - Eletrônico' },
    { id: 8, nome: 'Dispensa de Licitação' },
    { id: 4, nome: 'Concorrência - Eletrônica' },
    { id: 9, nome: 'Inexigibilidade' },
  ];
  const situacoes = [
    'Divulgada no PNCP',
    'Em andamento',
    'Homologada',
    'Encerrada',
  ];
  const amparos = [
    { codigo: 1, nome: 'Lei 14.133/2021, Art. 28, I', descricao: 'Pregão: modalidade de licitação obrigatória para aquisição de bens e serviços comuns.' },
    { codigo: 19, nome: 'Lei 14.133/2021, Art. 75, II', descricao: 'Dispensa de licitação para contratação que envolva valores inferiores ao limite legal.' },
    { codigo: 2, nome: 'Lei 14.133/2021, Art. 28, II', descricao: 'Concorrência: modalidade para contratação de bens e serviços especiais e obras.' },
  ];
  const objetos = [
    'Aquisição de equipamentos de informática e periféricos para atendimento das unidades administrativas conforme especificações do Termo de Referência.',
    'Contratação de empresa especializada na prestação de serviços continuados de manutenção predial preventiva e corretiva com fornecimento de materiais.',
    'Registro de preços para futura e eventual aquisição de material de expediente e suprimentos de impressão para o exercício corrente.',
    'Contratação de licença de software e suporte técnico especializado para modernização da infraestrutura de dados e segurança da informação.',
    'Aquisição de insumos médico-hospitalares padronizados para abastecimento da rede pública de atenção básica e especializada.',
  ];
  const instrumentos = [
    'Edital',
    'Aviso de Contratação Direta',
    'Ato que autoriza a Contratação Direta',
  ];

  const items = [];
  let approxBytes = 4; // "[\n]\n"
  let i = 1;

  while (approxBytes < targetBytes) {
    const orgao = pick(rng, orgaos);
    const unidade = pick(rng, unidades);
    const mod = pick(rng, modalidades);
    const amparo = pick(rng, amparos);
    const month = randInt(rng, 1, 12);
    const day = randInt(rng, 1, 28);
    const hour = randInt(rng, 8, 17);
    const min = randInt(rng, 0, 59);
    const valorBase = randInt(rng, 15, 950) * 1000;
    const centavos = pick(rng, ['00', '50', '90']);
    const homologado = mod.id === 8 || rng() > 0.35;
    const desconto = homologado ? randInt(rng, 0, 120) * 10 : 0;
    const dataPub = `2026-${pad2(month)}-${pad2(day)}T${pad2(hour)}:${pad2(min)}:00`;
    const dataAbr = `2026-${pad2(month)}-${pad2(Math.min(day + 10, 28))}T09:00:00`;

    const record = {
      numeroControlePNCP: `${orgao.cnpj}-1-${String(i).padStart(6, '0')}/2026`,
      anoCompra: 2026,
      sequencialCompra: i,
      numeroCompra: `${pad4((i % 900) + 1)}/2026`,
      processo: `00100.${String(100000 + (i % 5000)).padStart(6, '0')}/2026-${pad2(i % 99)}`,
      orgaoEntidade: orgao,
      unidadeOrgao: unidade,
      modalidadeId: mod.id,
      modalidadeNome: mod.nome,
      modoDisputaNome: mod.id === 6 ? 'Aberto' : 'Não se aplica',
      situacaoCompraNome: pick(rng, situacoes),
      tipoInstrumentoConvocatorioNome: pick(rng, instrumentos),
      amparoLegal: amparo,
      srp: rng() > 0.55,
      objetoCompra: pick(rng, objetos),
      valorTotalEstimado: Number(`${valorBase}.${centavos}`),
      valorTotalHomologado: homologado ? Number(`${Math.max(valorBase - desconto, 1000)}.${centavos}`) : null,
      dataPublicacaoPncp: dataPub,
      dataAberturaProposta: dataAbr,
    };

    const chunk = JSON.stringify(record, null, 2)
      .split('\n')
      .map((line) => `  ${line}`)
      .join('\n');
    items.push(chunk);
    approxBytes += encoder.encode(chunk).byteLength + 2;
    i++;
  }

  const text = `[\n${items.join(',\n')}\n]\n`;
  return {
    id: 'json-licitacoes',
    nome: 'JSON de licitações (sintético, estilo PNCP)',
    bytes: encoder.encode(text),
    registros: items.length,
  };
}

/**
 * Corpus 2: Logs NDJSON sintéticos, ~2,5 MB.
 */
function buildLogsNdjson(targetBytes = 2_500_000) {
  const rng = createMulberry32(CORPUS_SEED ^ 0x202);
  const levels = ['INFO', 'INFO', 'INFO', 'INFO', 'WARN', 'ERROR'];
  const services = [
    'api-gateway',
    'auth-service',
    'ingestion-worker',
    'report-exporter',
    'audit-verifier',
  ];
  const regions = ['sa-east-1', 'us-east-1', 'eu-central-1'];
  const routes = [
    '/api/v2/contracts',
    '/api/v2/contracts/search',
    '/api/v2/items/batch',
    '/api/v2/reports/daily',
    '/api/v2/health',
  ];
  const methods = ['GET', 'GET', 'GET', 'POST'];
  const msgs = [
    'requisicao processada com sucesso',
    'cache miss na consulta indexada; lendo repositorio primario',
    'payload recebido acima do limiar recomendado para log completo',
    'verificacao de integridade concluida sem divergencias',
    'tempo limite atingido ao consultar servico secundario; retry agendado',
    'lote sincronizado e persistido com confirmacao local',
  ];

  const lines = [];
  let approxBytes = 0;
  let seq = 0;

  while (approxBytes < targetBytes) {
    const day = 1 + (Math.floor(seq / 86400) % 28);
    const secOfDay = seq % 86400;
    const hh = Math.floor(secOfDay / 3600);
    const mm = Math.floor((secOfDay % 3600) / 60);
    const ss = secOfDay % 60;
    const level = pick(rng, levels);
    const status = level === 'ERROR' ? pick(rng, [500, 502, 504]) : level === 'WARN' ? pick(rng, [429, 200]) : 200;
    const entry = {
      ts: `2026-12-${pad2(day)}T${pad2(hh)}:${pad2(mm)}:${pad2(ss)}.${String((seq * 137) % 1000).padStart(3, '0')}Z`,
      level,
      service: pick(rng, services),
      env: 'production',
      region: pick(rng, regions),
      host: `node-${pad2(randInt(rng, 1, 8))}.internal`,
      method: pick(rng, methods),
      route: pick(rng, routes),
      status,
      latency_ms: level === 'ERROR' ? randInt(rng, 850, 3000) : randInt(rng, 4, 180),
      request_id: `req-${String(1000000 + (seq % 50000)).padStart(7, '0')}`,
      msg: pick(rng, msgs),
    };
    const line = JSON.stringify(entry);
    lines.push(line);
    approxBytes += encoder.encode(line).byteLength + 1;
    seq += randInt(rng, 1, 5);
  }

  const text = `${lines.join('\n')}\n`;
  return {
    id: 'logs-ndjson',
    nome: 'Logs NDJSON (sintético)',
    bytes: encoder.encode(text),
    registros: lines.length,
  };
}

/**
 * Corpus 3: Texto/Markdown repetitivo com vocabulário fechado, ~1,0 MB.
 */
function buildTextoMarkdown(targetBytes = 1_000_000) {
  const rng = createMulberry32(CORPUS_SEED ^ 0x303);
  const titulos = [
    'Política de Integridade e Verificação Local',
    'Procedimento Operacional de Arquivamento',
    'Checklist de Auditoria de Dados Estruturados',
    'Diretriz de Privacidade e Processamento no Navegador',
    'Relatório Técnico de Conformidade Sem Perda',
  ];
  const paragrafos = [
    'Todo arquivo processado localmente preserva cada byte original, incluindo espaços, quebras de linha, ordem de chaves, chaves duplicadas, acentuação e caracteres Unicode.',
    'A verificação de integridade utiliza resumo criptográfico SHA-256 calculado sobre a sequência exata de bytes de entrada e comparado com os bytes restaurados após a descompressão.',
    'Entradas pequenas, aleatórias ou já comprimidas (como JPEG, PNG, MP4, ZIP ou gzip) não reduzem de tamanho e podem crescer devido ao custo fixo do cabeçalho e do rodapé de integridade.',
    'O formato CLD1 v2 armazena um checksum SHA-256 de 32 bytes no rodapé do arquivo para que qualquer alteração de bit seja detectada de forma autônoma pelo decodificador.',
    'Nenhum dado é transmitido para servidores externos durante a compressão, comparação com gzip ou validação de integridade.',
  ];
  const itensChecklist = [
    'Confirmar assinatura mágica `CLD1` e byte de versão do contêiner.',
    'Conferir se o tamanho original declarado respeita os limites de segurança.',
    'Validar o rodapé SHA-256 em arquivos CLD1 v2 antes de aceitar a saída.',
    'Documentar explicitamente quando um arquivo legado v1 for aberto sem checksum embutido.',
    'Registrar tamanho original, tamanho comprimido, razão, redução percentual e hash SHA-256.',
  ];

  const blocks = ['# Documentação Técnica Sintética (Vocabulário Fechado)\n'];
  let approxBytes = encoder.encode(blocks[0]).byteLength;
  let sec = 1;

  while (approxBytes < targetBytes) {
    const title = pick(rng, titulos);
    const p1 = pick(rng, paragrafos);
    const p2 = pick(rng, paragrafos);
    const c1 = pick(rng, itensChecklist);
    const c2 = pick(rng, itensChecklist);
    const c3 = pick(rng, itensChecklist);
    const modo = pick(rng, ['JSON', 'texto', 'bruto']);
    const block = [
      `## Seção ${sec} — ${title}`,
      '',
      p1,
      '',
      p2,
      '',
      '### Checklist',
      '',
      `- [x] ${c1}`,
      `- [x] ${c2}`,
      `- [x] ${c3}`,
      '',
      '| Campo | Valor esperado | Modo |',
      '| --- | --- | --- |',
      `| Verificação | SHA-256 idêntico | ${modo} |`,
      '| Processamento | 100% local | sem rede |',
      '| Integridade | Rodapé de 32 bytes | CLD1 v2 |',
      '',
    ].join('\n');

    blocks.push(block);
    approxBytes += encoder.encode(block).byteLength + 1;
    sec++;
  }

  const text = blocks.join('\n');
  return {
    id: 'texto-markdown',
    nome: 'Texto/Markdown repetitivo (sintético)',
    bytes: encoder.encode(text),
    registros: sec - 1,
  };
}

/**
 * Gera os 3 corpora determinísticos com seus SHA-256.
 */
export function generateCorpora() {
  return [
    buildJsonLicitacoes(2_500_000),
    buildLogsNdjson(2_500_000),
    buildTextoMarkdown(1_000_000),
  ].map((corpus) => ({
    ...corpus,
    byteLength: corpus.bytes.byteLength,
    sha256: sha256Hex(corpus.bytes),
  }));
}

/**
 * Gera um registro/lote sintético de licitações PNCP com tamanho alvo aproximado (1–10 KB).
 */
function buildSingleLicitacaoBatch(seed, targetBytes) {
  const rng = createMulberry32(seed);
  const orgaos = [
    { cnpj: '00394460000141', razaoSocial: 'MINISTERIO DA FAZENDA', esferaId: 'F', poderId: 'E' },
    { cnpj: '00394544000185', razaoSocial: 'MINISTERIO DA SAUDE', esferaId: 'F', poderId: 'E' },
    { cnpj: '46395000000139', razaoSocial: 'PREFEITURA MUNICIPAL DE SAO PAULO', esferaId: 'M', poderId: 'E' },
    { cnpj: '42498600000171', razaoSocial: 'PREFEITURA DA CIDADE DO RIO DE JANEIRO', esferaId: 'M', poderId: 'E' },
    { cnpj: '18715615000160', razaoSocial: 'ESTADO DE MINAS GERAIS', esferaId: 'E', poderId: 'E' },
    { cnpj: '00509968000148', razaoSocial: 'TRIBUNAL SUPERIOR DO TRABALHO', esferaId: 'F', poderId: 'J' },
  ];
  const unidades = [
    { codigoUnidade: '170010', nomeUnidade: 'COORDENACAO GERAL DE RECURSOS LOGISTICOS', ufSigla: 'DF', municipioNome: 'Brasília' },
    { codigoUnidade: '250005', nomeUnidade: 'DEPARTAMENTO DE LOGISTICA EM SAUDE', ufSigla: 'DF', municipioNome: 'Brasília' },
    { codigoUnidade: '925003', nomeUnidade: 'SECRETARIA MUNICIPAL DE GESTAO', ufSigla: 'SP', municipioNome: 'São Paulo' },
    { codigoUnidade: '986001', nomeUnidade: 'SUBSECRETARIA DE COMPRAS GOVERNAMENTAIS', ufSigla: 'RJ', municipioNome: 'Rio de Janeiro' },
    { codigoUnidade: '927112', nomeUnidade: 'DIRETORIA DE SUPRIMENTOS E SERVICOS', ufSigla: 'MG', municipioNome: 'Belo Horizonte' },
  ];
  const modalidades = [
    { id: 6, nome: 'Pregão - Eletrônico' },
    { id: 8, nome: 'Dispensa de Licitação' },
    { id: 4, nome: 'Concorrência - Eletrônica' },
    { id: 9, nome: 'Inexigibilidade' },
  ];
  const situacoes = ['Divulgada no PNCP', 'Em andamento', 'Homologada', 'Encerrada'];
  const amparos = [
    { codigo: 1, nome: 'Lei 14.133/2021, Art. 28, I', descricao: 'Pregão: modalidade de licitação obrigatória para aquisição de bens e serviços comuns.' },
    { codigo: 19, nome: 'Lei 14.133/2021, Art. 75, II', descricao: 'Dispensa de licitação para contratação que envolva valores inferiores ao limite legal.' },
    { codigo: 2, nome: 'Lei 14.133/2021, Art. 28, II', descricao: 'Concorrência: modalidade para contratação de bens e serviços especiais e obras.' },
  ];
  const objetos = [
    'Aquisição de equipamentos de informática e periféricos para atendimento das unidades administrativas conforme especificações do Termo de Referência.',
    'Contratação de empresa especializada na prestação de serviços continuados de manutenção predial preventiva e corretiva com fornecimento de materiais.',
    'Registro de preços para futura e eventual aquisição de material de expediente e suprimentos de impressão para o exercício corrente.',
    'Contratação de licença de software e suporte técnico especializado para modernização da infraestrutura de dados e segurança da informação.',
    'Aquisição de insumos médico-hospitalares padronizados para abastecimento da rede pública de atenção básica e especializada.',
  ];
  const instrumentos = ['Edital', 'Aviso de Contratação Direta', 'Ato que autoriza a Contratação Direta'];

  const records = [];
  let text = '[]';
  let idx = 1;
  while (encoder.encode(text).byteLength < targetBytes) {
    const orgao = pick(rng, orgaos);
    const unidade = pick(rng, unidades);
    const mod = pick(rng, modalidades);
    const amparo = pick(rng, amparos);
    const month = randInt(rng, 1, 12);
    const day = randInt(rng, 1, 28);
    const hour = randInt(rng, 8, 17);
    const min = randInt(rng, 0, 59);
    const valorBase = randInt(rng, 15, 950) * 1000;
    const centavos = pick(rng, ['00', '50', '90']);
    const homologado = mod.id === 8 || rng() > 0.35;
    const desconto = homologado ? randInt(rng, 0, 120) * 10 : 0;
    records.push({
      numeroControlePNCP: `${orgao.cnpj}-1-${String(idx + (seed % 50000)).padStart(6, '0')}/2026`,
      anoCompra: 2026,
      sequencialCompra: idx,
      numeroCompra: `${pad4(((seed + idx) % 900) + 1)}/2026`,
      processo: `00100.${String(100000 + ((seed + idx) % 5000)).padStart(6, '0')}/2026-${pad2((seed + idx) % 99)}`,
      orgaoEntidade: orgao,
      unidadeOrgao: unidade,
      modalidadeId: mod.id,
      modalidadeNome: mod.nome,
      modoDisputaNome: mod.id === 6 ? 'Aberto' : 'Não se aplica',
      situacaoCompraNome: pick(rng, situacoes),
      tipoInstrumentoConvocatorioNome: pick(rng, instrumentos),
      amparoLegal: amparo,
      srp: rng() > 0.55,
      objetoCompra: pick(rng, objetos),
      valorTotalEstimado: Number(`${valorBase}.${centavos}`),
      valorTotalHomologado: homologado ? Number(`${Math.max(valorBase - desconto, 1000)}.${centavos}`) : null,
      dataPublicacaoPncp: `2026-${pad2(month)}-${pad2(day)}T${pad2(hour)}:${pad2(min)}:00`,
      dataAberturaProposta: `2026-${pad2(month)}-${pad2(Math.min(day + 10, 28))}T09:00:00`,
    });
    text = records.length === 1 ? JSON.stringify(records[0], null, 2) : JSON.stringify(records, null, 2);
    idx++;
  }
  return encoder.encode(`${text}\n`);
}

/**
 * Gera um pequeno lote sintético de logs NDJSON com tamanho alvo aproximado (1–10 KB).
 */
function buildSingleLogsBatch(seed, targetBytes) {
  const rng = createMulberry32(seed);
  const levels = ['INFO', 'INFO', 'INFO', 'INFO', 'WARN', 'ERROR'];
  const services = ['api-gateway', 'auth-service', 'ingestion-worker', 'report-exporter', 'audit-verifier'];
  const regions = ['sa-east-1', 'us-east-1', 'eu-central-1'];
  const routes = [
    '/api/v2/contracts',
    '/api/v2/contracts/search',
    '/api/v2/items/batch',
    '/api/v2/reports/daily',
    '/api/v2/health',
  ];
  const methods = ['GET', 'GET', 'GET', 'POST'];
  const msgs = [
    'requisicao processada com sucesso',
    'cache miss na consulta indexada; lendo repositorio primario',
    'payload recebido acima do limiar recomendado para log completo',
    'verificacao de integridade concluida sem divergencias',
    'tempo limite atingido ao consultar servico secundario; retry agendado',
    'lote sincronizado e persistido com confirmacao local',
  ];

  const lines = [];
  let total = 0;
  let seq = seed % 50000;
  while (total < targetBytes) {
    const day = 1 + (Math.floor(seq / 86400) % 28);
    const secOfDay = seq % 86400;
    const hh = Math.floor(secOfDay / 3600);
    const mm = Math.floor((secOfDay % 3600) / 60);
    const ss = secOfDay % 60;
    const level = pick(rng, levels);
    const status = level === 'ERROR' ? pick(rng, [500, 502, 504]) : level === 'WARN' ? pick(rng, [429, 200]) : 200;
    const line = JSON.stringify({
      ts: `2026-12-${pad2(day)}T${pad2(hh)}:${pad2(mm)}:${pad2(ss)}.${String((seq * 137) % 1000).padStart(3, '0')}Z`,
      level,
      service: pick(rng, services),
      env: 'production',
      region: pick(rng, regions),
      host: `node-${pad2(randInt(rng, 1, 8))}.internal`,
      method: pick(rng, methods),
      route: pick(rng, routes),
      status,
      latency_ms: level === 'ERROR' ? randInt(rng, 850, 3000) : randInt(rng, 4, 180),
      request_id: `req-${String(1000000 + (seq % 50000)).padStart(7, '0')}`,
      msg: pick(rng, msgs),
    });
    lines.push(line);
    total += encoder.encode(line).byteLength + 1;
    seq += randInt(rng, 1, 5);
  }
  return encoder.encode(`${lines.join('\n')}\n`);
}

/**
 * Amostras determinísticas DISJUNTAS (seed `CORPUS_SEED ^ 0xD1C7`) exclusivas para treino do
 * dicionário de nicho (nunca usadas na avaliação). Zero dados reais, zero rede.
 */
export const DICT_TRAIN_SEED = CORPUS_SEED ^ 0xd1c7;

export function generateDictTrainingSamples(samplesPerNiche = 120) {
  const samples = [];
  for (let i = 0; i < samplesPerNiche; i++) {
    const targetJson = 1200 + (i % 5) * 800; // ~1.2 KB a ~4.4 KB
    samples.push(buildSingleLicitacaoBatch(DICT_TRAIN_SEED + i * 17, targetJson));
    const targetLog = 1000 + (i % 5) * 600; // ~1.0 KB a ~3.4 KB
    samples.push(buildSingleLogsBatch(DICT_TRAIN_SEED + 100_000 + i * 29, targetLog));
  }
  return samples;
}

/**
 * Corpus pequeno de avaliação (registros individuais e micro-lotes de 1–10 KB),
 * com seeds disjuntas das amostras de treino (sem overfitting / sem maquiar ganho).
 */
export const SMALL_EVAL_SEED = CORPUS_SEED ^ 0x5a11;

export function generateSmallCorpora() {
  const targets = [
    1200, 1500, 1800, 2200, 2800, 3200, 3800, 4400, 5000, 5600,
    6200, 6800, 7400, 8000, 8600, 9200, 9500, 2500, 4000, 7000,
  ];
  const licitacoes = targets.map((target, idx) => {
    const bytes = buildSingleLicitacaoBatch(SMALL_EVAL_SEED + idx * 31, target);
    return {
      id: `licitacao-${String(idx + 1).padStart(2, '0')}`,
      nicho: 'json-licitacoes',
      bytes,
      byteLength: bytes.byteLength,
      sha256: sha256Hex(bytes),
    };
  });
  const logs = targets.map((target, idx) => {
    const bytes = buildSingleLogsBatch(SMALL_EVAL_SEED + 200_000 + idx * 37, target);
    return {
      id: `logs-${String(idx + 1).padStart(2, '0')}`,
      nicho: 'logs-ndjson',
      bytes,
      byteLength: bytes.byteLength,
      sha256: sha256Hex(bytes),
    };
  });
  return [...licitacoes, ...logs];
}
