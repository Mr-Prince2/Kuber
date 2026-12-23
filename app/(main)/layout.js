import { checkUser } from "@/lib/checkUser";

const MainLayout = async ({ children }) => {
  await checkUser();
  return (
    <div className="container mx-auto max-w-7xl px-3.5 sm:px-6 py-5 sm:py-10 overflow-x-clip">
      {children}
    </div>
  );
};

export default MainLayout;
