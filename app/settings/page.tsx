import Sidebar from "../components/Sidebar";

export default function SettingsPage() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
          <p className="text-gray-500 mt-1">System configuration</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 max-w-2xl space-y-6">
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">CollectiveAccess Connection</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">API Base URL</label>
                <input
                  type="text"
                  placeholder="http://localhost:8080/providence"
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/20 focus:border-[#1a1a2e]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">API Username</label>
                <input
                  type="text"
                  placeholder="admin"
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/20 focus:border-[#1a1a2e]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">API Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full border border-gray-200 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1a1a2e]/20 focus:border-[#1a1a2e]"
                />
              </div>
              <button className="bg-[#1a1a2e] text-white px-5 py-2.5 rounded-lg text-sm font-medium hover:bg-[#2a2a4e] transition-colors">
                Save & Test Connection
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}