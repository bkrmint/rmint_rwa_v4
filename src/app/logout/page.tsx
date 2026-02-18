"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
// Assuming Alchemy Account Kit provides a hook to disconnect/logout
import { useDisconnect } from "@account-kit/react"; // Or similar hook from Alchemy
// For server-side cookie clearing, you'd call a Server Action
// import { clearAppSessionCookies } from '@/actions/authActions';

export default function LogoutPage() {
  const router = useRouter();
  const { disconnect, isLoading: isDisconnecting, error: disconnectError } = useDisconnect(); // Example hook
  const [logoutStatus, setLogoutStatus] = useState("Logging out...");

  useEffect(() => {
    const performLogout = async () => {
      try {
        setLogoutStatus("Clearing Alchemy session...");
        if (disconnect) {
          await disconnect(); // Disconnect from Alchemy Account Kit
        }
        console.log("Disconnected from Alchemy Account Kit session.");

        setLogoutStatus("Clearing application session...");
        // Clear your application-specific cookies.
        // BEST PRACTICE: Call a Server Action to clear HttpOnly cookies.
        // await clearAppSessionCookies(); 

        // For POC client-side cookie clearing (less secure for HttpOnly):
        document.cookie = "rmint-platform-role=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
        document.cookie = "rmint-user-id=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
        // Clear any other app-specific session cookies
        console.log("RMINT platform cookies cleared.");

        setLogoutStatus("Logout successful. Redirecting...");
        // Redirect to a public page (e.g., homepage or a generic login prompt)
        router.replace('/'); // Or '/investor/login', or a specific "You have been logged out" page
      
      } catch (error) {
        console.error("Error during logout:", error);
        setLogoutStatus(`Logout failed: ${error.message || 'Unknown error'}`);
        // Optionally redirect to an error page or homepage after a delay
        setTimeout(() => router.replace('/'), 3000);
      }
    };

    performLogout();
  }, [disconnect, router]); // Effect runs once on mount

  return (
    <div className="flex flex-col items-center justify-center min-h-screen text-center">
      {/* You might want a spinner here */}
      <svg className="animate-spin h-10 w-10 text-blue-600 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      <h1 className="text-2xl font-semibold mb-2">Logging Out</h1>
      <p className="text-gray-600">{logoutStatus}</p>
      {disconnectError && <p className="text-red-500 mt-2">Alchemy Disconnect Error: {disconnectError.message}</p>}
    </div>
  );
}
