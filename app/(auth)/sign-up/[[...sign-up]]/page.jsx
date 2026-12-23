import { ClerkAuthView } from "@/components/clerk-auth-view";

export const metadata = {
  title: "Sign Up",
};

export default function Page() {
  return <ClerkAuthView mode="sign-up" />;
}
