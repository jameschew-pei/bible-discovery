# 創世紀內容來源與人物選擇

## 聖經挑戰題庫（2026-12-16）

「帶走一句聖言」另有 20 句，資料在 `src/modules/genesis/data/challengeScriptures.ts`。逐句以已核對來源章的節文比對，所有文字均為對應節文的連續片段，未改寫或拼接；節錄依資料標記。範圍為創 1:31、2:18、9:13、12:2、15:1、15:5、16:13、18:14、21:6、21:17、21:19、26:22、26:24、28:15、31:3、33:12、35:3、39:21、48:15、50:20。每句附人物、故事情境及來源連結，涵蓋創造、陪伴、盟約、等待、被看顧與感恩。隨機抽取與分數無關，不把對聖祖的具體許諾改成對玩家得分的應許。

新增 `src/modules/genesis/data/challengeQuestions.ts`，共 120 題。每題的 `scripture` 保存來源章、節範圍、顯示章節和原文連結，`explanation` 為故事摘要，不當作逐字經文。四區各 30 題，範圍如下：

| 題目 ID | 故事區塊 | 章節範圍 |
| --- | --- | --- |
| origins-01–30 | 世界的起初 | 創 1–11 |
| abraham-01–30 | 亞巴郎、撒辣與盟約 | 創 12:1–25:18 |
| jacob-01–30 | 依撒格、黎貝加與雅各伯家族 | 創 25:19–36:43 |
| joseph-01–30 | 若瑟、兄弟與埃及歲月 | 創 37–50 |

核對方式：讀取思高本創世紀 1–50 章，逐題對照所引節文；120 個節範圍均存在。來源網址格式為 `https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_{章}_.html`，例如[創世紀 40 章](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_40_.html)、[48 章](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_48_.html)。採用勒烏本、西默盎、本雅明、厄弗辣因、默納協、司酒長、司廚長、割損、虹霓等思高用詞；第 32 章改名以色列依思高節號為 32:29。

題目以故事事實及敘事情境理解為主，不以主觀人物排名或未見於經文的推測作唯一正解。對洪水故事區分四十日降雨與洪水總日數；方舟牲畜數量題明示依第七章，區分潔淨與不潔淨牲畜。亞巴郎接待三人的題目只問經文中的人數，不藉此新增神學判斷。完整原文下載及逐題核對暫存檔不納入網站或 Git。

人物故事依據《創世紀》，用詞與聖言採天主教思高聖經。短句以容易理解、能陪伴生活為優先，可按主題選自其他書卷；背景會說明原來語境，不把其他書卷的話誤稱為人物說的話。

下列來源於 2026-12-15 對照方濟會思高讀經推廣中心核對，保留作維護紀錄，不在遊戲或結果卡顯示機構名稱。中文經文版權屬 Studium Biblicum O.F.M.；畫面與圖片保留章節、節錄狀態、思高譯本及版權資訊。

## 十三位配對人物

| 人物 | 故事依據 | 陪伴聖言 | 選取面向 |
| --- | --- | --- | --- |
| 亞巴郎 | 創 15:1–6、18 | [創 15:1](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_15_.html) | 未知中的信靠與勇氣 |
| 撒辣 | 創 21:1–7 | [創 21:6](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_21_.html) | 盼望與分享喜悅 |
| 依撒格 | 創 26:17–31 | [創 26:24](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_26_.html) | 衝突中的平靜與同在 |
| 黎貝加 | [創 24:15–27、57–61](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_24_.html) | [瑪 10:8](https://www.ccreadbible.org/chinesebible/sigao/Matthew_bible_Ch_10_.html) | 慷慨分享；聖言出自耶穌派遣門徒時的囑咐 |
| 雅各伯 | 創 28:10–22 | [創 28:15](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_28_.html) | 旅途中的陪伴與不被離棄 |
| 厄撒烏 | 創 33:1–15 | [創 33:12](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_33_.html) | 主動發出同行邀請 |
| 若瑟 | 創 50:15–21 | [創 50:20](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_50_.html) | 困難之後仍能尋找希望 |
| 諾厄 | [創 9:8–17](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_9_.html) | [詠 126:5](https://www.ccreadbible.org/chinesebible/sigao/Psalms_bible_Ch_126_.html) | 耕耘與盼望；不將聖詠當作個別計畫結果的保證 |
| 亞當 | [創 2:7–20](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_2_.html) | [創 1:31](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_1_.html) | 照顧受託的生命，珍惜受造世界 |
| 厄娃 | [創 2:18–24](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_2_.html)、[3:20](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_3_.html) | 創 2:18 | 相稱的陪伴與真誠連結 |
| 哈加爾 | [創 16:7–13](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_16_.html)、[21:14–19](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_21_.html) | 創 16:13 | 在困境中被看顧，願意尋找支持 |
| 肋阿 | [創 29:31–35](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_29_.html) | [詠 34:19](https://www.ccreadbible.org/chinesebible/sigao/Psalms_bible_Ch_34_.html) | 渴望被理解的心；聖言出自聖詠，不是肋阿的話 |
| 猶大 | [創 44:18–34](https://www.ccreadbible.org/chinesebible/sigao/Genesis_bible_Ch_44_.html) | [迦 6:2](https://www.ccreadbible.org/chinesebible/sigao/Galatians_bible_Ch_6_.html) | 承擔與互相分擔；聖言出自聖保祿對團體的勸勉 |

聖詠採思高本章節，因此引用為詠 34:19，不混用其他譯本的節號。所有片段均保持核對來源的字詞，節錄不另拼接句子。

## 為什麼加入亞當與厄娃

這款遊戲的目的是用故事邀請生活反省，不必收錄所有登場人物。亞當與厄娃在起初敘述中，補充了現有名單的兩個面向：照料受託的一切，以及在關係中相遇。兩人各自有具體經文片段與不同的情境選項，因此值得加入。

人物配對取自故事的一部分。亞當不被簡化成推卸責任，厄娃不被簡化成受誘惑；也不把照料、助手或陪伴綁定於使用者的性別或婚姻狀態。故事 2 章中的人與女人，以及 3:20 的厄娃名字，分別保留其文本脈絡。

哈加爾補充困境中的求助與被看顧；肋阿補充感受、比較與渴望被愛；猶大補充願意為承諾採取行動。這五位和原先八位合共十三位，維持 15 題的簡單流程。

## 配對與內容界線

每位人物有 4–5 次主要選項；主權重為 3，次權重為 1。按各人物於整份題庫可取得的最高權重校正分數，減少出場次數造成的偏差。每位人物均須有可達配對，並維持完整經文與匯出卡檢查。題庫與計分變更後內容版本遞增為 3。

故事為指定章節的摘要；特質、成長方向與生活反省是遊戲文案，不是逐字經文、完整人物心理分析或信德評估。不以生育、受苦、婚姻或是否原諒他人衡量使用者價值。網站不宣稱教會審批或背書。
