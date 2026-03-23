// config dot env

import { configDotenv } from "dotenv";

configDotenv();

import {
  createSolanaRpc,
  createKeyPairFromBytes,
  getAddressFromPublicKey,
} from "@solana/kit";

import {
  findAssociatedTokenPda,
  TOKEN_PROGRAM_ADDRESS,
} from "@solana-program/token";

const rpc = createSolanaRpc("https://api.devnet.solana.com");

const main = async () => {
  const secretKeyBytes = new Uint8Array(JSON.parse(process.env.SECRET_KEY));

  const keypair = await createKeyPairFromBytes(secretKeyBytes);
  const publicKey2 = await getAddressFromPublicKey(keypair.publicKey);
  console.log("Public Key:", publicKey2);

  // SOL balance
  const balance = await rpc.getBalance(publicKey2).send();
  console.log("Balance:", Number(balance.value) / 1_000_000_000, "SOL");

  // ✅ tokenProgram is required
  const [ataAddress] = await findAssociatedTokenPda({
    mint: "3JYNHp8ehY2h8QeU92BTKf9dDjGBFuDT68xYUX2cx8Cy",
    owner: publicKey2,
    tokenProgram: TOKEN_PROGRAM_ADDRESS, // ✅ imported constant, avoids hardcoding
  });

  console.log("get ata account Info");
  const ataInfo = await rpc
    .getAccountInfo(ataAddress, {
      encoding: "base64", // ✅ base64 is the standard encoding for account data
    })
    .send();
  console.log("ATA Info:", ataInfo);

  console.log("ATA Address:", ataAddress);

  // ✅ Actually fetch the token balance
  const tokenBalance = await rpc.getTokenAccountBalance(ataAddress).send();
  console.log(
    "Token Balance:",
    Number(tokenBalance.value.amount) / 10 ** tokenBalance.value.decimals,
    "tokens",
  );
};

main();
