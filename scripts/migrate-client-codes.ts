import clientPromise from "@/lib/mongodb";
import { USERS_COLLECTION } from "@/lib/users";
import type { UserDocument } from "@/types/user";

const PREFIX = "CL-013";

async function run() {
  const client = await clientPromise;
  const db = client.db("bi013");
  const users = db.collection<UserDocument>(USERS_COLLECTION);

  await users.createIndex({ clientCode: 1 }, { unique: true, sparse: true });

  const latestWithCode = await users
    .find({ clientCode: { $regex: `^${PREFIX}-\\d{4}$` } })
    .sort({ clientCode: -1 })
    .limit(1)
    .next();

  let sequence = latestWithCode?.clientCode ? Number(latestWithCode.clientCode.split("-").pop()) : 0;
  const cursor = users
    .find({ $or: [{ clientCode: { $exists: false } }, { clientCode: "" }] })
    .sort({ createdAt: 1 });

  let updated = 0;
  for await (const user of cursor) {
    sequence += 1;
    const clientCode = `${PREFIX}-${String(sequence).padStart(4, "0")}`;
    await users.updateOne({ _id: user._id }, { $set: { clientCode, updatedAt: new Date() } });
    updated += 1;
  }

  console.log(`Migração concluída. Usuários atualizados: ${updated}`);
}

void run()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Falha na migração de clientCode:", error);
    process.exit(1);
  });
