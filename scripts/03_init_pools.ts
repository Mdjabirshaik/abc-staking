import * as anchor from "@coral-xyz/anchor";
import { PublicKey, SystemProgram } from "@solana/web3.js";
import { getAssociatedTokenAddressSync } from "@solana/spl-token";

const main = async () => {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);

  const program = anchor.workspace.AbcStaking as anchor.Program;
  const wallet = provider.wallet as anchor.Wallet;

  // ABC Mint address from create-mint
  const mint = new PublicKey("Hhu6eRTjZkqJEZNkgFF8PX7yNcwVkjZ7pUBDbmXMebHm");

  // Derive Pool PDA
  const [poolPda] = PublicKey.findProgramAddressSync(
    [Buffer.from("pool"), mint.toBuffer()],
    program.programId
  );

  // Derive Vault ATA owned by Pool PDA
  const vaultAta = getAssociatedTokenAddressSync(
    mint,
    poolPda,
    true // allow owner to be PDA
  );

  const rewardRate = new anchor.BN(10); // tokens/day
  const lockPeriod = new anchor.BN(2_592_000); // 30 days in seconds

  const tx = await program.methods
    .initializePool(rewardRate, lockPeriod)
    .accounts({
      payer: wallet.publicKey,
      mint,
      pool: poolPda,
      vault: vaultAta,
      systemProgram: SystemProgram.programId,
      tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
      associatedTokenProgram: anchor.utils.token.ASSOCIATED_PROGRAM_ID,
      rent: anchor.web3.SYSVAR_RENT_PUBKEY,
    })
    .rpc();

  console.log("✅ Pool A initialized (10% APY, 30-day lock)");
  console.log("Pool PDA:", poolPda.toBase58());
  console.log("Vault ATA:", vaultAta.toBase58());
  console.log("Tx:", tx);
};

main().catch((err) => console.error(err));
