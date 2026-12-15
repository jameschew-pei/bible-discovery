import { ArrowLeft, ArrowRight, BookOpen, Compass } from 'lucide-react';
import { AppLink } from '../../../components/AppLink';
import { CHARACTERS_ROUTE, GENESIS_HOME, characterRoute } from '../../../lib/navigation';
import { genesisBook } from '../../books';
import { characterSeries } from '../../series';
import { characterReadings } from '../data/readingOrder';
import { CharacterScripture, CharacterStory } from '../components/CharacterContent';
import type { Character } from '../types';

interface Props { returnRoute: string; returnLabel: string }

export function CharactersPage({ returnRoute, returnLabel }: Props) {
  return <div className="characters-page page-enter">
    <div className="reading-topline"><AppLink to={GENESIS_HOME} className="text-button"><ArrowLeft size={16} />返回創世紀</AppLink><AppLink to={returnRoute} className="text-button"><Compass size={16} />{returnLabel}</AppLink></div>
    <section className="reading-intro"><span className="eyebrow">{characterSeries.name} / {genesisBook.englishName}</span><h1 id="page-title" tabIndex={-1}>本次測驗的人物</h1><p>這次測驗選入了 {characterReadings.length} 位{genesisBook.name}人物。從亞當、厄娃開始，讀一段故事，認識一個生命的片段。<br />可以先讀再測，也可以帶著你的結果，回來慢慢認識每一位。</p><span className="reading-count"><BookOpen size={15} />本次測驗・{characterReadings.length} 位人物・故事與生活反省</span></section>
    <div className="people-grid">{characterReadings.map((character, index) => <AppLink to={characterRoute(character.id)} key={character.id} className="person-card" aria-label={`認識${character.name}`}><div className="person-card-top"><span className="person-symbol" aria-hidden="true">{character.symbol}</span><span className="person-number">{String(index + 1).padStart(2, '0')}</span></div><h2>{character.name}</h2><span className="person-keywords">{character.keywords.join('・')}</span><p>{character.story}</p><span className="person-read-link">閱讀人物故事<ArrowRight size={15} /></span></AppLink>)}</div>
    <div className="reading-bottom"><p>{characterSeries.tagline}</p><AppLink to={returnRoute} className="button button-olive">{returnLabel}<ArrowRight size={17} /></AppLink></div>
  </div>;
}

export function CharacterPage({ character, returnRoute, returnLabel }: Props & { character: Character }) {
  const index = characterReadings.findIndex(item => item.id === character.id);
  const previous = characterReadings[index - 1];
  const next = characterReadings[index + 1];
  return <div className="character-page page-enter">
    <div className="reading-topline"><AppLink to={CHARACTERS_ROUTE} className="text-button"><ArrowLeft size={16} />本次測驗人物</AppLink><AppLink to={returnRoute} className="text-button"><Compass size={16} />{returnLabel}</AppLink></div>
    <div className="character-reading-layout"><aside className="reading-person"><span className="eyebrow">{genesisBook.name} / 人物故事</span><span className="reading-person-symbol" aria-hidden="true">{character.symbol}</span><h1 id="page-title" tabIndex={-1}>{character.name}</h1><p>{character.keywords.join('・')}</p><div className="reading-person-divider" /><span>讀一段故事，<br />帶一個問題回到生活。</span></aside><div className="result-details reading-details"><CharacterStory character={character} /><CharacterScripture character={character} /></div></div>
    <nav className="person-pagination" aria-label="人物故事導覽"><div>{previous && <AppLink to={characterRoute(previous.id)}><ArrowLeft size={16} /><span><small>上一篇</small>{previous.name}</span></AppLink>}</div><AppLink to={CHARACTERS_ROUTE} className="all-people-link"><BookOpen size={17} />測驗人物</AppLink><div>{next && <AppLink to={characterRoute(next.id)}><span><small>下一篇</small>{next.name}</span><ArrowRight size={16} /></AppLink>}</div></nav>
    <div className="reading-bottom"><p>每一次相遇，都可以帶來新的發現。</p><AppLink to={returnRoute} className="button button-olive">{returnLabel}<ArrowRight size={17} /></AppLink></div>
  </div>;
}
