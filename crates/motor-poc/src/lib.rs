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
}
