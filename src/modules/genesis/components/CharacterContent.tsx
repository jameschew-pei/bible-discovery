import { BookOpen, Feather, Leaf, Sparkles } from 'lucide-react';
import type { Character } from '../types';

export function CharacterScripture({ character }: { character: Character }) {
  return <section className="scripture-box scripture-feature" aria-label="聖言同行">
    <span className="detail-label"><BookOpen size={17} />給你的一句聖言</span>
    <blockquote><p>「{character.scripture.text}」</p><cite><a href={character.scripture.sourceUrl} target="_blank" rel="noopener noreferrer">{character.scripture.reference}{character.scripture.excerpt ? '（節錄）' : ''}・思高譯本 ↗</a></cite></blockquote>
    <details className="scripture-background" open><summary>這句聖言的背景</summary><p className="scripture-context">{character.scripture.context}</p></details>
  </section>;
}

export function CharacterStory({ character, showMatchDetails = false }: { character: Character; showMatchDetails?: boolean }) {
  return <>
    <section><span className="detail-label"><BookOpen size={18} />故事的起點</span><h2>走近{character.name}的故事</h2><p>{character.story}</p><a className="story-reference" href={character.storySource} target="_blank" rel="noopener noreferrer">參閱{character.storyReference} ↗</a></section>
    {showMatchDetails && <div className="traits-grid"><section><span className="detail-label"><Sparkles size={17} />處事特質</span><h3>你帶來的光</h3><p>{character.strength}</p></section><section><span className="detail-label"><Leaf size={17} />成長方向</span><h3>為自己留一點空間</h3><p>{character.growth}</p></section></div>}
    <section className={`reflection-box ${showMatchDetails ? '' : 'reading-reflection'}`}><span className="detail-label"><Feather size={18} />帶回生活的小反省</span><p>{character.reflection}</p><small>不用急著回答，讓它陪你走一小段路。</small></section>
  </>;
}
