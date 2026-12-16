import { genesisBook } from './books';

export const games = [
  { id: 'genesis', title: genesisBook.gameTitle, category: '人物趣味配對', description: '走進故事，發現與你相似的聖經人物。', icon: 'compass', available: true },
  { id: 'genesis-challenge', title: '創世紀・聖經挑戰', category: '聖經知識選擇題', description: '隨機 20 題，回顧故事、人物與重要事件。', icon: 'lightbulb', available: true },
  { id: 'detective', title: '聖經偵探', category: '線索推理探索', description: '從故事的細節中，找出藏在其中的線索。', icon: 'search', available: false },
  { id: 'trivia', title: '原來如此', category: '聖經冷知識', description: '換一個角度，發現熟悉故事裡的小驚喜。', icon: 'lightbulb', available: false },
  { id: 'family', title: '家族大挑戰', category: '人物家譜探索', description: '串起名字與世代，認識故事中的相遇。', icon: 'network', available: false },
  { id: 'timeline', title: '走過救恩史', category: '互動時間線', description: '沿著時間的足跡，探索更大的故事。', icon: 'route', available: false },
  { id: 'choices', title: '如果我是他', category: '人生情境選擇', description: '當故事走到轉折，你會作出什麼選擇？', icon: 'signpost', available: false },
  { id: 'together', title: '一起探索', category: '多人互動遊戲', description: '和朋友一起，開啟共同的探索旅程。', icon: 'users', available: false },
] as const;
