import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import StudentsList from "./components/studentList";

export default async function StudentsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    department?: string;
    page?: string;
    sort?: string;
  }>;
}) {
  const params = await searchParams;

  const search = params.search ?? "";
  const department = params.department ?? "";
  const page = Number(params.page ?? "1");
  const sort = params.sort ?? "newest";

  const supabase = await createClient();
  const {
  data: { user },
  } = await supabase.auth.getUser();

  const PAGE_SIZE = 5;

  const start = (page - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE - 1;

  // Count query
  let countQuery = supabase
    .from("students")
    .select("*", { count: "exact", head: true })
    .ilike("name", `%${search}%`);

  if (department) {
    countQuery = countQuery.eq("department", department);
  }

  const { count } = await countQuery;

  const totalPages = Math.ceil((count ?? 0) / PAGE_SIZE);

  const queryString = new URLSearchParams();

  if (search) {
    queryString.set("search", search);
  }

  if (department) {
    queryString.set("department", department);
  }

  if (sort) {
    queryString.set("sort", sort);
  }

  // Students query
  let query = supabase
    .from("students")
    .select("*")
    .ilike("name", `%${search}%`);

  if (department) {
    query = query.eq("department", department);
  }

  let orderColumn = "created_at";
  let ascending = false;

  switch (sort) {
    case "oldest":
      orderColumn = "created_at";
      ascending = true;
      break;

    case "name-asc":
      orderColumn = "name";
      ascending = true;
      break;

    case "name-desc":
      orderColumn = "name";
      ascending = false;
      break;

    case "age-asc":
      orderColumn = "age";
      ascending = true;
      break;

    case "age-desc":
      orderColumn = "age";
      ascending = false;
      break;

    default:
      orderColumn = "created_at";
      ascending = false;
  }

  const { data: students, error } = await query
    .order(orderColumn, { ascending })
    .range(start, end);

  if (error) {
    return <p>Failed to load students.</p>;
  }

  if (!students || students.length === 0) {
    if (count === 0) {
      return (
        <main>
          <h1>Students</h1>

          <p>No students have been added yet.</p>

          <Link href="/students/new">
            Add Your First Student
          </Link>
        </main>
      );
    }

    return (
      <main>
        <h1>Students</h1>

        <p>No students matched your search.</p>

        <Link href="/students">
          Clear Filters
        </Link>
      </main>
    );
  }

  return (
    <main>
      <form>
        <input
          type="text"
          name="search"
          placeholder="Search students..."
          defaultValue={search}
        />

        <select
          name="department"
          defaultValue={department}
        >
          <option value="">All Departments</option>
          <option value="Computer Science">
            Computer Science
          </option>
          <option value="Medicine">
            Medicine
          </option>
          <option value="Engineering">
            Engineering
          </option>
        </select>

        <select
          name="sort"
          defaultValue={sort}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="name-asc">Name (A-Z)</option>
          <option value="name-desc">Name (Z-A)</option>
          <option value="age-asc">Age (Low-High)</option>
          <option value="age-desc">Age (High-Low)</option>
        </select>

        <button type="submit">
          Search
        </button>
      </form>

      <br />

      <h1>Students</h1>

      <Link href="/students/new">
        Add Student
      </Link>

      <br />
      <br />

      <StudentsList
        initialStudents={students}
        user={user}
      />

      <hr />

      <div>
        {page > 1 && (
          <Link
            href={`/students?${queryString.toString()}&page=${page - 1}`}
          >
            ← Previous
          </Link>
        )}

        {" | "}

        Page {page} of {totalPages}

        {" | "}

        {page < totalPages && (
          <Link
            href={`/students?${queryString.toString()}&page=${page + 1}`}
          >
            Next →
          </Link>
        )}
      </div>
    </main>
  );
}