"use client";

import { addDays, format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

interface DatePickerProps {
  date?: Date;
  onDateChange?: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
}

export function DatePicker({
  date,
  onDateChange,
  placeholder = "Pick a date",
  className,
}: DatePickerProps) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant={"outline"}
          className={cn(
            "w-full justify-start text-left font-normal bg-slate-50 dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700/80 focus:bg-white dark:focus:bg-slate-700 focus:ring-2 focus:ring-orange-500/20 focus:border-orange-400 dark:focus:border-orange-500 transition-all duration-200",
            !date && "text-slate-500 dark:text-slate-400",
            className
          )}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "PPP") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="flex w-auto flex-col space-y-2 p-2 bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 shadow-xl dark:shadow-2xl"
      >
        <Select
          onValueChange={(value) => {
            if (value === "clear") {
              onDateChange?.(undefined);
            } else {
              onDateChange?.(addDays(new Date(), parseInt(value)));
            }
          }}
        >
          <SelectTrigger className="bg-slate-50 dark:bg-slate-700/60 border-slate-300 dark:border-slate-600 text-slate-900 dark:text-white">
            <SelectValue placeholder="Quick select" />
          </SelectTrigger>
          <SelectContent
            position="popper"
            className="bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700"
          >
            <SelectItem
              value="0"
              className="text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Today
            </SelectItem>
            <SelectItem
              value="1"
              className="text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              Tomorrow
            </SelectItem>
            <SelectItem
              value="3"
              className="text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              In 3 days
            </SelectItem>
            <SelectItem
              value="7"
              className="text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-700"
            >
              In a week
            </SelectItem>
            <SelectItem
              value="clear"
              className="text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              Clear date
            </SelectItem>
          </SelectContent>
        </Select>
        <div className="rounded-md border border-slate-200 dark:border-slate-700">
          <Calendar
            mode="single"
            selected={date}
            onSelect={onDateChange}
            className="bg-white dark:bg-slate-800"
          />
        </div>
      </PopoverContent>
    </Popover>
  );
}
