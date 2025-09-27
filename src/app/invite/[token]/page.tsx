"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";

interface InvitePageProps {
  params: {
    token: string;
  };
}

export default function InvitePage({ params }: InvitePageProps) {
  const [status, setStatus] = useState<"idle" | "accepting" | "success" | "error">("idle");
  const [error, setError] = useState<string>("");
  const router = useRouter();
  const utils = api.useUtils();

  const acceptInvitation = api.invitation.accept.useMutation({
    onSuccess: (membership) => {
      setStatus("success");
      // Invalidate organization queries to refresh the UI with new membership
      void utils.organization.invalidate();
      // Redirect to home page after a short delay
      setTimeout(() => {
        router.push("/");
      }, 3000);
    },
    onError: (error) => {
      setStatus("error");
      setError(error.message);
    },
  });

  const handleAccept = () => {
    setStatus("accepting");
    acceptInvitation.mutate({ token: params.token });
  };

  if (status === "success") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white">
        <div className="text-center max-w-md">
          <div className="text-green-400 text-6xl mb-4">✓</div>
          <h1 className="text-3xl font-bold mb-4">Welcome to the team!</h1>
          <p className="text-lg mb-4">
            Your invitation has been accepted successfully. You are now a member of the organization.
          </p>
          <p className="text-sm text-gray-400">
            Redirecting you to the dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white">
        <div className="text-center max-w-md">
          <div className="text-red-400 text-6xl mb-4">✗</div>
          <h1 className="text-3xl font-bold mb-4">Invitation Error</h1>
          <p className="text-lg mb-4">
            {error || "There was an error accepting your invitation."}
          </p>
          <button
            onClick={() => router.push("/")}
            className="px-6 py-3 bg-blue-600 rounded hover:bg-blue-700"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#2e026d] to-[#15162c] text-white">
      <div className="text-center max-w-md">
        <h1 className="text-4xl font-bold mb-4">You're Invited!</h1>
        <p className="text-lg mb-6">
          You've been invited to join an organization on Expensify.
        </p>
        <p className="text-sm text-gray-400 mb-8">
          Click the button below to accept your invitation and get started.
        </p>
        <button
          onClick={handleAccept}
          disabled={status === "accepting"}
          className="px-8 py-4 bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-lg font-semibold"
        >
          {status === "accepting" ? "Accepting..." : "Accept Invitation"}
        </button>
        {acceptInvitation.error && (
          <p className="text-red-400 text-sm mt-4">
            {acceptInvitation.error.message}
          </p>
        )}
      </div>
    </div>
  );
}