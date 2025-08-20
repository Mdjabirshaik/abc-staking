import * as anchor from "@coral-xyz/anchor";
import {
  TOKEN_PROGRAM_ID,
  createMint,
  getOrCreateAssociatedTokenAccount,
  mintTo,
} from "@solana/spl-token";

(async () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const wallet = provider.wallet as anchor.Wallet;
  const connection = provider.connection;

  console.log("Wallet:", wallet.publicKey.toBase58());

  // 1. Create the ABC token mint
  const mint = await createMint(
    connection, // connection
    wallet.payer, // fee payer
    wallet.publicKey, // mint authority
    wallet.publicKey, // freeze authority
    6 // decimals
  );

  console.log("ABC Mint:", mint.toBase58());

  // 2. Create associated token account (ATA) for the wallet
  const ata = await getOrCreateAssociatedTokenAccount(
    connection,
    wallet.payer,
    mint,
    wallet.publicKey
  );

  console.log("Wallet ATA:", ata.address.toBase58());

  // 3. Mint 1,000,000 ABC tokens to your wallet
  await mintTo(
    connection,
    wallet.payer,
    mint,
    ata.address,
    wallet.publicKey,
    1_000_000_000_000 // considering 6 decimals → 1,000,000 tokens
  );

  console.log("Minted 1,000,000 ABC tokens to:", ata.address.toBase58());
})();
