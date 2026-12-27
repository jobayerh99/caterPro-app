import React from 'react';
import { requireRole } from "@/lib/core/server";
import { LogoutButton } from "@/components/auth/logout-button";

const CustomerDashboardPage = async () => {
    await requireRole(["customer"], "/dashboard/customer-dashboard");

    return (
        <div className="flex items-center justify-between p-6">
            <div>CustomerDashboardPage</div>
            <LogoutButton />
        </div>
    );
};

export default CustomerDashboardPage;
