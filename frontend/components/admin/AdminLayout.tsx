'use client';

import { ReactNode, createContext, useContext, useState } from 'react';
import AdminSidebar from './AdminSidebar';

interface AdminLayoutContextType {
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

const AdminLayoutContext = createContext<AdminLayoutContextType>({
  sidebarCollapsed: false,
  setSidebarCollapsed: () => {},
});

export const useAdminLayout = () => useContext(AdminLayoutContext);

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <AdminLayoutContext.Provider value={{ sidebarCollapsed, setSidebarCollapsed }}>
      <div className="min-h-screen bg-black">
        <AdminSidebar />
        <main className={`transition-all duration-300 ${
          sidebarCollapsed 
            ? 'lg:pl-20' 
            : 'lg:pl-64'
        }`}>
          <div className="p-4 sm:p-6 md:p-8">
            {children}
          </div>
        </main>
      </div>
    </AdminLayoutContext.Provider>
  );
}

