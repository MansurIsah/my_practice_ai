import Link from "next/link";
import { deleteStudent } from "../action";

type Student = {
  id: number;
  name: string;
  age: number;
  department: string;
};

export default function StudentCard({
  student,
}: {
  student: Student;
}) {
  return (
    <div>
      <h2>{student.name}</h2>

      <p>Age: {student.age}</p>

      <p>Department: {student.department}</p>

      <Link href={`/students/${student.id}/edit`}>
        Edit
      </Link>

      <form action={deleteStudent}>
        <input
          type="hidden"
          name="id"
          value={student.id}
        />

        <button type="submit">
          Delete
        </button>
      </form>

      <hr />
    </div>
  );
}