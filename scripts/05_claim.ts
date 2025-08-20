import * as anchor from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

async function main() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.AbcStaking as anchor.Program;
  const wallet = provider.wallet as anchor.Wallet;

  // 👇 ABC Mint
  const mint = new PublicKey("Hhu6eRTjZkqJEZNkgFF8PX7yNcwVkjZ7pUBDbmXMebHm");

  // Derive Pool PDA
  const [pool] = PublicKey.findProgramAddressSync(
    [Buffer.from("pool"), mint.toBuffer()],
    program.programId
  );

  // Derive UserStake PDA
  const [userStake] = PublicKey.findProgramAddressSync(
    [Buffer.from("user"), wallet.publicKey.toBuffer(), pool.toBuffer()],
    program.programId
  );

  // User’s ATA
  const userAta = await anchor.utils.token.associatedAddress({
    mint,
    owner: wallet.publicKey,
  });

  // Vault ATA (from init-pools logs)
  const vault = new PublicKey("4wSY4UKrM5xfGSJoTUF4cLBfaHENjnBLfKNFeUiEVSvc");

  console.log("📢 Claiming rewards from pool:", pool.toBase58());

  const tx = await program.methods
    .claim()
    .accounts({
      user: wallet.publicKey,
      userAta,
      vault,
      pool,
      userStake,
      tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
    })
    .rpc();

  console.log("✅ Rewards claimed!");
  console.log("Tx:", tx);
}

main().catch(console.error);
