interface CardProps {
  title: string;
  value: string | number;
}

export default function Card({ title, value }: CardProps) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
      <h2 className="text-gray-500 text-sm font-medium">{title}</h2>

      <p className="text-3xl font-bold text-blue-700 mt-3">
        {value}
      </p>
    </div>
  );
}
