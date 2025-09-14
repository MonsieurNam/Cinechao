import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import type { Member } from "@/features/shared/data/member/index";
import { memberAPI } from "@/features/shared/data/member/memberAPI";
import { format } from "date-fns";
import React, { useEffect, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";

const MemberDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [member, setMember] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMember = async () => {
      if (!id) {
        setError("Member ID is required");
        setLoading(false);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const memberData = await memberAPI.getMemberById(id);
        setMember(memberData);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load member details"
        );
      } finally {
        setLoading(false);
      }
    };
    fetchMember();
  }, [id]);

  const handleBack = () => {
    navigate("/app/admin/member-management");
  };

  if (loading) {
    return <MiniLoadingOverlay show={true} />;
  }
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
        <div className="max-w-md mx-auto mt-32">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-8 text-center">
            <FaIcons.FaExclamationTriangle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
              Error Loading Member
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
            <Button
              onClick={handleBack}
              className="bg-orange-500 hover:bg-orange-600 text-white"
            >
              <FaIcons.FaArrowLeft className="w-4 h-4 mr-2" />
              Back to Members
            </Button>
          </div>
        </div>
      </div>
    );
  }
  if (!member) return null;

  return (
    <div className="bg-gray-50 dark:bg-gray-900 p-4 lg:p-6">
      <div className="w-full max-w-none">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-4 text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
        >
          <FaIcons.FaArrowLeft className="w-4 h-4 mr-2" />
          Back to Members
        </Button>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 lg:gap-6">
          {/* Left Column - Member Profile */}
          <div className="xl:col-span-4">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              {/* Header */}
              <div className="bg-gradient-to-r from-orange-500 to-orange-600 p-4">
                <div className="flex items-center text-white">
                  <FaIcons.FaUser className="w-5 h-5 mr-2" />
                  <h1 className="text-lg font-bold">Member Details</h1>
                </div>
                {/* Bỏ hiển thị MEMBER ID. */}
              </div>

              {/* Profile Content */}
              <div className="p-6">
                <div className="text-center mb-4">
                  {member.avatar_url ? (
                    <img
                      src={member.avatar_url}
                      alt={member.full_name || member.name}
                      className="w-20 h-20 rounded-full mx-auto mb-3 border-4 border-orange-200 dark:border-orange-700 object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.style.display = "none";
                        target.nextElementSibling?.classList.remove("hidden");
                      }}
                    />
                  ) : null}
                  {!member.avatar_url && (
                    <div className="w-20 h-20 rounded-full mx-auto mb-3 border-4 border-orange-200 dark:border-orange-700 bg-orange-100 flex items-center justify-center">
                      <span className="text-orange-600 font-bold text-3xl">
                        {(member.full_name || member.name || "")
                          .charAt(0)
                          .toUpperCase()}
                      </span>
                    </div>
                  )}
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    {member.full_name || member.name}
                  </h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Member since {member.created_at}
                  </p>
                </div>

                {/* Status & Tier Badges */}
                <div className="flex gap-2 justify-center mb-4">
                  <Badge
                    className={`${
                      member.status === "Active"
                        ? "bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700"
                        : member.status === "Inactive"
                        ? "bg-gray-100 text-gray-800 border-gray-300 dark:bg-gray-900/30 dark:text-gray-300 dark:border-gray-700"
                        : "bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700"
                    } border-2 font-semibold px-4 py-2 text-sm flex items-center gap-2`}
                  >
                    <FaIcons.FaCheckCircle className="w-3 h-3" />
                    {member.status.charAt(0).toUpperCase() +
                      member.status.slice(1)}
                  </Badge>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                      {member.booking}
                    </p>
                    <p className="text-xs text-blue-600 dark:text-blue-400 font-medium">
                      Bookings
                    </p>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {member.total_amount}
                    </p>
                    <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                      Spent
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Details */}
          <div className="xl:col-span-8 space-y-4">
            {/* Contact Information */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-slate-600 p-4">
                <h2 className="text-lg font-bold text-white flex items-center">
                  <FaIcons.FaAddressCard className="w-5 h-5 mr-2" />
                  Contact Information
                </h2>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-1 flex items-center">
                      <FaIcons.FaEnvelope className="w-4 h-4 mr-2" />
                      Email
                    </p>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">
                      {member.email}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-1 flex items-center">
                      <FaIcons.FaPhone className="w-4 h-4 mr-2" />
                      Phone
                    </p>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">
                      {member.phone_number || member.phone}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Account Details */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="bg-slate-600 p-4">
                <h2 className="text-lg font-bold text-white flex items-center">
                  <FaIcons.FaCog className="w-5 h-5 mr-2" />
                  Account Details
                </h2>
              </div>

              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-1 flex items-center">
                      <FaIcons.FaIdCard className="w-4 h-4 mr-2" />
                      Member ID
                    </p>
                    <p className="text-base font-mono font-bold text-gray-900 dark:text-white">
                      {member.account_id}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-orange-600 dark:text-orange-400 mb-1 flex items-center">
                      <FaIcons.FaCalendarPlus className="w-4 h-4 mr-2" />
                      Account Created
                    </p>
                    <p className="text-base font-semibold text-gray-900 dark:text-white">
                      {format(new Date(member.created_at), "MMM dd, yyyy")}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MemberDetailsPage;
