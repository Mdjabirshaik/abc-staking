import * as anchor from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

async function main() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.AbcStaking as anchor.Program;
  const wallet = provider.wallet as anchor.Wallet;

  // 👇 Use the ABC Mint address you created in create-mint
  const mint = new PublicKey("B6dtGsK7dt2Ls6Jj7iALApwnApyTjWjStdpCSWtdYzcp");

  // Derive Pool PDA using [b"pool", mint]
  const [pool] = PublicKey.findProgramAddressSync(
    [Buffer.from("pool"), mint.toBuffer()],
    program.programId
  );

  // Derive UserStake PDA
  const [userStake] = PublicKey.findProgramAddressSync(
    [Buffer.from("user"), wallet.publicKey.toBuffer(), pool.toBuffer()],
    program.programId
  );

  console.log("📢 Initializing UserStake PDA:", userStake.toBase58());

  const tx = await program.methods
    .initializeUserStake() // ✅ camelCase
    .accounts({
      user: wallet.publicKey,
      pool,
      userStake,
      systemProgram: anchor.web3.SystemProgram.programId,
    })
    .rpc();

  console.log("✅ UserStake account initialized!");
  console.log("Tx:", tx);
}

main().catch(console.error);
