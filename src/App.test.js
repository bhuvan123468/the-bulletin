import news from './services/newsService';

test('each category has four distinct stories', async () => {
  for (const category of ['technology', 'business', 'sports', 'health']) {
    const items = await news.getNewsByCategory(category);
    expect(new Set(items.map(item => item.url)).size).toBe(4);
    expect(items.every(item => item.category === category)).toBe(true);
  }
});

test('search ignores case and surrounding spaces', async () => {
  const hits = await news.getNewsByKeyword('  CAPTION  ');
  expect(hits.map(item => item.title)).toContain('Students build a caption tool that works offline');
  expect(await news.getNewsByKeyword('  ')).toEqual([]);
});
