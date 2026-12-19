import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma";
import { checkUser } from "@/lib/checkuser";

// Returns the signed-in user's DB record (creating it if needed). Throws if not signed in.
export async function getAuthedUser() {
  const { userId } = await auth();
  if (!userId) throw new Error("Unauthorized");

  const user =
    (await db.user.findUnique({ where: { clerkUserId: userId } })) ||
    (await checkUser());

  if (!user) throw new Error("User not found");
  return user;
}
