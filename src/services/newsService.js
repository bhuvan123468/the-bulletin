import samples from './stories.json';
const stories = samples.map(item=>({...item,url:new URL(item.url,window.location.origin).href}));
const newsService = {
  async getNewsByCategory(category) {
    return stories.filter(a=>category==='all'||a.category===category);
  },
  async getNewsByKeyword(keyword) {
    const query = keyword.trim().toLowerCase();
    return query ? stories.filter(a=>[a.title,a.fullContent,a.category].join(' ').toLowerCase().includes(query)) : [];
  }
};
export default newsService;
