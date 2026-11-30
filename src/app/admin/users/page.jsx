import UserTable from '@/features/admin/UserTable';
import { getAdminUserList } from '@/server/admin';

export default async function UsersManagement() {
    const users = await getAdminUserList();

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold">Gestion des utilisateurs</h1>
            <UserTable users={users} />
        </div>
    );
}
