
import { useEffect, useState } from "react";
import { Bell, Search, UserCircle } from "lucide-react";
import api from "../services/api";

interface NavbarProps {
  userName?: string;
}

function Navbar({ userName = "User" }: NavbarProps) {
  const [profileName, setProfileName] = useState(userName);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/profile");

        if (response.data?.user?.name) {
          setProfileName(response.data.user.name);
        }
      } catch (error) {
        console.error("Unable to load navbar profile:", error);
      }
    };

    void fetchProfile();
  }, []);

  return (
    <header className="flex flex-col gap-4 border-b border-slate-200 bg-white px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div>
        <h2 className="text-xl font-bold text-slate-900">
          Financial Overview
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Welcome back, {profileName}!
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative hidden md:block">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            placeholder="Search transactions..."
            className="w-64 rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-emerald-500"
          />
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
        >
          <Bell size={19} />
        </button>

        <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2">
          <UserCircle size={23} className="text-emerald-600" />

          <span className="hidden text-sm font-medium text-slate-700 sm:block">
            {profileName}
          </span>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
