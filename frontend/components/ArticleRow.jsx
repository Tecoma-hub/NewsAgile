// frontend/components/ArticleRow.jsx
import React from 'react';
import FlagEmoji from './FlagEmoji';

const isObjectId = (s) => typeof s === 'string' && /^[0-9a-fA-F]{24}$/.test(s);

// Format relative time (e.g., "2h ago")
function timeAgo(iso) {
  const d = new Date(iso);
  const diff = Math.max(0, Date.now() - d.getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export default function ArticleRow({ article, onView }) {
  const { _id, title, snippet, url, source, publishedAt, locale } = article || {};

  const clickView = () => {
    if (isObjectId(_id)) onView?.(_id);
  };

  return (
    <article className="nn-row" data-testid="article-row">
      {/* Flag */}
      <div className="nn-flag" aria-label={`Region: ${locale || 'global'}`}>
        <FlagEmoji locale={locale} />
      </div>

      {/* Content */}
      <div className="nn-body">
        {/* Title */}
        <a
          href={url}
          target="_blank"
          rel="noopener nofollow"
          onClick={clickView}
          className="nn-title"
          aria-label={title}
        >
          {title}
        </a>

        {/* Meta */}
        <div className="nn-meta">
          <span className="nn-source">{source || 'Unknown Source'}</span>
          <span className="nn-dot">•</span>

          <time dateTime={publishedAt} title={publishedAt ? new Date(publishedAt).toLocaleString() : ''}>
            {publishedAt ? timeAgo(publishedAt) : '—'}
          </time>

          {locale ? (
            <>
              <span className="nn-dot">•</span>
              <span className="muted" style={{ fontSize: '0.85em', textTransform: 'uppercase', letterSpacing: '0.05em', fontWeight: 500 }}>
                {String(locale).toUpperCase()}
              </span>
            </>
          ) : null}
        </div>

        {/* Snippet */}
        {snippet ? (
          <p className="nn-snippet" style={{ margin: 0, lineHeight: 1.45 }}>
            {snippet}
          </p>
        ) : null}
      </div>
    </article>
  );
}
