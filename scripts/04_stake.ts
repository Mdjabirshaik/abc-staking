import * as anchor from "@coral-xyz/anchor";
import { PublicKey } from "@solana/web3.js";

async function main() {
  const provider = anchor.AnchorProvider.env();
  anchor.setProvider(provider);
  const program = anchor.workspace.AbcStaking as anchor.Program;
  const wallet = provider.wallet as anchor.Wallet;

  // 👇 ABC Mint
  const mint = new PublicKey("B6dtGsK7dt2Ls6Jj7iALApwnApyTjWjStdpCSWtdYzcp");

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

  // User’s ATA (token account)
  const userAta = await anchor.utils.token.associatedAddress({
    mint,
    owner: wallet.publicKey,
  });

  // Vault ATA (from init-pools logs)
  const vault = new PublicKey("3gvpCtuJBSAXgkRzZ61gnoYd3Po1iPrCXiEuVSFgfH29");

  console.log("📢 Staking 100 ABC into pool:", pool.toBase58());

  const tx = await program.methods
    .stake(new anchor.BN(100)) // 👈 stake 100 tokens
    .accounts({
      user: wallet.publicKey,
      userAta,
      vault,
      pool,
      userStake,
      tokenProgram: anchor.utils.token.TOKEN_PROGRAM_ID,
    })
    .rpc();

  console.log("✅ Staked 100 ABC tokens!");
  console.log("Tx:", tx);
}

main().catch(console.error);
