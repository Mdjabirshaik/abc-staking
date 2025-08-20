const anchor = require("@coral-xyz/anchor");

describe("abc-staking", () => {
  // Configure the client to use the local cluster.
  anchor.setProvider(anchor.AnchorProvider.env());

  it("Is initialized!", async () => {
    // Add your test here.
    const program = anchor.workspace.abcStaking;
    const tx = await program.methods.initialize().rpc();
    console.log("Your transaction signature", tx);
  });
});
