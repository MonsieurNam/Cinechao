"use client";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ChevronDownIcon } from "lucide-react";
import * as React from "react";

export interface DateTimePickerProps {
  date?: Date;
  time?: string; // "HH:mm"
  onChange?: (val: { date?: Date; time?: string }) => void;
  label?: string;
}

export const DateTimePicker: React.FC<DateTimePickerProps> = ({
  date: propDate,
  time: propTime,
  onChange,
  label = "Date & Time",
}) => {
  const [open, setOpen] = React.useState(false);
  const [date, setDate] = React.useState<Date | undefined>(propDate);
  const [time, setTime] = React.useState<string>(propTime || "");

  React.useEffect(() => {
    setDate(propDate);
  }, [propDate]);
  React.useEffect(() => {
    setTime(propTime || "");
  }, [propTime]);

  React.useEffect(() => {
    onChange?.({ date, time });
    // eslint-disable-next-line
  }, [date, time]);

  return (
    <div className="flex gap-6 items-end">
      <div className="flex flex-col gap-2">
        <Label htmlFor="date-picker" className="text-base font-semibold px-1">
          {label}
        </Label>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="date-picker"
              className="w-40 justify-between font-semibold text-lg bg-background border-slate-300 dark:border-slate-600"
            >
              {date ? date.toLocaleDateString() : "Select date"}
              <ChevronDownIcon />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto overflow-hidden p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              captionLayout="dropdown"
              onSelect={(d) => {
                setDate(d);
                setOpen(false);
              }}
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="time-picker" className="text-base font-semibold px-1">
          Time
        </Label>
        <Input
          type="time"
          id="time-picker"
          step="60"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          className="bg-background text-lg font-semibold w-32 border-slate-300 dark:border-slate-600"
        />
      </div>
    </div>
  );
};
