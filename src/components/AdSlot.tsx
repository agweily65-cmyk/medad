interface AdSlotProps {
  enabled: boolean;
  clientId?: string;
  slotId?: string;
  format?: 'horizontal' | 'rectangle';
}

export function AdSlot({
  enabled,
  clientId,
  slotId,
  format = 'horizontal',
}: AdSlotProps) {
  const cleanClientId = (clientId || '').trim();
  const isRealAd = enabled && /^ca-pub-\d{10,}$/i.test(cleanClientId);

  // Auto-hide completely in production when no real AdSense publisher ID is configured
  if (!isRealAd) return null;

  const heightClass = format === 'rectangle' ? 'min-h-[250px]' : 'min-h-[96px]';

  return (
    <aside
      aria-label="إعلان"
      data-ad-client={cleanClientId}
      data-ad-slot={slotId || undefined}
      className={`w-full ${heightClass} flex flex-col items-center justify-center px-4 py-3 text-center`}
    >
      <ins
        className="adsbygoogle block w-full"
        data-ad-client={cleanClientId}
        data-ad-slot={slotId || undefined}
        data-ad-format={format === 'rectangle' ? 'rectangle' : 'auto'}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
