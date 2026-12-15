import { ArrowUpRight, BookOpen, Compass } from 'lucide-react';
import { AppLink } from '../components/AppLink';
import { journeyArt } from '../lib/assets';
import { books } from '../modules/books';

export function BooksPage() {
  return <div className="books-page page-enter">
    <section className="books-intro"><span className="eyebrow">THE BIBLE, ONE JOURNEY AT A TIME</span><h1 id="page-title" tabIndex={-1}>從一本書，開始探索。</h1><p>選一本書，走進故事，帶回一點生活的啟發。</p></section>
    <div className="book-grid">{books.map((book, index) => <AppLink key={book.id} to={book.route} className="book-card"><div className="book-art"><img src={journeyArt} alt="橄欖樹下的旅人眺望星空與曠野" /><span className="book-number">{String(index + 1).padStart(2, '0')} / OLD TESTAMENT</span></div><div className="book-copy"><span className="eyebrow">{book.englishName}</span><h2>{book.name}</h2><p>{book.description}</p><div className="book-entry"><span><Compass size={17} />{book.game}</span><span>進入探索<ArrowUpRight size={18} /></span></div></div></AppLink>)}</div>
    <p className="books-coming"><BookOpen size={16} />更多書卷的旅程，將在這裡陸續展開。</p>
  </div>;
}
