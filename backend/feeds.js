// Minimal, balanced English-first sources.
// Add more safely later; keep ~5–8 per category to avoid floods.
module.exports = {
  global: {
    world: [
      'https://www.reuters.com/world/rss',
      'https://feeds.bbci.co.uk/news/world/rss.xml',
      'https://www.aljazeera.com/xml/rss/all.xml',
      'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
      'https://feeds.npr.org/1004/rss.xml'
    ],
    business: [
      'https://www.reuters.com/markets/rss',
      'https://feeds.a.dj.com/rss/RSSMarketsMain.xml',
      'https://www.bloomberg.com/feeds/politics.rss'
    ],
    technology: [
      'https://www.theverge.com/rss/index.xml',
      'https://www.engadget.com/rss.xml',
      'https://www.wired.com/feed/rss'
    ],
    sports: [
      'https://www.espn.com/espn/rss/news',
      'https://www.skysports.com/rss/12040',
    ],
    entertainment: [
      'https://variety.com/feed/',
      'https://www.hollywoodreporter.com/feed/'
    ],
    science: [
      'https://www.science.org/rss/news_current.xml',
      'https://www.nature.com/subjects/science.rss'
    ],
    transfers: [
      'https://www.skysports.com/rss/12040', // football general – adjust later
    ]
  },
  us: {
    world: [
      'https://rss.nytimes.com/services/xml/rss/nyt/World.xml',
      'https://feeds.npr.org/1004/rss.xml',
      'https://www.reuters.com/world/us/rss'
    ],
    business: [
      'https://apnews.com/hub/ap-top-news?utm_source=rss',
      'https://rss.nytimes.com/services/xml/rss/nyt/Business.xml',
      'https://www.reuters.com/markets/us/rss'
    ],
    technology: [
      'https://www.theverge.com/rss/index.xml',
      'https://www.engadget.com/rss.xml',
    ],
    sports: [
      'https://www.espn.com/espn/rss/news'
    ],
    entertainment: [
      'https://variety.com/feed/'
    ],
    science: [
      'https://www.science.org/rss/news_current.xml'
    ],
    transfers: []
  }
};
