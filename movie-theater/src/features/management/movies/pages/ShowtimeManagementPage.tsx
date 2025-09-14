/* eslint-disable @typescript-eslint/no-explicit-any */
import { useShowtimes } from "@/app/hooks/useRedux";
import type { AppDispatch } from "@/app/store";
import {
  addShowtimes,
  clearAddShowtimesState,
  fetchCinemaRooms,
  fetchShowtimesByMovie,
} from "@/app/store/slices/showtimeSlice";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DateTimePicker } from "@/components/ui/date-time-picker";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import type {
  CinemaRoom,
  MovieShowtime,
  ShowtimeData,
} from "@/services/showtime";
import showtimeService from "@/services/showtime";
import { format, parse } from "date-fns";
import React, { useEffect, useState } from "react";
import {
  FaArrowLeft,
  FaEdit,
  FaExclamationCircle,
  FaTrash,
} from "react-icons/fa";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ShowtimeManager from "../add/components/ShowtimeManager";

const ShowtimeManagementPage: React.FC = () => {
  const { movieId } = useParams<{ movieId: string }>();
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();

  // Lấy state showtime qua custom hook để tránh nhầm lẫn
  const {
    cinemaRooms,
    loading,
    addShowtimesLoading,
    addShowtimesError,
    addShowtimesSuccess,
    addShowtimesResponse,
    showtimesByMovie,
    showtimesByMovieLoading,
    showtimesByMovieError,
  } = useShowtimes();

  // Local state
  const [showtimes, setShowtimes] = useState<ShowtimeData[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedShowtime, setSelectedShowtime] =
    useState<MovieShowtime | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  // In a real app, fetch movieName by movieId or get from location.state
  const movieName = "Movie Showtimes";

  // Giả sử bạn lấy được from_date và to_date từ API hoặc props
  const movieFromDate = "2025-07-01";
  const movieToDate = "2025-07-10";

  useEffect(() => {
    // Fetch cinema rooms when component mounts
    dispatch(fetchCinemaRooms());
    if (movieId) dispatch(fetchShowtimesByMovie(movieId));
  }, [dispatch, movieId]);

  useEffect(() => {
    // Handle add showtimes success/error
    if (addShowtimesSuccess && movieId) {
      toast.success("Showtimes added successfully!");
      dispatch(clearAddShowtimesState());
      setShowtimes([]); // Clear form after success
      dispatch(fetchShowtimesByMovie(movieId)); // Refresh showtimes list
    }

    if (
      addShowtimesError &&
      addShowtimesResponse &&
      Array.isArray(addShowtimesResponse)
    ) {
      const failedShowtimes = addShowtimesResponse.filter(
        (item) => !item.success
      );
      // Kiểm tra nếu tất cả lỗi đều là "Showtime must be within movie's from_date and to_date"
      const allOutOfRange = failedShowtimes.every(
        (item) =>
          item.error &&
          item.error.includes(
            "Showtime must be within movie's from_date and to_date"
          )
      );
      if (allOutOfRange) {
        toast.error(
          `Showtime must be within movie's screening period: ${movieFromDate} to ${movieToDate}`,
          {
            autoClose: 8000,
            closeOnClick: false,
            className: "bg-red-100 border border-red-400 text-red-700",
            icon: false,
          }
        );
      } else {
        // Xử lý các lỗi khác như cũ
        toast(
          <div style={{ minWidth: 320 }}>
            <div className="flex items-center mb-2">
              <FaExclamationCircle className="text-red-600 mr-2" size={22} />
              <span className="font-bold text-red-700">
                Some showtimes could not be added:
              </span>
            </div>
            <ul className="pl-5 space-y-1">
              {failedShowtimes.map((item, idx) => (
                <li key={idx} className="text-sm text-red-700">
                  <span className="font-semibold">
                    {item.input?.date} {item.input?.time}
                  </span>{" "}
                  <span className="italic">
                    (Room {item.input?.cinema_room_id})
                  </span>
                  :<br />
                  <span>{item.error}</span>
                </li>
              ))}
            </ul>
          </div>,
          {
            autoClose: 8000,
            closeOnClick: false,
            className: "bg-red-100 border border-red-400 text-red-700",
            icon: false,
          }
        );
      }
    } else if (addShowtimesError) {
      // Lỗi chung
      toast.error(addShowtimesError);
    }
    dispatch(clearAddShowtimesState());
  }, [
    addShowtimesSuccess,
    addShowtimesError,
    addShowtimesResponse,
    dispatch,
    movieId,
  ]);

  const handleSave = async () => {
    if (!movieId) {
      toast.error("Movie ID is required");
      return;
    }

    if (showtimes.length === 0) {
      toast.error("Please add at least one showtime");
      return;
    }

    // Validate showtimes
    const invalidShowtimes = showtimes.filter(
      (showtime) => !showtime.cinema_room_id || !showtime.date || !showtime.time
    );

    if (invalidShowtimes.length > 0) {
      toast.error("Please fill in all fields for all showtimes");
      return;
    }

    // Prepare data for API
    const requestData = {
      movieId: movieId,
      showtimes: showtimes,
    };

    // Dispatch action to add showtimes
    dispatch(addShowtimes(requestData));
  };

  const isSaveDisabled = showtimes.length === 0 || addShowtimesLoading;

  const handleOpenEditModal = (showtime: MovieShowtime) => {
    setSelectedShowtime(showtime);
    setShowEditModal(true);
  };

  const handleOpenDeleteModal = (showtime: MovieShowtime) => {
    setSelectedShowtime(showtime);
    setShowDeleteModal(true);
  };

  const handleCloseModals = () => {
    setShowEditModal(false);
    setShowDeleteModal(false);
    setSelectedShowtime(null);
  };

  // Xử lý xóa showtime
  const handleDeleteShowtime = async () => {
    if (!selectedShowtime) return;
    setDeleteLoading(true);
    try {
      await showtimeService.deleteShowtime(
        selectedShowtime.movie_showtime_id.toString()
      );
      toast.success("Delete showtime successfully!");
      setShowDeleteModal(false);
      setSelectedShowtime(null);
      if (movieId) dispatch(fetchShowtimesByMovie(movieId));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Delete failed!");
    } finally {
      setDeleteLoading(false);
    }
  };

  if (!movieId) return <div>Movie not found</div>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-2xl font-bold">
              Showtime Management
            </CardTitle>
            <p className="text-muted-foreground mt-1">
              Movie: <span className="font-semibold">{movieName}</span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={handleSave}
              disabled={isSaveDisabled}
              className="bg-green-600 hover:bg-green-700"
            >
              {addShowtimesLoading ? "Saving..." : "Save Showtimes"}
            </Button>
            <Button variant="outline" onClick={() => navigate(-1)}>
              <FaArrowLeft className="mr-2" /> Back
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
              <p className="mt-2 text-muted-foreground">
                Loading cinema rooms...
              </p>
            </div>
          ) : (
            <ShowtimeManager
              value={showtimes}
              onChange={setShowtimes}
              error={addShowtimesError || undefined}
              cinemaRooms={cinemaRooms}
              failedShowtimes={addShowtimesResponse || []}
            />
          )}

          {/* Show all showtimes for this movie */}
          <div className="mt-10 relative">
            <h3 className="text-lg font-bold mb-4">
              All scheduled showtimes for this movie
            </h3>
            <MiniLoadingOverlay show={showtimesByMovieLoading} />
            {showtimesByMovieError ? (
              <div className="text-red-500 py-4">{showtimesByMovieError}</div>
            ) : showtimesByMovie.length === 0 ? (
              <div className="text-muted-foreground py-4">
                No showtimes for this movie yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {showtimesByMovie.map((st) => {
                  // Format date/time
                  const start = parse(
                    st.start_time,
                    "yyyy-MM-dd HH:mm:ss",
                    new Date()
                  );
                  const end = parse(
                    st.end_time,
                    "yyyy-MM-dd HH:mm:ss",
                    new Date()
                  );
                  const dateStr = format(start, "MMM do, yyyy");
                  const startTime = format(start, "HH:mm");
                  const endTime = format(end, "HH:mm");
                  return (
                    <div
                      key={st.movie_showtime_id}
                      className="relative bg-white dark:bg-slate-900 border-2 border-orange-400 dark:border-orange-500 rounded-lg p-3 shadow-sm hover:shadow-md hover:scale-[1.03] transition-transform duration-150 group flex flex-col items-center text-center overflow-hidden min-w-[210px] max-w-[250px] mx-auto"
                    >
                      {/* Edit & Delete Icons */}
                      <div className="absolute top-1.5 right-1.5 flex gap-1 z-20">
                        <button
                          className="p-1 rounded-full bg-blue-100 hover:bg-blue-200 text-blue-600 transition w-6 h-6 flex items-center justify-center"
                          onClick={() => handleOpenEditModal(st)}
                          title="Edit showtime"
                        >
                          <FaEdit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          className="p-1 rounded-full bg-red-100 hover:bg-red-200 text-red-600 transition w-6 h-6 flex items-center justify-center"
                          onClick={() => handleOpenDeleteModal(st)}
                          title="Delete showtime"
                        >
                          <FaTrash className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      {/* Header */}
                      <div className="flex items-center gap-1 mb-1 mt-1">
                        <span className="w-1.5 h-1.5 bg-orange-500 rounded-full animate-pulse"></span>
                        <span className="text-xs font-bold text-orange-600 uppercase tracking-wider">
                          Showtime
                        </span>
                      </div>
                      {/* Date */}
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <svg
                          width="14"
                          height="14"
                          fill="currentColor"
                          className="text-orange-500"
                        >
                          <use href="#icon-calendar" />
                        </svg>
                        <span className="text-sm font-semibold text-slate-900 dark:text-white">
                          {dateStr}
                        </span>
                      </div>
                      {/* Room */}
                      <div className="flex items-center justify-center gap-1 mb-1">
                        <svg
                          width="15"
                          height="15"
                          fill="currentColor"
                          className="text-orange-600"
                        >
                          <use href="#icon-room" />
                        </svg>
                        <span className="font-bold text-orange-600 text-base drop-shadow">
                          {st.cinema_room_name}
                        </span>
                      </div>
                      {/* Time */}
                      <div className="flex items-center justify-center gap-1 mt-1 mb-1">
                        <svg
                          width="14"
                          height="14"
                          fill="currentColor"
                          className="text-orange-500"
                        >
                          <use href="#icon-clock" />
                        </svg>
                        <span className="text-base font-bold text-slate-800 dark:text-white tracking-widest">
                          {startTime}
                        </span>
                        <span className="text-base text-orange-400 font-bold">
                          -
                        </span>
                        <span className="text-base font-bold text-slate-800 dark:text-white tracking-widest">
                          {endTime}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Modal Update */}
      {showEditModal && selectedShowtime && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 min-w-[370px] shadow-2xl relative border border-orange-300 dark:border-orange-700">
            <button
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 text-2xl"
              onClick={handleCloseModals}
              aria-label="Close"
            >
              ×
            </button>
            <h2 className="text-2xl font-bold mb-6 text-orange-600 flex items-center gap-2">
              <FaEdit className="inline-block" /> Update Showtime
            </h2>
            {/* Form update showtime */}
            <UpdateShowtimeForm
              showtime={selectedShowtime}
              cinemaRooms={cinemaRooms}
              onClose={handleCloseModals}
              movieId={movieId!}
              dispatch={dispatch}
            />
          </div>
        </div>
      )}

      {/* Modal Delete */}
      {showDeleteModal && selectedShowtime && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 min-w-[370px] shadow-2xl relative border border-red-300 dark:border-red-700 flex flex-col items-center">
            <button
              className="absolute top-3 right-3 text-slate-400 hover:text-slate-700 dark:hover:text-white text-2xl"
              onClick={handleCloseModals}
              aria-label="Close"
              disabled={deleteLoading}
            >
              ×
            </button>
            <div className="flex flex-col items-center mb-4">
              <FaTrash className="text-5xl text-red-500 mb-2 animate-bounce" />
              <h2 className="text-2xl font-bold mb-2 text-red-600 text-center">
                Delete Showtime?
              </h2>
              <p className="text-base text-slate-700 dark:text-slate-300 text-center mb-4 max-w-xs">
                Are you sure you want to delete this showtime? This action
                cannot be undone!
              </p>
              <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 rounded-xl px-6 py-4 w-full flex flex-col gap-2 items-center">
                <div className="flex gap-2 items-center">
                  <span className="font-bold text-lg text-red-800 dark:text-red-300 min-w-[60px]">
                    Room:
                  </span>
                  <span className="text-lg font-semibold text-slate-900 dark:text-white">
                    {selectedShowtime.cinema_room_name}
                  </span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="font-bold text-lg text-red-800 dark:text-red-300 min-w-[60px]">
                    Date:
                  </span>
                  <span className="text-lg font-semibold text-slate-900 dark:text-white">
                    {selectedShowtime.start_time.slice(0, 10)}
                  </span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="font-bold text-lg text-red-800 dark:text-red-300 min-w-[60px]">
                    Time:
                  </span>
                  <span className="text-lg font-semibold text-slate-900 dark:text-white">
                    {selectedShowtime.start_time.slice(11, 16)} -{" "}
                    {selectedShowtime.end_time.slice(11, 16)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 w-full mt-6">
              <button
                className="px-5 py-3 text-lg bg-slate-200 dark:bg-slate-700 dark:text-white rounded font-semibold hover:bg-slate-300 dark:hover:bg-slate-600 transition"
                onClick={handleCloseModals}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                className="px-5 py-3 bg-red-600 text-white rounded hover:bg-red-700 font-bold shadow text-lg"
                onClick={handleDeleteShowtime}
                disabled={deleteLoading}
              >
                {deleteLoading ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShowtimeManagementPage;

// Thêm component form update showtime ở cuối file
function UpdateShowtimeForm({
  showtime,
  cinemaRooms,
  onClose,
  movieId,
  dispatch,
}: {
  showtime: MovieShowtime;
  cinemaRooms: CinemaRoom[];
  onClose: () => void;
  movieId: string;
  dispatch: AppDispatch;
}) {
  const [roomId, setRoomId] = React.useState(
    showtime.cinema_room_id.toString()
  );
  const [date, setDate] = React.useState<Date | undefined>(
    new Date(showtime.start_time)
  );
  const [time, setTime] = React.useState(showtime.start_time.slice(11, 16));
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Kiểm tra thay đổi
  const isChanged =
    roomId !== showtime.cinema_room_id.toString() ||
    (date &&
      date.toISOString().slice(0, 10) !== showtime.start_time.slice(0, 10)) ||
    time !== showtime.start_time.slice(11, 16);
  const isValid = roomId && date && time;

  // Gọi API update
  const handleUpdate = async () => {
    if (!isChanged || !isValid) return;
    setLoading(true);
    setError(null);
    try {
      const data = {
        cinema_room_id: Number(roomId),
        date: date!.toISOString().slice(0, 10),
        time,
      };
      const res = await showtimeService.updateShowtime(
        showtime.movie_showtime_id.toString(),
        data
      );
      // Nếu backend trả về success: false hoặc error
      if (
        res &&
        typeof res === "object" &&
        res.success === false &&
        res.error &&
        typeof res.error === "string"
      ) {
        setError(res.error);
        return;
      }
      if (
        res &&
        typeof res === "object" &&
        res.success === false &&
        res.error &&
        typeof res.error === "object" &&
        res.error !== null &&
        "message" in res.error &&
        typeof (res.error as any).message === "string"
      ) {
        setError((res.error as any).message);
        return;
      }
      toast.success("Update showtime successfully!");
      onClose();
      dispatch(fetchShowtimesByMovie(movieId));
    } catch (err: unknown) {
      let handled = false;
      if (typeof err === "object" && err !== null && "response" in err) {
        const response = (err as any).response;
        if (
          response &&
          response.data &&
          response.data.error &&
          typeof response.data.error.message === "string"
        ) {
          setError(response.data.error.message);
          handled = true;
        }
        // Nếu là lỗi hệ thống (status >= 500), log ra console
        if (response && response.status >= 500) {
          console.error("[UPDATE SHOWTIME] Server error:", response);
        }
      }
      if (!handled) {
        setError("Update failed!");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="space-y-7">
      <div>
        <label className="block text-lg font-bold mb-2 text-slate-700 dark:text-slate-200">
          Cinema Room
        </label>
        <select
          className="w-full border rounded px-4 py-3 text-lg font-semibold focus:outline-none focus:ring-2 focus:ring-orange-400 bg-background border-slate-300 dark:border-slate-600"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
        >
          {cinemaRooms.map((room) => (
            <option key={room.cinema_room_id} value={room.cinema_room_id}>
              {room.cinema_room_name}
            </option>
          ))}
        </select>
      </div>
      <DateTimePicker
        date={date}
        time={time}
        onChange={({ date, time }) => {
          setDate(date);
          setTime(time || "");
        }}
        label="Showtime"
      />
      {error && (
        <div className="text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 text-base font-semibold text-center">
          {error}
        </div>
      )}
      <div className="flex justify-end gap-3 mt-6">
        <button
          type="button"
          className="px-5 py-3 text-lg bg-slate-200 rounded font-semibold hover:bg-slate-300"
          onClick={onClose}
          disabled={loading}
        >
          Cancel
        </button>
        <button
          type="button"
          className={`px-5 py-3 rounded font-bold shadow text-white text-lg ${
            isChanged && isValid && !loading
              ? "bg-blue-600 hover:bg-blue-700"
              : "bg-blue-300 cursor-not-allowed"
          }`}
          disabled={!isChanged || !isValid || loading}
          onClick={handleUpdate}
        >
          {loading ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
