import * as anchor from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";
import { getAccount, getAssociatedTokenAddressSync } from "@solana/spl-token";

const main = async () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.AbcStaking as anchor.Program;
  const wallet = provider.wallet as anchor.Wallet;

  // ABC Mint address (from create-mint)
  const mint = new PublicKey("Hhu6eRTjZkqJEZNkgFF8PX7yNcwVkjZ7pUBDbmXMebHm");

  // Derive Pool PDA
  const [poolPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("pool"), mint.toBuffer()],
    program.programId
  );

  // Wallet ATA
  const walletAta = getAssociatedTokenAddressSync(mint, wallet.publicKey);

  // Vault ATA owned by Pool
  const vaultAta = getAssociatedTokenAddressSync(mint, poolPda, true);

  // Fetch balances
  const walletAccount = await getAccount(provider.connection, walletAta);
  const vaultAccount = await getAccount(provider.connection, vaultAta);

  console.log("📊 Balances:");
  console.log(
    `   Wallet ATA: ${walletAta.toBase58()} -> ${Number(
      walletAccount.amount
    )} ABC`
  );
  console.log(
    `   Vault ATA:  ${vaultAta.toBase58()} -> ${Number(
      vaultAccount.amount
    )} ABC`
  );
};

main().catch((err) => console.error(err));
