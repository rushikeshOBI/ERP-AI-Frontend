// components/ui/navbar.tsx
import Link from "next/link";

export default function Navbar() {
  return (
    <aside className="h-screen w-64 bg-green-100 border-r flex flex-col">
      {/* Logo / Title */}
      <div className="h-16 flex items-center justify-center border-b text-lg font-bold text-green-700">
        LIMS ERP
      </div>

      {/* Nav Links */}
      <nav className="flex-1 p-4 space-y-2">
        <Link href="/dashboard" className="block p-2 rounded hover:bg-green-200">
          Dashboard
        </Link>
        <Link href="/user-task-list" className="block p-2 rounded hover:bg-green-200">
          User Task List
        </Link>
        <Link href="/inventory" className="block p-2 rounded hover:bg-green-200">
          Inventory
        </Link>
        <Link href="/procurement" className="block p-2 rounded hover:bg-green-200">
          Procurement
        </Link>
        <Link href="/bu-level" className="block p-2 rounded hover:bg-green-200">
          BU Level
        </Link>
        <Link href="/user-management" className="block p-2 rounded hover:bg-green-200">
          User Management
        </Link>
        {/* Add more links as needed */}
      </nav>

      {/* Footer (optional) */}
      <div className="p-4 border-t text-sm text-gray-600">
        © 2025 LIMS ERP
      </div>
    </aside>
  );
}