
import "server-only";

import { adminDb } from "@/lib/firebase/admin";
import type { ProfileData, UserProfile } from "./profile";

export async function getAdminUserProfile(
  userId: string
): Promise<ProfileData | null> {
  const profileRef = adminDb
    .collection("profiles")
    .doc(userId);

  const snapshot = await profileRef.get();

  if (!snapshot.exists) {
    return null;
  }

  const profile = snapshot.data() as UserProfile;

  return profile.data ?? null;
}
