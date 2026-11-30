import { useNavigate } from "react-router-dom";

const classes = [
  {
    id: 1,
    course: "Computer Networking",
    room: "Lab 2",
    time: "08:00 AM - 10:00 AM",
  },
  {
    id: 2,
    course: "Data Communication",
    room: "Lab 1",
    time: "11:00 AM - 01:00 PM",
  },
  {
    id: 3,
    course: "Network Security",
    room: "Room B12",
    time: "02:00 PM - 04:00 PM",
  },
];

export default function TodayClasses() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Today's Classes
        </h1>

        <p className="text-gray-500 mt-1">
          Select a class to begin taking attendance.
        </p>
      </div>

      {/* Class Cards */}
      <div className="grid gap-5">
        {classes.map((item) => (
          <div
            key={item.id}
            className="bg-white rounded-xl shadow-md border border-gray-200 p-6 flex justify-between items-center"
          >
            <div>
              <h2 className="text-xl font-semibold text-gray-800">
                {item.course}
              </h2>

              <p className="text-gray-600 mt-1">
                🕒 {item.time}
              </p>

              <p className="text-gray-500">
                📍 {item.room}
              </p>
            </div>

       <button
  onClick={() => {
    console.log("Navigating...");
    navigate(`/attendance/${item.id}`);
  }}
  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
>
  Start Attendance
</button>
          </div>
        ))}
      </div>
    </div>
  );
}
