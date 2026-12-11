export default function BlogCopyNotice({ message }: { message: string }) {
  return (
    <div role="status" className={message ? 'pointer-events-none fixed bottom-5 right-5 z-[60] max-w-[calc(100%-2.5rem)] rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink shadow-sm' : 'sr-only'}>
      {message}
    </div>
  );
}
