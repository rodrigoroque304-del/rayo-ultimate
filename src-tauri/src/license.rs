//! Offline activation: a key is an Ed25519 signature over this PC's code and an expiry date.
//! Only the public half lives here; keys are made with the seller's private generator.
use ed25519_dalek::{Signature, VerifyingKey};
use sha2::{Digest, Sha256};

pub const PUBLIC_KEY: &str = "31c129e7e0504c43f31f7ccbe7655d664412a52ca46e32eda9c380273da19db7";

fn unhex<const N: usize>(text: &str) -> Option<[u8; N]> {
    if text.len() != N * 2 || !text.is_ascii() {
        return None;
    }
    let mut out = [0u8; N];
    for (i, byte) in out.iter_mut().enumerate() {
        *byte = u8::from_str_radix(&text[i * 2..i * 2 + 2], 16).ok()?;
    }
    Some(out)
}

/// 16 characters that identify this Windows installation.
pub fn code_from(machine_id: &str) -> String {
    Sha256::digest(machine_id.as_bytes()).iter().take(8).map(|b| format!("{b:02X}")).collect()
}

/// A key is "<expiry yyyymmdd, or 0 for never>.<signature in hex>".
pub fn valid(public: &str, key: &str, code: &str, today: u32) -> bool {
    let check = || -> Option<bool> {
        let (expiry, signature) = key.trim().split_once('.')?;
        let until: u32 = expiry.parse().ok()?;
        let public = VerifyingKey::from_bytes(&unhex::<32>(public)?).ok()?;
        let signature = Signature::from_bytes(&unhex::<64>(signature)?);
        let message = format!("RAYO1|{code}|{expiry}");
        Some(public.verify_strict(message.as_bytes(), &signature).is_ok() && (until == 0 || today <= until))
    };
    check() == Some(true)
}

#[cfg(test)]
mod tests {
    #[test]
    fn public_key_was_pasted() {
        assert!(super::unhex::<32>(super::PUBLIC_KEY).is_some(), "Pega tu clave publica en src-tauri/src/license.rs");
    }
}
