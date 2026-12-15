import { ArrowUpRight, BookOpen, Instagram } from 'lucide-react';
import { projectIdentity } from '../modules/project';

export function SiteFooter({ onPrivacy }: { onPrivacy: () => void }) {
  return <footer className="site-footer simple-footer">
    <div className="footer-top"><span className="footer-brand"><BookOpen size={18} strokeWidth={1.4} />在故事中相遇，在生活中前行。</span><button onClick={onPrivacy}>隱私與儲存</button></div>
    <section className="creator-credit" aria-label="製作者與作品說明"><p>{projectIdentity.personalNotice}</p><p>{projectIdentity.referenceNotice}</p></section>
    <div className="footer-bottom"><div className="creator-signature"><span>© {new Date().getFullYear()} {projectIdentity.author}</span><a className="instagram-link" href={projectIdentity.instagram} target="_blank" rel="noopener noreferrer" title={`Instagram @${projectIdentity.author}`} aria-label={`前往 Instagram：@${projectIdentity.author}（另開視窗）`}><Instagram size={15} strokeWidth={1.6} aria-hidden="true" /><span>Instagram</span><ArrowUpRight size={12} aria-hidden="true" /></a></div><span>經文採用思高聖經譯本・© Studium Biblicum O.F.M.</span></div>
  </footer>;
}
