import { DataTable } from "../components/data-table";
import { columns, type ICourse } from "../components/data-table/columns";

const InstructorNotificationsView = () => {
  const data: ICourse[] = [
    {
      id: "728ed52f",
      amount: 100,
      status: "pending",
      email: "m@example.com",
    },
  ];

  return (
    <div>
      <DataTable columns={columns} data={data} />
    </div>
  );
};

export default InstructorNotificationsView;
