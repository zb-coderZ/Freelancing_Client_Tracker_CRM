import { Moon, Sun, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import GoogleSheetsIntegration from '../components/GoogleSheetsIntegration';

export default function Settings() {
  const { darkMode, toggleTheme } = useTheme();
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Manage your app preferences</p>
      </div>

      <div className="card divide-y divide-gray-100 dark:divide-navy-700">
        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            {darkMode ? (
              <Moon className="h-5 w-5 text-gray-500" />
            ) : (
              <Sun className="h-5 w-5 text-gray-500" />
            )}
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Dark Mode</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Switch between light and dark themes
              </p>
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative h-6 w-11 rounded-full transition ${darkMode ? 'bg-brand-600' : 'bg-gray-300'}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${darkMode ? 'translate-x-5' : 'translate-x-0.5'}`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between p-5">
          <div className="flex items-center gap-3">
            <LogOut className="h-5 w-5 text-red-500" />
            <div>
              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Log Out</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Sign out of your account on this device
              </p>
            </div>
          </div>
          <button onClick={handleLogout} className="btn-danger !px-4 !py-2">
            Log Out
          </button>
        </div>
      </div>

      <GoogleSheetsIntegration />
    </div>
  );
}
