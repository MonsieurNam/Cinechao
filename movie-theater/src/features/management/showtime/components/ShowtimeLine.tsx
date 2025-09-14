import dayjs from "dayjs";

const ShowtimeLine = () => {
  const now = dayjs();
  const top = now.hour() * 60 + now.minute(); // 1 phút = 1px nếu scale 60px/giờ

  return (
    <div className="absolute left-0 w-full z-30" style={{ top: `${top}px` }}>
      {/* Line chạy ngang */}
      <div className="w-full h-[2px] bg-red-600" />
    </div>
  );
};

export default ShowtimeLine;
