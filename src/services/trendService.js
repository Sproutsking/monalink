// services/trendService.js
const axios = require('axios');
const cheerio = require('cheerio');

const formatCount = (num) => {
  if (!num || num === '—' || num === 'N/A') return '—';
  const n = parseFloat(num.toString().replace(/[^\d.]/g, ''));
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return n.toString();
};

export const getXTrends = async (limit = 20) => {
  try {
    // Fetch real LIVE trends from trends24
    const { data: html } = await axios.get('https://trends24.in/', {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
      },
    });

    const $ = cheerio.load(html);

    const trends = [];
    let rank = 1;

    // Select the FIRST trend region (Worldwide)
    const list = $('.trend-card').first().find('.trend-card__list > li');

    list.each((i, el) => {
      if (rank > limit) return false;

      const topic = $(el).find('.t-title a').text().trim();
      const postsRaw = $(el).find('.t-meta').text().trim(); // may be empty

      if (!topic || topic.includes('Promoted')) return;

      trends.push({
        rank,
        topic: topic.startsWith('#') ? topic : `#${topic}`,
        posts: postsRaw ? formatCount(postsRaw) : '—',
        change: '+—%', // trends24 no longer provides change values
      });

      rank++;
    });

    if (trends.length === 0) {
      throw new Error(
        'No trends scraped — HTML structure changed or blocked request'
      );
    }

    return { success: true, trends };
  } catch (err) {
    console.error('Live X Trends fetch error:', err.message);
    return { success: false, trends: [] };
  }
};
