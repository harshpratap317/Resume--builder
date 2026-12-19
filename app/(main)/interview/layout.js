import { Suspense } from "react";
import { redirect } from "next/navigation";
import { BarLoader } from "react-spinners";
import { getUserOnboardingStatus } from "@/actions/user";

export default async function Layout({ children }) {
  const { isOnboarded } = await getUserOnboardingStatus();
  if (!isOnboarded) redirect("/onboarding");

  return (
    <div className="px-5">
      <Suspense
        fallback={<BarLoader className="mt-4" width={"100%"} color="gray" />}
      >
        {children}
      </Suspense>
    </div>
  );
}