interface AdSlotProps {
  enabled: boolean;
  clientId?: string;
  slotLabel?: string;
  format?: 'horizontal' | 'rectangle';
}

export function AdSlot({
  enabled,
  clientId,
  slotLabel = 'مساحة إعلانية',
  format = 'horizontal',
}: AdSlotProps) {
  if (!enabled) return null;

  const heightClass = format === 'rectangle' ? 'min-h-[250px]' : 'min-h-[96px]';

  return (
    <aside
      aria-label="إعلان"
      data-ad-client={clientId || undefined}
      className={`w-full ${heightClass} border border-[#E6E2D8] dark:border-[#2E2D2A] bg-[#F5F2EC]/70 dark:bg-[#17171A] flex flex-col items-center justify-center px-4 py-3 text-center`}
    >
      <span className="text-[11px] font-heading text-[#6B707B] dark:text-[#989388] mb-1">
        إعلان
      </span>
      <p className="text-xs text-[#6B707B] dark:text-[#8E897F] font-heading">
        {clientId ? `وحدة Google AdSense مهيأة (${clientId})` : slotLabel}
      </p>
    </aside>
  );
}
