import { useEffect, useState } from 'react';

export type CopyBlogLink = (url: string, target: 'post' | 'section') => Promise<void>;

function copyWithSelection(url: string) {
  const previousFocus = document.activeElement;
  const field = document.createElement('textarea');
  field.value = url;
  field.readOnly = true;
  field.tabIndex = -1;
  field.className = 'fixed left-0 top-0 h-px w-px opacity-0';
  document.body.append(field);

  try {
    field.focus({ preventScroll: true });
    field.select();
    return document.execCommand('copy');
  } finally {
    field.remove();
    if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
  }
}

export default function useBlogLinkCopy(scope: string) {
  const [notice, setNotice] = useState<{ scope: string; message: string } | null>(null);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const copyLink: CopyBlogLink = async (url, target) => {
    let copied = false;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        copied = true;
      } else {
        copied = copyWithSelection(url);
      }
    } catch {
      copied = false;
    }
    setNotice({ scope, message: copied ? 'Link copied' : `Couldn’t copy the ${target} link.` });
  };

  return { copyLink, notice: notice?.scope === scope ? notice.message : '' };
}
