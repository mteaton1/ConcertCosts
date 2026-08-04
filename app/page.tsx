import { LoginForm } from "@/components/LoginForm";

export default function HomePage() {
  // Keep this page static/simple so Vercel never 500s on "/".
  // Middleware redirects logged-in users to /dashboard.
  return <LoginForm />;
}
