// frontend/components/ArticleCard.js
import React from 'react';

const isObjectId = (s) => typeof s === 'string' && /^[0-9a-fA-F]{24}$/.test(s);

export default function ArticleCard({ article, onView }) {
  const { title, snippet, thumbnail, url, _id } = article || {};

  const handleClick = () => {
    if (isObjectId(_id)) onView?.(_id);
  };

  return (
    <article style={cardStyle}>
      {thumbnail ? (
        <a href={url} target="_blank" rel="noopener nofollow" onClick={handleClick} style={thumbWrap}>
          <img
            src={thumbnail}
            alt={title || 'thumbnail'}
            loading="lazy"
            decoding="async"
            style={thumbStyle}
          />
        </a>
      ) : null}

      <div style={contentStyle}>
        <h3 style={titleStyle}>
          <a href={url} target="_blank" rel="noopener nofollow" onClick={handleClick} style={titleLink}>
            {title}
          </a>
        </h3>
        {snippet ? <p style={snippetStyle}>{snippet}</p> : null}
      </div>
    </article>
  );
}

const cardStyle = {
  display: 'flex',
  gap: '12px',
  cursor: 'pointer',
  margin: '12px 0',
  border: '1px solid #e7e7e7',
  borderRadius: '10px',
  overflow: 'hidden',
  background: '#fff'
};
const thumbWrap = { display: 'block', flexShrink: 0 };
const thumbStyle = { width: '160px', height: '110px', objectFit: 'cover', display: 'block' };
const contentStyle = { padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '6px' };
const titleStyle = { margin: 0, fontSize: '1rem', lineHeight: 1.25 };
const titleLink = { color: '#0a2540', textDecoration: 'none', fontWeight: 700 };
const snippetStyle = { margin: 0, color: '#444', lineHeight: 1.45 };
