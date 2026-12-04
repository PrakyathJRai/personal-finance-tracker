
import { useEffect, useState } from "react";
import {
  UserRound,
  Lock,
  Settings as SettingsIcon,
  Save,
  Eye,
  EyeOff,
  LogOut,
} from "lucide-react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import api from "../services/api";

interface Profile {
  name: string;
  email: string;
}

function Settings() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<Profile>({
    name: "",
    email: "",
  });

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [currency, setCurrency] = useState(
    localStorage.getItem("preferredCurrency") || "INR"
  );

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/auth/profile");

        setProfile({
          name: response.data.user.name,
          email: response.data.user.email,
        });
      } catch (error: any) {
        toast.error(
          error.response?.data?.message || "Unable to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    void fetchProfile();
  }, []);

  const handleProfileUpdate = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    try {
      setSavingProfile(true);

      const response = await api.put("/auth/profile", profile);

      setProfile({
        name: response.data.user.name,
        email: response.data.user.email,
      });

      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Profile update failed"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (newPassword.length < 8) {
      toast.error("New password must contain at least 8 characters");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    try {
      setChangingPassword(true);

      const response = await api.put("/auth/change-password", {
        currentPassword,
        newPassword,
      });

      toast.success(response.data.message);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      localStorage.removeItem("token");
      navigate("/login", { replace: true });
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Password change failed"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  const handleCurrencyChange = (
    e: React.ChangeEvent<HTMLSelectElement>
  ) => {
    const selectedCurrency = e.target.value;

    setCurrency(selectedCurrency);
    localStorage.setItem("preferredCurrency", selectedCurrency);

    toast.success("Currency preference saved");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-slate-500">Loading account settings...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 md:flex">
      <Sidebar onLogout={handleLogout} />

      <main className="min-w-0 flex-1">
        <Navbar userName={profile.name || "User"} />

        <div className="mx-auto max-w-5xl space-y-7 p-5 sm:p-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Settings
            </h1>
            <p className="mt-2 text-sm text-slate-500">
              Manage your account, security and preferences.
            </p>
          </div>

          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <UserRound size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  Profile Information
                </h2>
                <p className="text-sm text-slate-500">
                  Update your personal account details.
                </p>
              </div>
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={profile.name}
                  onChange={(e) =>
                    setProfile({ ...profile, name: e.target.value })
                  }
                  minLength={2}
                  maxLength={50}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profile.email}
                  onChange={(e) =>
                    setProfile({ ...profile, email: e.target.value })
                  }
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                <Save size={17} />
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Lock size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  Change Password
                </h2>
                <p className="text-sm text-slate-500">
                  Keep your account secure with a strong password.
                </p>
              </div>
            </div>

            <form onSubmit={handlePasswordChange} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowCurrentPassword(!showCurrentPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-label="Toggle current password visibility"
                  >
                    {showCurrentPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    minLength={8}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 outline-none focus:border-emerald-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
                    aria-label="Toggle new password visibility"
                  >
                    {showNewPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  Use at least 8 characters.
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={changingPassword}
                className="rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                {changingPassword ? "Updating..." : "Update Password"}
              </button>
            </form>
          </section>

          <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center gap-3">
              <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                <SettingsIcon size={22} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  Preferences
                </h2>
                <p className="text-sm text-slate-500">
                  Customize how financial amounts are displayed.
                </p>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Display Currency
              </label>
              <select
                value={currency}
                onChange={handleCurrencyChange}
                className="w-full max-w-md rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-emerald-500"
              >
                <option value="INR">Indian Rupee (₹ INR)</option>
                <option value="USD">US Dollar ($ USD)</option>
                <option value="EUR">Euro (€ EUR)</option>
                <option value="GBP">British Pound (£ GBP)</option>
              </select>
              <p className="mt-2 text-xs text-slate-400">
                This preference is currently saved in this browser.
                Existing transaction amounts are not converted.
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-red-50 p-3 text-red-500">
                  <LogOut size={22} />
                </div>
                <div>
                  <h2 className="font-bold text-slate-900">
                    Sign Out
                  </h2>
                  <p className="text-sm text-slate-500">
                    Sign out of your FinTrack account on this device.
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="rounded-xl bg-red-50 px-5 py-3 font-semibold text-red-600 hover:bg-red-100"
              >
                Logout
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default Settings;
