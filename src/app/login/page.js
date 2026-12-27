import LoginView from "@/components/auth/LoginView";

export const metadata = {
  title: "Log in",
  description: "Log in to CoolGuide or create a free account to keep finding products after your first three.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return (
    <div className="container-page py-12 sm:py-20">
      <h1 className="h-display text-[clamp(2rem,4.2vw,3rem)]">Your CoolGuide account</h1>
      <p className="lead mb-8 mt-4 max-w-xl">Your first three finds don&apos;t need one. After that, log in and carry on for free.</p>
      <LoginView />
    </div>
  );
}
