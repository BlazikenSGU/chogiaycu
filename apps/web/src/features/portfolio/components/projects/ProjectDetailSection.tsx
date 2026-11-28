import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

interface Props {
  title: string;
  icon: LucideIcon;
  children: ReactNode;
}

export default function ProjectDetailSection({
  title,
  icon: Icon,
  children,
}: Props) {
  return (
    <section className="space-y-4">
      <h3
        className="
          flex items-center gap-2
          text-base font-semibold
        "
      >
        <Icon
          size={19}
          strokeWidth={1.8}
        />

        {title}
      </h3>

      {children}
    </section>
  );
}