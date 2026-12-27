import React from 'react';
import { requireRole } from "@/lib/core/server";
import { LogoutButton } from "@/components/auth/logout-button";

const ManagerDashboardPage = async () => {
    await requireRole(["manager"], "/dashboard/manager-dashboard");

    return (
        <div className="flex items-center justify-between p-6">
            <div>ManagerDashboardPage</div>
            <LogoutButton />
        </div>
    );
};

export default ManagerDashboardPage;
