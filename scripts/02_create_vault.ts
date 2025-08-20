import * as anchor from "@coral-xyz/anchor";
import { getOrCreateAssociatedTokenAccount } from "@solana/spl-token";

(async () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const wallet = provider.wallet as anchor.Wallet;
  const connection = provider.connection;

  // ABC Mint address from 01_create_mint.ts
  const mint = new anchor.web3.PublicKey(
    "B6dtGsK7dt2Ls6Jj7iALApwnApyTjWjStdpCSWtdYzcp"
  );

  // Vault owner (for now use your wallet, later can be PDA)
  const vaultOwner = wallet.publicKey;

  // Create vault ATA
  const vaultAta = await getOrCreateAssociatedTokenAccount(
    connection,
    wallet.payer,
    mint,
    vaultOwner
  );

  console.log("Vault ATA:", vaultAta.address.toBase58());
})();
