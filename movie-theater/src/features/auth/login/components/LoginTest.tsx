import { useAppDispatch } from "@/app/hooks/useRedux";
import { login } from "@/app/store/slices/authSlice";
import { authService } from "@/services/auth";
import { getUserProfile } from "@/services/user/infouser";
import React, { useState } from "react";

const LoginTest: React.FC = () => {
  const dispatch = useAppDispatch();
  const [loading, setLoading] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    setLogs((prev) => [
      ...prev,
      `${new Date().toLocaleTimeString()}: ${message}`,
    ]);
  };

  const testLogin = async () => {
    setLoading(true);
    setLogs([]);

    try {
      addLog("🔄 Starting login test...");

      // Test login với member
      const loginResult = await dispatch(
        login({
          username: "member01",
          password: "password123",
        })
      );

      addLog(
        `✅ Login result: ${
          login.fulfilled.match(loginResult) ? "SUCCESS" : "FAILED"
        }`
      );

      if (login.fulfilled.match(loginResult)) {
        addLog("🔍 Testing getUserProfile...");

        try {
          const profileResult = await getUserProfile();
          addLog(
            `✅ Profile result: ${profileResult.success ? "SUCCESS" : "FAILED"}`
          );
          if (!profileResult.success) {
            addLog(`❌ Profile error: ${profileResult.error}`);
          }
        } catch (profileError) {
          addLog(`❌ Profile error: ${profileError}`);
        }

        addLog("🔍 Testing getCurrentUser...");
        try {
          const currentUserResult = await authService.getCurrentUser();
          addLog(
            `✅ getCurrentUser result: ${
              currentUserResult.success ? "SUCCESS" : "FAILED"
            }`
          );
        } catch (currentUserError) {
          addLog(`❌ getCurrentUser error: ${currentUserError}`);
        }
      } else {
        addLog(`❌ Login failed: ${loginResult.payload}`);
      }
    } catch (error) {
      addLog(`❌ Test error: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Login Test Component</h1>

      <div className="mb-4">
        <button
          onClick={testLogin}
          disabled={loading}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
        >
          {loading ? "Testing..." : "Test Login Flow"}
        </button>

        <button
          onClick={clearLogs}
          className="ml-2 px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
        >
          Clear Logs
        </button>
      </div>

      <div className="bg-gray-100 p-4 rounded max-h-96 overflow-y-auto">
        <h2 className="font-bold mb-2">Test Logs:</h2>
        {logs.length === 0 ? (
          <p className="text-gray-500">
            No logs yet. Click "Test Login Flow" to start.
          </p>
        ) : (
          <div className="space-y-1">
            {logs.map((log, index) => (
              <div key={index} className="text-sm font-mono">
                {log}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginTest;
