import { NavLink } from "react-router-dom";
import { BookOpen, Calendar, CheckSquare, Settings, Users, BrainCircuit, LineChart, Home } from "lucide-react";

export default function Sidebar() {
  const links = [
    { to: "/dashboard", icon: Home, label: "Dashboard" },
    { to: "/daily-log", icon: Calendar, label: "Daily Log" },
    { to: "/diary", icon: BookOpen, label: "Diary Archive" },
    { to: "/people", icon: Users, label: "People CRM" },
    { to: "/tasks", icon: CheckSquare, label: "Tasks" },
    { to: "/learning", icon: BrainCircuit, label: "Learning Memory" },
    { to: "/weekly-insights", icon: LineChart, label: "Weekly Insights" },
  ];

  return (
    <aside className="w-64 border-r border-slate-200 flex flex-col h-full bg-white">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center text-white font-bold">O</div>
          <h1 className="text-lg font-semibold tracking-tight">Personal OS</h1>
        </div>
      </div>
      <nav className="flex-1 px-4 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors ${
                isActive
                  ? "bg-slate-100 text-slate-900 font-medium"
                  : "text-slate-500 hover:bg-slate-50"
              }`
            }
          >
            <link.icon className="w-4 h-4" />
            {link.label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-slate-100">
        <NavLink
            to="/settings"
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 text-sm rounded-md transition-colors ${
                isActive
                  ? "bg-slate-100 text-slate-900 font-medium"
                  : "text-slate-500 hover:bg-slate-50"
              }`
            }
          >
            <Settings className="w-4 h-4" />
            Settings
          </NavLink>
      </div>
    </aside>
  );
}
