import { WelcomeMessage } from "@/features/welcome/welcome-message";
import { getCurrentUserName } from "@/lib/session-user";

export default async function HomePage() {
  const name = await getCurrentUserName();

  return <WelcomeMessage name={name} />;
}
