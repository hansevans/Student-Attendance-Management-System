interface InputProps {
  label: string;
  type?: string;
  placeholder?: string;
}

export default function Input({
  label,
  type = "text",
  placeholder,
}: InputProps) {
  return (
    <div className="flex flex-col gap-2">
      <label className="text-gray-700 font-medium">
        {label}
      </label>

      <input
        type={type}
        placeholder={placeholder}
        className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}
