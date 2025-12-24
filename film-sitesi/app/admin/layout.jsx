import AdminLayout from '@/Component/Admin/Layout/AdminLayout.jsx';

export default function Layout({ children }) {
  return (
    <AdminLayout>
      {children}
    </AdminLayout>
  );
}