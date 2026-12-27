import React from 'react';
import { requireRole } from "@/lib/core/server";
import { LogoutButton } from "@/components/auth/logout-button";

const AdminDashboardPage = async () => {
    await requireRole(["admin"], "/dashboard/admin-dashboard");

    return (
        <div className="flex items-center justify-between p-6">
            <div>AdminDashboardPage</div>
            <LogoutButton />
        </div>
    );
};

export default AdminDashboardPage;
