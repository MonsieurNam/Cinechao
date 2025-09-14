/* eslint-disable @typescript-eslint/no-explicit-any */
// src/features/management/bookings/invoicesSlice.ts

import { bookingService } from "@/services/booking";
import type { InvoiceListItem } from "@/types/invoice";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  InvoiceDetails,
  UpdateInvoiceStatusPayload,
} from "../../../services/booking";

// Định nghĩa cấu trúc State của slice này
interface InvoicesState {
  masterList: InvoiceListItem[]; // Danh sách gốc chứa TẤT CẢ hóa đơn
  currentInvoiceDetails: InvoiceDetails | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}

const initialState: InvoicesState = {
  masterList: [],
  currentInvoiceDetails: null,
  status: "idle",
  error: null,
};

// --- AsyncThunks ---

/**
 * Thunk để fetch TẤT CẢ các hóa đơn bằng cách lặp qua các trang.
 * Dùng cho trang ManageBookingsPage.
 */
export const fetchAllInvoices = createAsyncThunk(
  "invoices/fetchAllInvoices",
  async (_, { rejectWithValue }) => {
    try {
      let currentPage = 1;
      let allInvoices: InvoiceListItem[] = [];
      let totalPages = 1;
      const limit = 50; // Lấy 50 item mỗi lần để giảm số lượng request API

      while (currentPage <= totalPages) {
        console.log(`Fetching page ${currentPage} of ${totalPages}...`);

        const response = await bookingService.getInvoices({
          page: currentPage,
          limit: limit,
        });

        if (response.success && response.data) {
          allInvoices = [...allInvoices, ...response.data];

          // Cập nhật tổng số trang từ response của lần gọi đầu tiên
          if (currentPage === 1) {
            totalPages = response.pagination.totalPages;
          }
        } else {
          // Nếu một trang bất kỳ bị lỗi, dừng lại và báo lỗi
          throw new Error("Failed to fetch a page of invoices.");
        }

        // Chuyển sang trang tiếp theo
        currentPage++;
      }

      console.log(`Successfully fetched all ${allInvoices.length} invoices.`);
      return allInvoices;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch all invoices."
      );
    }
  }
);

/**
 * Thunk để fetch chi tiết một hóa đơn cụ thể (sử dụng cho BookingDetailsPage).
 */
export const fetchInvoiceDetails = createAsyncThunk(
  "invoices/fetchInvoiceDetails",
  async (invoiceId: string, { rejectWithValue }) => {
    try {
      const response = await bookingService.getInvoiceDetails(invoiceId);
      return response.data;
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to fetch invoice details."
      );
    }
  }
);

/**
 * Thunk để cập nhật trạng thái của một hóa đơn.
 */
export const updateInvoiceStatus = createAsyncThunk(
  "invoices/updateInvoiceStatus",
  async (
    {
      invoiceId,
      status,
    }: { invoiceId: string; status: UpdateInvoiceStatusPayload["status"] },
    { rejectWithValue }
  ) => {
    try {
      await bookingService.updateInvoiceStatus(invoiceId, { status });
      return { invoiceId, newStatus: status };
    } catch (err: any) {
      return rejectWithValue(
        err.response?.data?.message || "Failed to update status."
      );
    }
  }
);

const invoicesSlice = createSlice({
  name: "invoices",
  initialState,
  reducers: {
    /**
     * Action để dọn dẹp chi tiết hóa đơn khi người dùng rời khỏi trang chi tiết.
     */
    clearCurrentInvoiceDetails: (state) => {
      state.currentInvoiceDetails = null;
      // Không reset status chung, vì status này đại diện cho danh sách masterList
    },
  },
  extraReducers: (builder) => {
    builder
      // --- Xử lý cho fetchAllInvoices (Trang danh sách) ---
      .addCase(fetchAllInvoices.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(
        fetchAllInvoices.fulfilled,
        (state, action: PayloadAction<InvoiceListItem[]>) => {
          state.status = "succeeded";
          state.masterList = action.payload; // Lưu toàn bộ danh sách
        }
      )
      .addCase(fetchAllInvoices.rejected, (state, action) => {
        state.status = "failed";
        state.masterList = [];
        state.error = action.payload as string;
      })

      // --- Xử lý cho fetchInvoiceDetails (Trang chi tiết) ---
      // Chúng ta có thể dùng status chung, hoặc thêm một status riêng cho trang chi tiết
      // Dùng chung status sẽ làm cả trang danh sách hiển thị loading khi xem chi tiết, không tối ưu
      // Tạm thời để riêng, không ảnh hưởng đến status chung
      .addCase(fetchInvoiceDetails.pending, (state) => {
        state.currentInvoiceDetails = null; // Xóa dữ liệu cũ
      })
      .addCase(
        fetchInvoiceDetails.fulfilled,
        (state, action: PayloadAction<InvoiceDetails>) => {
          state.currentInvoiceDetails = action.payload;
        }
      )
      .addCase(fetchInvoiceDetails.rejected, (state, action) => {
        // Gán lỗi để component chi tiết có thể hiển thị
        state.error = action.payload as string;
      })

      // --- Xử lý cho updateInvoiceStatus (Hành động cập nhật) ---
      .addCase(updateInvoiceStatus.fulfilled, (state, action) => {
        const { invoiceId, newStatus } = action.payload;
        // Cập nhật trạng thái trong danh sách gốc (masterList)
        const invoiceInList = state.masterList.find(
          (inv) => inv.INVOICE_ID === invoiceId
        );
        if (invoiceInList) {
          invoiceInList.STATUS = newStatus;
        }
        // Cập nhật trạng thái trong trang chi tiết nếu đang xem hóa đơn đó
        if (state.currentInvoiceDetails?.invoice.INVOICE_ID === invoiceId) {
          state.currentInvoiceDetails.invoice.STATUS = newStatus;
        }
      })
      .addCase(updateInvoiceStatus.rejected, (state, action) => {
        // Lưu lỗi để có thể hiển thị thông báo toast
        state.error = action.payload as string;
      });
  },
});

export const { clearCurrentInvoiceDetails } = invoicesSlice.actions;
export default invoicesSlice.reducer;
