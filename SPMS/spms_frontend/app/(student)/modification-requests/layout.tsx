import DashboardLayout from "../../../components/layouts/DashboardLayout";

export default function Layout({ children }: { children: React.ReactNode }) {
  // We use the root student layout for requests too, so just pass children.
  return <>{children}</>;
}
