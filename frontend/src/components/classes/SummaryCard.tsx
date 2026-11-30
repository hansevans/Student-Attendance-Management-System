interface Props {
  title: string;
  value: string | number;
  color?: string;
}

export default function SummaryCard({
  title,
  value,
  color = "bg-white",
}: Props) {
  return (
    <div
      className={`${color} rounded-xl shadow-md p-6 border hover:shadow-lg transition`}
    >
      <h3 className="text-gray-500 text-sm font-medium">
        {title}
      </h3>

      <p className="text-3xl font-bold mt-2">
        {value}
      </p>
    </div>
  );
}
