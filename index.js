import {
  createSolanaRpc,
  createKeyPairFromBytes,
  getAddressFromPublicKey,
  generateKeyPair,
} from "@solana/kit";
import { findAssociatedTokenPda, TOKEN_PROGRAM_ADDRESS } from "@solana-program/token";

const rpc = createSolanaRpc("https://api.devnet.solana.com");
const LAMPORTS_PER_SOL = 1_000_000_000;

const getTokenBalance = async (mintAddress, walletAddress) => {
  const [ataAddress] = await findAssociatedTokenPda({
    mint: mintAddress,
    owner: walletAddress,
    tokenProgram: TOKEN_PROGRAM_ADDRESS,
  });

  console.log("ATA Address:", ataAddress);

  // ✅ Guard: ATA may not exist if wallet never received this token
  try {
    const balance = await rpc.getTokenAccountBalance(ataAddress).send();
    console.log(
      "Token Balance:",
      Number(balance.value.amount) / 10 ** balance.value.decimals,
      "tokens"
    );
  } catch (e) {
    console.log("Token account does not exist for this wallet.");
  }
};

const main = async () => {
 

  const keypair = await generateKeyPair();
  const publicKeyBase58 = await getAddressFromPublicKey(keypair.publicKey);
  console.log("Public Key:", publicKeyBase58);

  const balance = await rpc.getBalance(publicKeyBase58).send();
  console.log("Balance:", Number(balance.value) / LAMPORTS_PER_SOL, "SOL");

  await getTokenBalance(
    "3JYNHp8ehY2h8QeU92BTKf9dDjGBFuDT68xYUX2cx8Cy",
    publicKeyBase58
  );
};

main();