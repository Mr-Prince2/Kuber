import { ClerkAuthView } from "@/components/clerk-auth-view";

export const metadata = {
  title: "Sign In",
};

export default function Page() {
  return <ClerkAuthView mode="sign-in" />;
}
