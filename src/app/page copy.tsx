"use client";
import {
  AuthCard,
  useLogout,
  useSignerStatus,
  useSmartAccountClient,
  useUser,
  useMFA,
  useAccount,
} from "@account-kit/react";
import { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";
import { MfaFactor } from "@account-kit/signer";
import { sepolia } from "@account-kit/infra";

// Component for setting up authenticator app
function AuthenticatorSetupComponent() {
  const { addMFA } = useMFA();
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [factorId, setFactorId] = useState("");

  const handleSetupAuthenticator = () => {
    // Use the mutate method from the mutation result
    addMFA.mutate(
      {
        multiFactorType: "totp", // Technical name for authenticator apps
      },
      {
        onSuccess: (result) => {
          // Store the QR code URL and factor ID
          setQrCodeUrl(result.multiFactorTotpUrl);
          // Store the factor ID which will be needed for verification
          setFactorId(result.multiFactorId);
        },
        onError: (error) => {
          console.error("Failed to set up authenticator app:", error);
        },
      },
    );
  };

  // You can also check loading state directly
  const isLoading = addMFA.isPending;

  return (
    <div className="flex flex-col gap-4 items-center">
      <h3 className="text-xl font-semibold">Set Up Multi-Factor Authentication</h3>
      <button 
        className="akui-btn akui-btn-primary" 
        onClick={handleSetupAuthenticator} 
        disabled={isLoading}
      >
        {isLoading ? "Setting up..." : "Set Up Authenticator App"}
      </button>

      {qrCodeUrl && (
        <div className="flex flex-col gap-4 items-center p-4 border rounded-lg">
          <h3 className="text-lg font-medium">Scan this QR code with your authenticator app</h3>
          <QRCodeSVG value={qrCodeUrl} size={200} />
          <p className="text-sm text-gray-600">
            After scanning, enter the 6-digit code from your authenticator app
            to complete setup.
          </p>
          <VerifyAuthenticatorComponent multiFactorId={factorId} />
        </div>
      )}

      {/* Display errors if they occur */}
      {addMFA.isError && (
        <div className="text-red-500 mt-2">Error: {addMFA.error.message}</div>
      )}
    </div>
  );
}

// Component for verifying authenticator app setup
function VerifyAuthenticatorComponent({
  multiFactorId,
}: {
  multiFactorId: string;
}) {
  const { verifyMFA } = useMFA();
  const [code, setCode] = useState("");

  // Don't render if no multiFactorId is provided
  if (!multiFactorId) return null;

  const handleVerifyAuthenticator = () => {
    verifyMFA.mutate(
      {
        multiFactorId,
        multiFactorCode: code, // The TOTP code from the user's authenticator app
      },
      {
        onSuccess: () => {
          // Authenticator setup successful
          console.log("MFA setup complete!");
        },
        onError: (error) => {
          // Handle error
          console.error("Verification failed:", error);
        },
      },
    );
  };

  return (
    <div className="flex flex-col gap-2 w-full max-w-xs">
      <input
        type="text"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Enter 6-digit code"
        maxLength={6}
        className="px-4 py-2 border rounded-md text-center text-lg tracking-wider"
      />
      <button
        className="akui-btn akui-btn-primary"
        onClick={handleVerifyAuthenticator}
        disabled={verifyMFA.isPending || code.length !== 6}
      >
        {verifyMFA.isPending ? "Verifying..." : "Verify Code"}
      </button>

      {verifyMFA.isError && (
        <div className="text-red-500 text-center">Invalid code. Please try again.</div>
      )}
      
      {verifyMFA.isSuccess && (
        <div className="text-green-500 text-center">MFA setup complete!</div>
      )}
    </div>
  );
}

// Component for managing MFA factors
function ManageMfaComponent() {
  const { getMFAFactors, removeMFA } = useMFA();
  const [factors, setFactors] = useState<MfaFactor[]>([]);

  // Fetch all MFA verification methods (factors) for the current user
  useEffect(() => {
    // Only fetch when component mounts
    getMFAFactors.mutate(undefined, {
      onSuccess: (result) => {
        // factors.multiFactors is an array of verification methods
        setFactors(result.multiFactors);
      },
    });
  }, [getMFAFactors]);

  // Remove a TOTP authenticator app by its multiFactorId
  const handleRemoveAuthenticator = (multiFactorId: string) => {
    removeMFA.mutate(
      { multiFactorIds: [multiFactorId] },
      {
        onSuccess: () => {
          console.log("Authenticator removed successfully!");
          // Update local state to reflect the removal
          setFactors(factors.filter((f) => f.multiFactorId !== multiFactorId));
        },
      },
    );
  };

  // Loading states are available directly from the mutation objects
  if (getMFAFactors.isPending) return <div className="text-center">Loading MFA settings...</div>;

  return (
    <div className="flex flex-col gap-3 p-4 border rounded-lg">
      <h2 className="text-xl font-semibold">Your Authentication Methods</h2>

      {factors.length === 0 ? (
        <p className="text-gray-500">No authenticator apps configured.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {factors.map((factor) => (
            <li key={factor.multiFactorId} className="flex justify-between items-center p-2 bg-gray-50 rounded">
              <span>
                {factor.multiFactorType === "totp" ? "Authenticator App" : factor.multiFactorType}
              </span>
              <button
                className="akui-btn bg-red-500 hover:bg-red-600 text-white text-sm py-1 px-2 rounded"
                onClick={() => handleRemoveAuthenticator(factor.multiFactorId)}
                disabled={removeMFA.isPending}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {getMFAFactors.isError && (
        <div className="text-red-500">
          Error loading MFA settings: {getMFAFactors.error.message}
        </div>
      )}
    </div>
  );
}

export default function Home() {
  const user = useUser();
  const signerStatus = useSignerStatus();
  const { logout } = useLogout();
  const { account, address, isLoadingAccount } = useAccount({});
  const { isReady } = useMFA();
  const [showMfaSetup, setShowMfaSetup] = useState(false);
  const [showMfaManage, setShowMfaManage] = useState(false);

  const handleLogout = () => {
    logout();
  };

  return (
    <main className="flex min-h-screen flex-col items-center p-24 gap-4 justify-center text-center">
      {signerStatus.isInitializing ? (
        <>Loading...</>
      ) : user ? (
        <div className="flex flex-col gap-4 p-4 w-full max-w-xl border rounded-lg shadow-sm">
          <div className="flex flex-col gap-2">
            <p className="text-xl font-bold">Success!</p>
            <div className="flex flex-col gap-1">
              <p>You're logged in as {user.email ?? "anon"}.</p>
              {address && (
                <p className="text-sm text-gray-500">
                  Smart Account: {address}
                </p>
              )}
            </div>
          </div>
          
          {/* MFA section */}
          {isReady && (
            <div className="border-t pt-4 mt-2">
              <div className="flex flex-col gap-2">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-medium">Multi-Factor Authentication</h2>
                  <div className="flex gap-2">
                    <button 
                      className="akui-btn text-sm" 
                      onClick={() => setShowMfaSetup(!showMfaSetup)}
                    >
                      {showMfaSetup ? "Hide Setup" : "Setup MFA"}
                    </button>
                    
                    <button 
                      className="akui-btn text-sm" 
                      onClick={() => setShowMfaManage(!showMfaManage)}
                    >
                      {showMfaManage ? "Hide Manage" : "Manage MFA"}
                    </button>
                  </div>
                </div>
                
                {showMfaSetup && <AuthenticatorSetupComponent />}
                {showMfaManage && <ManageMfaComponent />}
              </div>
            </div>
          )}
          
          <button
            onClick={handleLogout}
            className="akui-btn akui-btn-secondary mt-4"
          >
            Logout
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 p-4 w-full max-w-xl border rounded-lg shadow-sm">
          <h1 className="text-2xl font-bold">Welcome to RMINT</h1>
          <p className="text-gray-600">Connect your wallet to get started</p>
          <div className="w-full">
            <AuthCard />
          </div>
        </div>
      )}
    </main>
  );
}
