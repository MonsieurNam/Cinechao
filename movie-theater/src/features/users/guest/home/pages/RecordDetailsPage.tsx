import { getUserProfile } from "@/services/user/infouser";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RecordDetails from "./RecordDetails";

const RecordDetailsPage = () => {
  const { recordId } = useParams<{ recordId: string }>();
  const navigate = useNavigate();
  const [accountId, setAccountId] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        // Check if user is logged in before calling API
        const accessToken = localStorage.getItem("accessToken");
        if (!accessToken) {
          navigate("/login");
          return;
        }

        const res = await getUserProfile();
        if (res.success && res.data) {
          setAccountId(res.data.account_id || "");
        } else {
          // If API call fails due to authentication, redirect to login
          if (res.error && res.error.toLowerCase().includes("unauthorized")) {
            navigate("/login");
            return;
          }
        }
      } catch (error) {
        console.error("Failed to fetch user profile:", error);
        navigate("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate]);

  const handleBack = () => {
    navigate("/user-info");
  };

  if (loading) {
    return (
      <>
        <LoadingOverlay show={true} text="Loading booking ticket detail..." />
        <div className="min-h-screen flex items-center justify-center text-lg text-gray-600 dark:text-gray-300">
          Loading...
        </div>
      </>
    );
  }

  if (!recordId) {
    navigate("/user-info");
    return null;
  }

  if (!accountId) {
    navigate("/login");
    return null;
  }

  return (
    <RecordDetails
      recordId={recordId}
      accountId={accountId}
      onBack={handleBack}
    />
  );
};

export default RecordDetailsPage;
