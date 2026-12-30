use std::io::{Cursor, Read};
use wasm_bindgen::prelude::*;

/// Teto defensivo alinhado a CODEC_LIMITS.MAX_DECODED_BYTES (64 MiB).
const MAX_DECODED_BYTES: u64 = 64 * 1024 * 1024;

/// Comprime bytes arbitrarios usando zstd no nivel especificado (1..=22; 0 usa o padrao 3).
/// Zero rede, zero storage, zero telemetria.
#[wasm_bindgen]
pub fn comprimir(bytes: &[u8], nivel: i32) -> Result<Vec<u8>, JsValue> {
    if (bytes.len() as u64) > MAX_DECODED_BYTES {
        return Err(JsValue::from_str(
            "INPUT_LIMIT_EXCEEDED: entrada acima de 64 MiB",
        ));
    }
    if !(0..=22).contains(&nivel) {
        return Err(JsValue::from_str(
            "INVALID_LEVEL: nivel zstd deve estar entre 0 e 22",
        ));
    }

    zstd::bulk::compress(bytes, nivel)
        .map_err(|err| JsValue::from_str(&format!("ZSTD_COMPRESS_ERROR: {err}")))
}

/// Descomprime um frame zstd aplicando teto de 64 MiB na saida para conter decompression bombs.
/// Zero rede, zero storage, zero telemetria.
#[wasm_bindgen]
pub fn descomprimir(bytes: &[u8]) -> Result<Vec<u8>, JsValue> {
    if (bytes.len() as u64) > MAX_DECODED_BYTES {
        return Err(JsValue::from_str(
            "INPUT_LIMIT_EXCEEDED: entrada acima de 64 MiB",
        ));
    }

    let cursor = Cursor::new(bytes);
    let mut decoder = zstd::stream::Decoder::new(cursor)
        .map_err(|err| JsValue::from_str(&format!("ZSTD_DECODER_INIT_ERROR: {err}")))?;

    let mut limited = (&mut decoder).take(MAX_DECODED_BYTES + 1);
    let mut out = Vec::new();
    limited
        .read_to_end(&mut out)
        .map_err(|err| JsValue::from_str(&format!("ZSTD_DECOMPRESS_ERROR: {err}")))?;

    if (out.len() as u64) > MAX_DECODED_BYTES {
        return Err(JsValue::from_str(
            "OUTPUT_LIMIT_EXCEEDED: saida descomprimida excede 64 MiB",
        ));
    }

    Ok(out)
}

/// Comprime bytes arbitrarios usando zstd com dicionario treinado no nivel especificado (1..=22; 0 usa 3).
/// Zero rede, zero storage, zero telemetria.
#[wasm_bindgen]
pub fn comprimir_com_dicionario(
    bytes: &[u8],
    nivel: i32,
    dicionario: &[u8],
) -> Result<Vec<u8>, JsValue> {
    if (bytes.len() as u64) > MAX_DECODED_BYTES {
        return Err(JsValue::from_str(
            "INPUT_LIMIT_EXCEEDED: entrada acima de 64 MiB",
        ));
    }
    if !(0..=22).contains(&nivel) {
        return Err(JsValue::from_str(
            "INVALID_LEVEL: nivel zstd deve estar entre 0 e 22",
        ));
    }
    if dicionario.is_empty() {
        return Err(JsValue::from_str(
            "MISSING_DICTIONARY: dicionario zstd vazio",
        ));
    }

    let mut compressor = zstd::bulk::Compressor::with_dictionary(nivel, dicionario)
        .map_err(|err| JsValue::from_str(&format!("ZSTD_DICT_INIT_ERROR: {err}")))?;
    compressor
        .compress(bytes)
        .map_err(|err| JsValue::from_str(&format!("ZSTD_COMPRESS_ERROR: {err}")))
}

/// Descomprime um frame zstd usando dicionario treinado e teto de 64 MiB na saida.
/// Zero rede, zero storage, zero telemetria.
#[wasm_bindgen]
pub fn descomprimir_com_dicionario(bytes: &[u8], dicionario: &[u8]) -> Result<Vec<u8>, JsValue> {
    if (bytes.len() as u64) > MAX_DECODED_BYTES {
        return Err(JsValue::from_str(
            "INPUT_LIMIT_EXCEEDED: entrada acima de 64 MiB",
        ));
    }
    if dicionario.is_empty() {
        return Err(JsValue::from_str(
            "MISSING_DICTIONARY: dicionario zstd vazio",
        ));
    }

    let cursor = Cursor::new(bytes);
    let mut decoder = zstd::stream::Decoder::with_dictionary(cursor, dicionario)
        .map_err(|err| JsValue::from_str(&format!("ZSTD_DECODER_INIT_ERROR: {err}")))?;

    let mut limited = (&mut decoder).take(MAX_DECODED_BYTES + 1);
    let mut out = Vec::new();
    limited
        .read_to_end(&mut out)
        .map_err(|err| JsValue::from_str(&format!("ZSTD_DECOMPRESS_ERROR: {err}")))?;

    if (out.len() as u64) > MAX_DECODED_BYTES {
        return Err(JsValue::from_str(
            "OUTPUT_LIMIT_EXCEEDED: saida descomprimida excede 64 MiB",
        ));
    }

    Ok(out)
}

/// Treina um dicionario zstd a partir de amostras concatenadas e seus respectivos tamanhos em bytes.
/// Usa apenas `zstd::dict::from_continuous` (deterministico para as mesmas amostras).
#[wasm_bindgen]
pub fn treinar_dicionario(
    amostras_continuas: &[u8],
    tamanhos: &[u32],
    tamanho_max_bytes: u32,
) -> Result<Vec<u8>, JsValue> {
    if amostras_continuas.is_empty() || tamanhos.is_empty() {
        return Err(JsValue::from_str(
            "DICT_TRAIN_ERROR: amostras e tamanhos nao podem estar vazios",
        ));
    }
    if tamanho_max_bytes == 0 || (tamanho_max_bytes as u64) > 1024 * 1024 {
        return Err(JsValue::from_str(
            "DICT_TRAIN_ERROR: tamanho_max_bytes deve estar entre 1 e 1048576",
        ));
    }

    let sizes: Vec<usize> = tamanhos.iter().map(|&n| n as usize).collect();
    let total: Option<usize> = sizes.iter().try_fold(0usize, |acc, &n| acc.checked_add(n));
    match total {
        Some(sum) if sum == amostras_continuas.len() => {}
        _ => {
            return Err(JsValue::from_str(
                "DICT_TRAIN_ERROR: soma de tamanhos diverge do comprimento de amostras_continuas",
            ));
        }
    }

    zstd::dict::from_continuous(amostras_continuas, &sizes, tamanho_max_bytes as usize)
        .map_err(|err| JsValue::from_str(&format!("DICT_TRAIN_ERROR: {err}")))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn round_trip_basico() {
        let entrada = b"{\"status\":\"ativo\",\"tipo\":\"padrao\"}\n".repeat(100);
        for nivel in [1, 3, 19] {
            let comp = zstd::bulk::compress(&entrada, nivel).expect("compress ok");
            assert!(comp.len() < entrada.len());
            let rest = zstd::stream::decode_all(Cursor::new(&comp)).expect("decompress ok");
            assert_eq!(rest, entrada);
        }
    }

    #[test]
    fn round_trip_com_dicionario() {
        let sample = b"{\"orgao\":\"MINISTERIO DA FAZENDA\",\"modalidade\":\"Pregao - Eletronico\",\"situacao\":\"Divulgada no PNCP\",\"valor\":12500.50}\n";
        let mut continuous = Vec::new();
        let mut sizes = Vec::new();
        for i in 0..80 {
            let line = format!(
                "{{\"seq\":{},\"orgao\":\"MINISTERIO DA FAZENDA\",\"modalidade\":\"Pregao - Eletronico\",\"situacao\":\"Divulgada no PNCP\",\"valor\":{}.50}}\n",
                i,
                10000 + i
            );
            sizes.push(line.len());
            continuous.extend_from_slice(line.as_bytes());
        }
        let dict = zstd::dict::from_continuous(&continuous, &sizes, 8192).expect("train dict ok");
        assert!(!dict.is_empty());

        for nivel in [3, 19] {
            let mut compressor =
                zstd::bulk::Compressor::with_dictionary(nivel, &dict).expect("compressor ok");
            let comp = compressor.compress(sample).expect("compress ok");
            let mut decoder =
                zstd::stream::Decoder::with_dictionary(Cursor::new(&comp), &dict).expect("decoder ok");
            let mut rest = Vec::new();
            decoder.read_to_end(&mut rest).expect("decompress ok");
            assert_eq!(rest, sample);
        }
    }
}
