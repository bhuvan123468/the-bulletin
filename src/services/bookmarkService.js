const key = ()=>'bulletin:saved:'+JSON.parse(localStorage.getItem('user')||'{}').email;
const read = ()=>JSON.parse(localStorage.getItem(key()) || '[]');
function write(items) {
  localStorage.setItem(key(),JSON.stringify(items));
  window.dispatchEvent(new Event('bookmarks-updated'));
}
const bookmarkService = {
  async getBookmarks(){return read();},
  async checkBookmarkStatus(url){return read().some(b=>b.article.url===url);},
  async addBookmark(article){
    write([{_id:article.url,article},...read().filter(b=>b.article.url!==article.url)]);
  },
  async removeBookmarkByUrl(url){write(read().filter(b=>b.article.url!==url));}
};
export default bookmarkService;
