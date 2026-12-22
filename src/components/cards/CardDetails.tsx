interface CardDetailsProps {
  /** Label and value pairs; entries without a value are left out. */
  items: [label: string, value: string | null | undefined][];
}

export default function CardDetails({ items }: CardDetailsProps) {
  return (
    <dl className="flex flex-wrap gap-x-6 gap-y-3 mt-4 pt-4 border-t border-line">
      {items.map(([label, value]) =>
        value ? (
          <div key={label}>
            <dt className="text-xs text-muted">{label}</dt>
            <dd className="text-sm font-medium">{value}</dd>
          </div>
        ) : null
      )}
    </dl>
  );
}
