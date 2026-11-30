import AdminShell from '@/features/admin/AdminShell';
import { requireAdminPage } from '@/server/auth';

export default async function AdminLayout({ children }) {
    const admin = await requireAdminPage();
    return <AdminShell adminFirstName={admin.firstName}>{children}</AdminShell>;
}
