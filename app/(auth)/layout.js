const AuthLayout = ({ children }) => {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      {children}
    </div>
  );
};

export default AuthLayout;
