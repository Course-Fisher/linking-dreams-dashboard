import { createFileRoute } from "@tanstack/react-router";
import { Button } from "#/components/ui/button";
import { authClient } from "#/lib/auth-client";

export const Route = createFileRoute("/")({ component: App });

function App() {
  const {
    data: session,
    isPending, //loading state
    error, //error object
    refetch, //refetch the session
  } = authClient.useSession();

  async function handleLogin() {
    await authClient.signIn.email({
      email: "nabindhami619@gmail.com",
      password: "nabindhami619@gmail.com",
    });
  }

  return (
    <main>
      <Button onClick={handleLogin}>Login</Button>
    </main>
  );
}
