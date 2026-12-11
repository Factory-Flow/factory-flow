import { useEffect, useId, useRef, useState } from 'react';
import { ArrowUpRight, FileCode2, Link2, Mail, Share, Share2 } from 'lucide-react';
import { blogPostMarkdownPath, blogPostPath } from '../../data/blogRoutes';
import type { CopyBlogLink } from './useBlogLinkCopy';

type PostActionsProps = {
  title: string;
  slug: string;
  copyLink: CopyBlogLink;
};

const itemClass = 'flex w-full cursor-pointer items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-ink-2 hover:bg-surface hover:text-ink';
const itemIconClass = 'shrink-0 text-ink-3';

export default function PostActions({ title, slug, copyLink }: PostActionsProps) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const dropdown = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const postUrl = new URL(blogPostPath(slug), window.location.origin).href;
  const linkedinUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`;
  const emailUrl = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(postUrl)}`;

  useEffect(() => {
    if (!open) return;
    const dismissOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !dropdown.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener('pointerdown', dismissOutside);
    return () => document.removeEventListener('pointerdown', dismissOutside);
  }, [open]);

  const close = () => {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };

  const sharePost = async () => {
    close();
    try {
      await navigator.share({ title, url: postUrl });
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      await copyLink(postUrl, 'post');
    }
  };

  return (
    <div
      ref={dropdown}
      className={`relative shrink-0 ${open ? 'z-30' : 'z-10'}`}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(event) => {
        if (!open || event.key !== 'Escape') return;
        event.preventDefault();
        event.stopPropagation();
        close();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-label={`Share options for ${title}`}
        title="Share options"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((current) => !current)}
        className="grid size-9 cursor-pointer place-items-center rounded-md text-ink-3 transition-colors hover:bg-surface hover:text-ink focus-visible:text-ink aria-expanded:bg-surface aria-expanded:text-ink"
      >
        <Share2 size={18} aria-hidden="true" />
      </button>

      <ul id={listId} hidden={!open} className="absolute right-0 top-full z-30 mt-1 w-52 max-w-[calc(100vw-3rem)] rounded-xl border border-line bg-canvas p-1.5 shadow-lg">
        <li>
          <button
            type="button"
            className={itemClass}
            onClick={() => {
              close();
              void copyLink(postUrl, 'post');
            }}
          >
            <Link2 className={itemIconClass} size={16} aria-hidden="true" />
            Copy link
          </button>
        </li>
        <li>
          <a className={itemClass} href={linkedinUrl} target="_blank" rel="noopener noreferrer" onClick={close}>
            <ArrowUpRight className={itemIconClass} size={16} aria-hidden="true" />
            Share on LinkedIn
          </a>
        </li>
        <li>
          <a className={itemClass} href={emailUrl} onClick={close}>
            <Mail className={itemIconClass} size={16} aria-hidden="true" />
            Share by email
          </a>
        </li>
        {typeof navigator.share === 'function' && (
          <li>
            <button type="button" className={itemClass} onClick={sharePost}>
              <Share className={itemIconClass} size={16} aria-hidden="true" />
              Share to other apps
            </button>
          </li>
        )}
        <li>
          <a className={itemClass} href={blogPostMarkdownPath(slug, 'txt')} target="_blank" rel="noopener" onClick={close}>
            <FileCode2 className={itemIconClass} size={16} aria-hidden="true" />
            View Markdown
          </a>
        </li>
      </ul>
    </div>
  );
}
