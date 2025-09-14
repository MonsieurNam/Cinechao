const TimeColumn = () => {
  const hours = Array.from({ length: 24 }, (_, i) => i); // 0 → 23

  return (
    <div className="sticky left-0 top-0 z-20 bg-white dark:bg-slate-900 w-16 text-right pr-2 text-sm border-r border-gray-200 dark:border-slate-700 min-h-[calc(60px*24+32px)]">
      <div className="h-8 font-semibold text-slate-900 dark:text-white">
        GMT+07
      </div>
      {hours.map((hour) => (
        <div
          key={hour}
          className="h-[60px] flex items-start justify-end pr-1 text-slate-800 dark:text-slate-300 font-medium"
        >
          {hour === 0
            ? "12 AM"
            : hour < 12
            ? `${hour} AM`
            : `${hour === 12 ? 12 : hour - 12} PM`}
        </div>
      ))}
    </div>
  );
};

export default TimeColumn;
