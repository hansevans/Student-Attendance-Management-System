import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  FaUsers,
  FaBook,
  FaCalendarAlt,
  FaChartBar,
  FaGraduationCap,
  FaBuilding,
} from "react-icons/fa";

interface ClassDetailsData {
  id: number;
  class_code: string;
  course_name: string;
  department_name: string;
  level: number;
  academic_year: string;
  student_count: number;
  unit_count: number;
}

interface SummaryCardProps {
  title: string;
  value: string | number;
  icon: React.ReactNode;
}

function SummaryCard({
  title,
  value,
  icon,
}: SummaryCardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border hover:shadow-lg transition">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">
            {title}
          </p>

          <h2 className="text-2xl font-bold mt-2">
            {value}
          </h2>
        </div>

        <div className="text-blue-600 text-3xl">
          {icon}
        </div>
      </div>
    </div>
  );
}

interface ActionCardProps {
  title: string;
  color: string;
  onClick: () => void;
}

function ActionCard({
  title,
  color,
  onClick,
}: ActionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${color} text-white rounded-xl h-36 text-3xl font-bold hover:scale-105 transition`}
    >
      {title}
    </button>
  );
}

export default function ClassDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [classData, setClassData] =
    useState<ClassDetailsData | null>(null);

  useEffect(() => {
    const fetchClass = async () => {
      try {
        if (!id) return;

      const res = await axios.get(
  `http://localhost:5173/api/classes/${id}`
);

        console.log("CLASS DETAILS:", res.data);

        setClassData(res.data.data);
      } catch (error) {
        console.error(
          "FAILED TO LOAD CLASS:",
          error
        );
      }
    };

    fetchClass();
  }, [id]);

  if (!classData) {
    return (
      <div className="p-8 text-xl">
        Loading class...
      </div>
    );
  }

  return (
    <div className="p-8">

      {/* ==============================
          HEADER
      ============================== */}

      <h1 className="text-5xl font-bold mb-2">
        {classData.class_code}
      </h1>

      <p className="text-gray-500 text-lg mb-8">
        Class Dashboard
      </p>

      {/* ==============================
          SUMMARY CARDS
      ============================== */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

        <SummaryCard
          title="Course"
          value={classData.course_name}
          icon={<FaGraduationCap />}
        />

        <SummaryCard
          title="Department"
          value={classData.department_name}
          icon={<FaBuilding />}
        />

        <SummaryCard
          title="Students"
          value={classData.student_count}
          icon={<FaUsers />}
        />

        <SummaryCard
          title="Units"
          value={classData.unit_count}
          icon={<FaBook />}
        />

        <SummaryCard
          title="Level"
          value={`Level ${classData.level}`}
          icon={<FaCalendarAlt />}
        />

        <SummaryCard
          title="Academic Year"
          value={classData.academic_year}
          icon={<FaChartBar />}
        />

      </div>

      {/* ==============================
          ACTION BUTTONS
      ============================== */}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">

        {/* STUDENTS */}

        <ActionCard
          title="Students"
          color="bg-blue-600"
          onClick={() => {
            console.log(
              "GOING TO STUDENTS:",
              `/classes/${id}/students`
            );

            navigate(`/classes/${id}/students`);
          }}
        />

        {/* UNITS */}

        <ActionCard
          title="Units"
          color="bg-green-600"
          onClick={() => {
            console.log(
              "GOING TO UNITS:",
              `/classes/${id}/units`
            );

            navigate(`/classes/${id}/units`);
          }}
        />

        {/* TIMETABLE */}

        <ActionCard
          title="Timetable"
          color="bg-purple-600"
          onClick={() => {
            navigate(`/classes/${id}/timetable`);
          }}
        />

        {/* REPORTS */}

        <ActionCard
          title="Reports"
          color="bg-orange-600"
          onClick={() => {
            navigate(`/classes/${id}/reports`);
          }}
        />

      </div>

    </div>
  );
}
