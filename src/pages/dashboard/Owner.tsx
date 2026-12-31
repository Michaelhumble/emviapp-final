import AccountHome from '@/components/launch/AccountHome';
import { launch } from '@/components/launch/visibility';
import React, { useEffect } from 'react';
import BillionaireClubDashboard from "@/components/dashboard/salon/BillionaireClubDashboard";

const OwnerDashboard = () => {
  useEffect(() => {
    document.title = "Billionaire Club Salon Dashboard | EmviApp";
  }, []);

  return <BillionaireClubDashboard />;
};

export default function LaunchOwner() {
  return launch.compactAccounts ? <AccountHome mode="salon" /> : <OwnerDashboard />;
}
