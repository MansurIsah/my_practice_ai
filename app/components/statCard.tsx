import { ReactNode } from "react";

type StatCardProps = {
  title: string;
  number: number;
  icon: ReactNode;
};

export default function StatCard({
  title,
  number,
  icon,
}: StatCardProps) {
  return (
    <div>
      <div>
        {icon}
        <h2>
          {title}
        </h2>
      </div>

      <p>
        {number}
      </p>
    </div>
  );
}