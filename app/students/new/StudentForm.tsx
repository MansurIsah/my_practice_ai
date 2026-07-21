"use client";

import { useActionState } from "react";
import { addStudent } from "./actions";
import SubmitButton from "./SubmitButton";

export default function StudentForm() {
  const [state, formAction] = useActionState(
    addStudent,
    null
  );

  return (
    <form action={formAction}>
      <div>
        <label>Name</label>
        <input name="name" />
      </div>

      <div>
        <label>Age</label>
        <input
          type="number"
          name="age"
        />
      </div>

      <div>
        <label>Department</label>
        <input name="department" />
      </div>

      <SubmitButton />

      {state && (
        <p>{state}</p>
      )}
    </form>
  );
}