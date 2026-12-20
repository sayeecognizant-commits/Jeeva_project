import { getOptionalUser } from "@/lib/security/auth-guard";
import { apiSuccess } from "@/lib/security/errors";

export async function GET(request: Request) {
  const user = await getOptionalUser(request);
  return apiSuccess({ user });
}
