export default function Table() {
  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden">
      <table className="w-full">
        <thead className="bg-blue-600 text-white">
          <tr>
            <th className="p-3 text-left">Admission No</th>
            <th className="p-3 text-left">Name</th>
            <th className="p-3 text-left">Course</th>
            <th className="p-3 text-left">Status</th>
          </tr>
        </thead>

        <tbody>
          <tr className="border-b">
            <td className="p-3">ICT001</td>
            <td className="p-3">John Doe</td>
            <td className="p-3">Telecommunications</td>
            <td className="p-3">Active</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
