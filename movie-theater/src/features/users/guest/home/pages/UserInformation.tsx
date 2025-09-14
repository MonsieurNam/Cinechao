/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import LoadingOverlay from "@/components/ui/LoadingOverlay";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAvatar } from "@/contexts/AvatarContext";
import { UploadService } from "@/services/avatar";
import { getUserProfile, updateUserProfile } from "@/services/user/infouser";
import {
  purchaseHistoryService,
  type TransformedPurchaseHistory,
} from "@/services/user/purchaseHistoryService";
import {
  ArrowRightOnRectangleIcon,
  CameraIcon,
  CreditCardIcon,
  UserCircleIcon,
  UserIcon,
} from "@heroicons/react/24/outline";
import { useEffect, useRef, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const SIDEBAR_ITEMS = [
  {
    key: "account",
    label: "Account Info",
    icon: <UserIcon className="w-5 h-5 mr-2" />,
  },
  {
    key: "history",
    label: "Booking History",
    icon: <CreditCardIcon className="w-5 h-5 mr-2" />,
  },
];

const UserInformation = () => {
  const navigate = useNavigate();

  // Use Avatar Context
  const { avatarUrl, updateAvatar } = useAvatar();

  // State cho user info từ API
  const [userName, setUserName] = useState("");
  const [userEmail, setUserEmail] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [userAddress, setUserAddress] = useState("");
  const [accountId, setAccountId] = useState<string>(""); // Thêm accountId state
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("account");
  const [isFetching, setIsFetching] = useState(false);

  // Purchase History states
  const [purchaseHistory, setPurchaseHistory] = useState<
    TransformedPurchaseHistory[]
  >([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState<string | null>(null);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 7;

  // Details view states - Remove these as we'll use navigation
  // const [selectedRecord, setSelectedRecord] = useState<TransformedPurchaseHistory | null>(null);
  // const [showDetails, setShowDetails] = useState(false);

  // Avatar upload states
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State cho form chỉnh sửa
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");

  // Check if personal info has changed
  const hasPersonalInfoChanged = () => {
    return (
      editName !== userName ||
      editEmail !== userEmail ||
      editPhone !== (userPhone || "") ||
      editAddress !== (userAddress || "")
    );
  };

  // Check if password fields are filled
  const arePasswordFieldsFilled = () => {
    return (
      oldPassword.trim() !== "" &&
      newPassword.trim() !== "" &&
      confirmPassword.trim() !== ""
    );
  };
  // Fetch user info từ API khi vào trang
  const fetchUserProfile = async () => {
    if (isFetching) {
      return;
    }

    // Check if user is logged in before calling API
    const accessToken = localStorage.getItem("accessToken");
    if (!accessToken) {
      setError("Please log in to view your profile");
      setTimeout(() => {
        window.location.href = "/login";
      }, 2000);
      setLoading(false);
      setIsFetching(false);
      return;
    }

    setIsFetching(true);
    setLoading(true);

    try {
      const res = await getUserProfile();
      if (res.success && res.data) {
        setUserName(res.data.full_name || "");
        setUserEmail(res.data.email || "");
        setUserPhone(res.data.phone_number || "");
        setUserAddress(res.data.address_detail || "");
        setAccountId(res.data.account_id || ""); // Lưu account_id
        // Update avatar using context - handle both avatar and avatar_url fields
        const avatar = res.data.avatar_url || res.data.avatar || "";
        if (avatar) {
          // Only update avatar if we don't have a newer one in context
          // This prevents overriding a newly uploaded avatar with old database data
          const currentAvatarUrl = avatarUrl;

          // Check if current context avatar is a Cloudinary URL (newly uploaded)
          // and the database avatar is different (old URL)
          const isCurrentAvatarNew =
            currentAvatarUrl && currentAvatarUrl.includes("cloudinary.com");
          const isDatabaseAvatarDifferent = currentAvatarUrl !== avatar;

          if (
            !currentAvatarUrl ||
            (!isCurrentAvatarNew && currentAvatarUrl === avatar) ||
            !isDatabaseAvatarDifferent
          ) {
            updateAvatar(avatar);
          }
        }
        setEditName(res.data.full_name || "");
        setEditEmail(res.data.email || "");
        setEditPhone(res.data.phone_number || "");
        setEditAddress(res.data.address_detail || "");
        setError(null);
      } else {
        // Check if it's an authentication error
        if (res.error && res.error.toLowerCase().includes("unauthorized")) {
          setError("Please log in to view your profile");
          // Optionally redirect to login page
          setTimeout(() => {
            window.location.href = "/login";
          }, 3000);
        } else {
          setError(res.error || "Failed to fetch user info");
        }
      }
    } catch (err) {
      console.error("Profile fetch error:", err);
      setError("Failed to load profile. Please try again.");
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchUserProfile();
  }, []); // Remove updateAvatar dependency to prevent infinite loops

  // Fetch purchase history từ API
  const fetchPurchaseHistory = async () => {
    // Kiểm tra accountId có tồn tại không
    if (!accountId) {
      console.error("❌ Account ID not available");
      setHistoryError("Account ID not found. Please refresh the page.");
      setHistoryLoading(false);
      return;
    }

    setHistoryLoading(true);
    setHistoryError(null);

    try {
      const result = await purchaseHistoryService.getAllUserPurchaseHistory(
        accountId
      );

      if (result.success && result.data) {
        setPurchaseHistory(result.data);
        setHistoryError(null);
      } else {
        console.error("❌ Failed to fetch purchase history:", result.error);
        setHistoryError(result.error || "Failed to fetch purchase history");
        setPurchaseHistory([]);
      }
    } catch (error: any) {
      console.error("❌ Purchase history fetch error:", error);
      setHistoryError(error.message || "Failed to load purchase history");
      setPurchaseHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  // Fetch purchase history when switching to history tab
  useEffect(() => {
    if (activeTab === "history") {
      fetchPurchaseHistory();
    }
  }, [activeTab]);

  // Reset pagination when switching to history tab
  useEffect(() => {
    if (activeTab === "history") {
      setCurrentPage(1);
    }
  }, [activeTab]);

  // Calculate pagination data
  const totalPages = Math.ceil(purchaseHistory.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentItems = purchaseHistory.slice(startIndex, endIndex);

  // Handle page change
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  // Handle view details - Navigate to RecordDetails page with URL
  const handleViewDetails = (record: TransformedPurchaseHistory) => {
    // Navigate to a new route with record ID
    navigate(`/user-info/record/${record.id}`, {
      state: {
        recordId: record.id,
        accountId: accountId,
      },
    });
  };

  // Handle back from details - Remove as no longer needed
  // const handleBackFromDetails = () => {
  //   setShowDetails(false);
  //   setSelectedRecord(null);
  // };

  const [showSavePopup, setShowSavePopup] = useState(false);

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [changePwSuccess, setChangePwSuccess] = useState(false);

  // Handle avatar upload
  const handleAvatarUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Kiểm tra accountId có tồn tại không
    if (!accountId) {
      toast.error(
        "Account ID not found. Please refresh the page and try again."
      );
      return;
    }

    try {
      setIsUploadingAvatar(true);
      setUploadProgress(0);

      // Upload avatar with progress tracking using new 2-step flow
      const result = await UploadService.uploadAndUpdateAvatar(
        file,
        accountId, // Truyền accountId
        (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          }
        }
      );

      // Update avatar using context immediately (this will sync across all components)
      updateAvatar(result.avatarUrl);

      // Show appropriate message based on database update status
      if (result.databaseUpdated) {
        toast.success("Avatar uploaded and updated successfully!", {
          autoClose: 3000,
        });

        // Refresh user profile after a delay to sync with database
        setTimeout(async () => {
          setIsFetching(false);
          await fetchUserProfile();
        }, 2000);
      } else {
        toast.warning(
          "Avatar uploaded but database update failed. It will revert when you refresh the page.",
          {
            autoClose: 4000,
          }
        );
        // Don't refresh profile since database wasn't updated
      }
    } catch (error: any) {
      console.error("Avatar upload error:", error);
      toast.error(
        error.message || "Failed to upload avatar. Please try again.",
        { autoClose: 3000 }
      );
      // Don't update context if upload completely failed
    } finally {
      setIsUploadingAvatar(false);
      setUploadProgress(0);
      // Clear the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  if (loading) {
    return (
      <>
        <LoadingOverlay show={true} text="Loading user information..." />
        <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex items-center justify-center px-4">
          <div className="text-center">
            <div className="w-8 h-8 sm:w-12 sm:h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-sm sm:text-lg text-gray-600 dark:text-gray-300">
              Loading user information...
            </p>
          </div>
        </div>
      </>
    );
  }
  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <p className="text-sm sm:text-lg text-red-500 mb-4">{error}</p>
          <button
            onClick={() => (window.location.href = "/login")}
            className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary/90 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-neutral-900 flex flex-col lg:flex-row pt-16 sm:pt-20 md:pt-24 pb-6 sm:pb-8 md:pb-10 px-3 sm:px-4 md:px-6">
      {/* Hidden file input for avatar upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleAvatarUpload}
        style={{ display: "none" }}
      />

      {/* Sidebar */}
      <aside className="w-full lg:max-w-xs bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 flex flex-col items-center mb-4 lg:mb-0 lg:mr-6 xl:mr-8">
        {/* Avatar + Name */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-center space-y-3 sm:space-y-0 sm:space-x-3 lg:space-x-0 lg:space-y-3 w-full sm:w-auto">
          <div className="relative">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt="User Avatar"
                className="w-16 h-16 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-full object-cover border-2 border-gray-300"
              />
            ) : (
              <UserCircleIcon className="w-16 h-16 sm:w-14 sm:h-14 lg:w-16 lg:h-16 text-primary" />
            )}
            {/* Upload progress overlay */}
            {isUploadingAvatar && (
              <div className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center">
                <span className="text-white text-xs font-bold">
                  {uploadProgress}%
                </span>
              </div>
            )}
          </div>
          <div className="text-center sm:text-left lg:text-center">
            <div className="font-bold text-base sm:text-lg text-gray-900 dark:text-white">
              {userName}
            </div>
            <div className="text-xs sm:text-sm text-gray-500 dark:text-gray-400">
              {userEmail}
            </div>
          </div>
        </div>
        {/* Change avatar */}
        <button
          className="flex items-center mt-3 text-primary hover:underline text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={triggerFileInput}
          disabled={isUploadingAvatar}
          title={
            isUploadingAvatar ? "Uploading..." : "Click to change your avatar"
          }
        >
          <CameraIcon className="w-4 h-4 mr-1" />
          {isUploadingAvatar ? "Uploading..." : "Change your avatar"}
        </button>

        {/* Divider */}
        <div className="w-full my-6 border-t border-gray-200 dark:border-neutral-700" />
        {/* Sidebar menu */}
        <nav className="w-full flex flex-col gap-1">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.key}
              className={`flex items-center w-full px-4 py-2 rounded-lg text-sm font-medium transition-colors
                ${
                  activeTab === item.key
                    ? "bg-primary text-primary-foreground"
                    : "text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-neutral-700"
                }`}
              onClick={() => setActiveTab(item.key)}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        {/* Divider */}
        <div className="w-full my-6 border-t border-gray-200 dark:border-neutral-700" />
        {/* Logout */}
        <button
          className="flex items-center w-full px-3 sm:px-4 py-2 rounded-lg text-blue-600 hover:bg-blue-50 dark:hover:bg-neutral-700 text-xs sm:text-sm font-medium transition-colors mt-4 lg:mt-0"
          onClick={() => {
            window.location.replace("/");
          }}
        >
          <ArrowRightOnRectangleIcon className="w-4 h-4 sm:w-5 sm:h-5 mr-1 sm:mr-2" />
          Back to Home
        </button>
      </aside>
      {/* Main content */}
      <section className="flex-1 w-full bg-white dark:bg-neutral-800 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 md:p-8 lg:p-12">
        {activeTab === "account" && (
          <div>
            {/* Personal Information Box */}
            <div className="bg-gray-50 dark:bg-neutral-700 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 md:p-8 lg:p-10 mb-6 sm:mb-8 md:mb-10">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 md:mb-8">
                Personal information
              </h3>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  // Gọi API cập nhật thông tin
                  const res = await updateUserProfile({
                    full_name: editName,
                    email: editEmail,
                    phone_number: editPhone,
                    address_detail: editAddress,
                  });
                  if (res.success) {
                    setShowSavePopup(true);
                    setTimeout(() => {
                      setShowSavePopup(false);
                      // Reload lại trang sau khi hiển thị popup thành công
                      window.location.reload();
                    }, 2000);
                  } else {
                    setError(res.error || "Update failed");
                  }
                }}
                className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
              >
                <div>
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white dark:bg-neutral-800 text-gray-900 dark:text-white border border-gray-200 dark:border-neutral-600 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={editEmail}
                    onChange={(e) => setEditEmail(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white dark:bg-neutral-800 text-gray-900 dark:text-white border border-gray-200 dark:border-neutral-600 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Phone
                  </label>
                  <input
                    type="tel"
                    pattern="[0-9]*"
                    inputMode="numeric"
                    maxLength={15}
                    value={editPhone}
                    onChange={(e) => {
                      // Chỉ cho phép số
                      const val = e.target.value.replace(/\D/g, "");
                      setEditPhone(val);
                    }}
                    className="w-full px-4 py-2 rounded-lg bg-white dark:bg-neutral-800 text-gray-900 dark:text-white border border-gray-200 dark:border-neutral-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Address
                  </label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    className="w-full px-4 py-2 rounded-lg bg-white dark:bg-neutral-800 text-gray-900 dark:text-white border border-gray-200 dark:border-neutral-600 focus:outline-none"
                    placeholder="NULL"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end mt-4">
                  <button
                    type="submit"
                    disabled={!hasPersonalInfoChanged()}
                    className={`px-6 py-2 rounded-full font-semibold transition-colors shadow ${
                      hasPersonalInfoChanged()
                        ? "bg-primary text-primary-foreground hover:bg-accent"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
            {/* Popup lưu thành công */}
            {showSavePopup && (
              <div className="fixed inset-0 flex items-center justify-center z-50">
                <div className="bg-white dark:bg-neutral-800 border border-gray-200 dark:border-neutral-700 shadow-2xl rounded-2xl px-8 py-6 w-[320px] text-center animate-fade-in-up transition-all duration-300">
                  <div className="mx-auto w-14 h-14 flex items-center justify-center rounded-full bg-green-100 text-green-600">
                    {/* Dấu tick xanh */}
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-8 w-8"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth={2}
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  <p className="mt-3 text-base font-semibold text-gray-800 dark:text-white">
                    Saved successfully!
                  </p>
                </div>
                <style>
                  {`
                    @keyframes fade-in-up {
                      0% {
                        opacity: 0;
                        transform: translateY(20%);
                      }
                      100% {
                        opacity: 1;
                        transform: translateY(0%);
                      }
                    }
                    .animate-fade-in-up {
                      animation: fade-in-up 0.4s ease-out;
                    }
                  `}
                </style>
              </div>
            )}
            {/* Change Password Box */}
            <div className="bg-gray-50 dark:bg-neutral-700 rounded-2xl shadow-lg p-10">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8">
                Change Password
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setChangePwSuccess(true);
                  setTimeout(() => setChangePwSuccess(false), 2000);
                }}
                className="grid grid-cols-1 md:grid-cols-3 gap-6"
              >
                <div>
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Old Password
                  </label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    autoComplete="current-password"
                    className="w-full px-4 py-2 rounded-lg bg-white dark:bg-neutral-800 text-gray-900 dark:text-white border border-gray-200 dark:border-neutral-600 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    className="w-full px-4 py-2 rounded-lg bg-white dark:bg-neutral-800 text-gray-900 dark:text-white border border-gray-200 dark:border-neutral-600 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm text-gray-500 dark:text-gray-400 mb-1">
                    Confirm Password
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    className="w-full px-4 py-2 rounded-lg bg-white dark:bg-neutral-800 text-gray-900 dark:text-white border border-gray-200 dark:border-neutral-600 focus:outline-none"
                    required
                  />
                </div>
                <div className="md:col-span-3 flex justify-end mt-4">
                  <button
                    type="submit"
                    disabled={!arePasswordFieldsFilled()}
                    className={`px-6 py-2 rounded-full font-semibold transition-colors shadow ${
                      arePasswordFieldsFilled()
                        ? "bg-primary text-primary-foreground hover:bg-accent"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    }`}
                  >
                    Change Password
                  </button>
                </div>
                {changePwSuccess && (
                  <div className="md:col-span-3 text-green-600 text-sm mt-2">
                    Password changed (demo only)
                  </div>
                )}
              </form>
            </div>
          </div>
        )}
        {activeTab === "history" && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-10">
              Purchase History
            </h2>

            {/* Loading state */}
            {historyLoading && (
              <>
                <LoadingOverlay show={true} text="Loading booking history..." />
                <div className="flex justify-center items-center py-12">
                  <div className="text-lg text-gray-600 dark:text-gray-300">
                    Loading booking history...
                  </div>
                </div>
              </>
            )}

            {/* Error state */}
            {historyError && !historyLoading && (
              <div className="flex justify-center items-center py-12">
                <div className="text-lg text-red-500">{historyError}</div>
              </div>
            )}

            {/* Empty state */}
            {!historyLoading &&
              !historyError &&
              purchaseHistory.length === 0 && (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-left">Movie</TableHead>
                        <TableHead className="text-center">
                          Date & Time
                        </TableHead>
                        <TableHead className="text-center">Seat</TableHead>
                        <TableHead className="text-center">Type</TableHead>
                        <TableHead className="text-center">Cinema</TableHead>
                        <TableHead className="text-center">Price</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-8">
                          <div className="text-muted-foreground">
                            <FaIcons.FaTicketAlt className="h-12 w-12 mx-auto mb-4 opacity-50" />
                            <p>No purchase history found</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              )}

            {/* Purchase history table */}
            {!historyLoading && !historyError && purchaseHistory.length > 0 && (
              <div>
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-left">Movie</TableHead>
                        <TableHead className="text-center">
                          Date & Time
                        </TableHead>
                        <TableHead className="text-center">Seat</TableHead>
                        <TableHead className="text-center">Type</TableHead>
                        <TableHead className="text-center">Cinema</TableHead>
                        <TableHead className="text-center">Price</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {currentItems.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-8">
                            <div className="text-muted-foreground">
                              <FaIcons.FaTicketAlt className="h-12 w-12 mx-auto mb-4 opacity-50" />
                              <p>No purchase history found</p>
                            </div>
                          </TableCell>
                        </TableRow>
                      ) : (
                        currentItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="flex items-center space-x-3">
                                {item.poster && (
                                  <img
                                    src={item.poster}
                                    alt={item.movie}
                                    className="w-12 h-16 object-cover rounded"
                                    onError={(e) => {
                                      const target =
                                        e.target as HTMLImageElement;
                                      target.src =
                                        "https://via.placeholder.com/48x64/6366f1/ffffff?text=No+Image";
                                    }}
                                  />
                                )}
                                <div className="text-left">
                                  <p className="font-medium text-base">
                                    {item.movie}
                                  </p>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm text-center">
                                <p>{item.date}</p>
                                <p className="text-muted-foreground">
                                  {item.time}
                                </p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge
                                variant="outline"
                                className="bg-primary/10 text-primary border-primary/20"
                              >
                                {item.seat}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">{item.ticketType}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm text-center">
                                {item.cinema}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm font-bold text-green-600 dark:text-green-400 text-center">
                                {item.price.toString().replace(/VNĐ|VND/g, "$")}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge
                                className={`${
                                  item.status === "paid"
                                    ? "bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400"
                                    : item.status === "pending"
                                    ? "bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400"
                                    : "bg-red-100 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400"
                                } flex items-center gap-1 px-3 py-1 min-w-[80px] justify-center text-xs font-medium`}
                              >
                                {item.status === "paid" && (
                                  <FaIcons.FaCheck className="w-3 h-3" />
                                )}
                                {item.status === "pending" && (
                                  <FaIcons.FaClock className="w-3 h-3" />
                                )}
                                {item.status === "cancelled" && (
                                  <FaIcons.FaTimes className="w-3 h-3" />
                                )}
                                {item.status.charAt(0).toUpperCase() +
                                  item.status.slice(1)}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-right">
                              <div className="flex items-center justify-end space-x-2">
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => handleViewDetails(item)}
                                >
                                  <FaIcons.FaEye className="w-3 h-3 text-blue-500" />
                                </Button>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Showing {startIndex + 1} to{" "}
                      {Math.min(
                        startIndex + itemsPerPage,
                        purchaseHistory.length
                      )}{" "}
                      of {purchaseHistory.length} entries
                    </p>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </Button>
                      <span className="text-sm">
                        Page {currentPage} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
};

export default UserInformation;
