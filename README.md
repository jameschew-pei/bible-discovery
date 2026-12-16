# 聖言探索之旅 Bible Discovery

以故事、選擇與反省，走進天主教聖經的互動遊戲。「聖經人物相遇」系列的首卷「創世紀・人物相遇」提供 15 道情境題、十三位人物配對，以及每位人物的一句思高聖經聖言。

公開入口：[創世紀・人物相遇](https://jameschew-pei.github.io/bible-discovery/genesis/) · [創世紀・聖經挑戰](https://jameschew-pei.github.io/bible-discovery/genesis/challenge/) · [書卷選擇](https://jameschew-pei.github.io/bible-discovery/)。

網站由 jameschew.pei 個人製作。頁尾、分享文字、結果卡統一使用「個人製作，供聖經探索、讀經交流與生活反省之用。」及「非教會官方平台，內容僅供參考與交流。」，共用 project.ts 的 personalNotice 與 referenceNotice。Instagram 放在說明下方；頁尾版權署名旁保留小型 Instagram 連結。人物介紹僅涵蓋本次測驗選入的人物。

小組分享方式與可自行貼上的介紹文字見 [SHARING.md](SHARING.md)，本次檢查紀錄見 [REVIEW.md](REVIEW.md)。

## 創世紀・聖經挑戰

創世紀首頁另提供知識測驗入口。本機網址：<http://127.0.0.1:5174/bible-discovery/genesis/challenge>。

- 題庫 120 題，分為世界的起初、亞巴郎與盟約、依撒格及雅各伯家族、若瑟與兄弟四區，各 30 題。
- 每輪各區抽 5 題，共 20 題；固定 12 題基礎、6 題理解、2 題進階。每個事件最多 2 題，題目和選項都會洗牌，同事件題目不相鄰。
- 每題 5 分，滿分 100 分，不倒扣。交卷前可返回改答；交卷後顯示總分、各區答對數、全部解析及錯題篩選。
- 成績頁的「帶走一句聖言」從 20 句創世紀思高聖言隨機抽選，與分數無關；同一輪保留原句，下一輪避開前一句。每句附章節及預設展開的背景，資料集中於 `data/challengeScriptures.ts`。
- 可不限次重測；在區塊與難度配額內，優先抽未遇過或較久以前遇過的題目。
- 題目、選項順序、答案、頁碼與抽題紀錄各自保存在 `bible-discovery:genesis:challenge`，與人物相遇的儲存互不影響。頁尾可單獨清除目前遊戲的紀錄。
- `src/modules/genesis/data/challengeQuestions.ts` 管理題目、答案、故事事件及經文依據；`challenge/engine.ts` 管理抽題與計分；`challenge/storage.ts` 提供可替換的 repository。
- 每區資料依序為 18 題基礎、9 題理解、3 題進階。修改題庫時須維持配額與事件分散，並遞增 `CHALLENGE_VERSION`，避免舊進度對上新答案。

新增路徑為 `/genesis/challenge`、`/genesis/challenge/play`、`/genesis/challenge/result`、`/genesis/challenge/review`；均產生 GitHub Pages 靜態入口。內容核對紀錄見 [CONTENT.md](CONTENT.md)。

## 本機使用

需要 Node.js 24 與 npm。

```sh
npm ci
npm run dev
```

- 創世紀遊戲首頁：<http://127.0.0.1:5174/bible-discovery/genesis>
- 書卷選擇：<http://127.0.0.1:5174/bible-discovery/>
- 直接作答：<http://127.0.0.1:5174/bible-discovery/genesis/quiz>

開發伺服器固定使用 5174；若已被使用會回報錯誤，不會默默換埠。

## 使用流程

從創世紀首頁開始，選擇最貼近當下想法的答案。可返回改答、暫停後續答；結果包含人物故事、特質、成長方向、聖言與生活反省。可下載 1080 × 1440 PNG 結果卡，或透過系統分享／複製連結分享人物卡。

首頁提供開始／續答；完成後主按鈕為「重新測驗」，旁邊保留「查看上次結果」。完成後可直接開始新一輪，次數不限；有尚未完成的答案時才詢問是否清除。新一輪會取代目前答案與結果，需要保留的結果可先下載。

首頁、作答頁及結果頁均有「人物介紹」入口。人物列表從亞當與厄娃開始，每人有獨立故事頁、經文章節、聖言及生活反省；閱讀後可直接續答，不修改測驗進度。上方「書卷選擇」回到書卷列表。

系列命名集中於 `src/modules/series.ts`，書卷資料集中於 `books.ts`。平台名稱是「聖言探索之旅」，人物配對系列是「聖經人物相遇」，單卷採「書卷名稱・人物相遇」，共同標語為「在故事中，遇見自己。」。未來書卷可沿用相同規則。

本遊戲供趣味探索與生活反省，不是心理診斷、信德評估或人格鑑定。人物描述取自故事的一部分，不代表對整個人物或使用者作出定論。

聖言背景預設展開。全站主要中文內容約 18px 起、輔助資訊至少 16px，採 rem 支援瀏覽器大字設定；窄螢幕及兩倍文字可正常重排，人物列表摘要完整顯示。

## 內容與聖言

所有人物名稱與經文採用天主教思高聖經用詞。十三位人物均有經文短句、章節、原來語境、來源連結，以及人物故事的參閱章節。人物故事取自創世紀；陪伴的聖言可按主題選自思高聖經其他書卷，以簡短、易理解為優先。節錄會標示「節錄」，不把其他書卷的話誤稱為人物說的話。生活反省與聖經原文分開呈現。

來源紀錄保留於 [CONTENT.md](CONTENT.md)，不在遊戲或結果卡顯示機構來源文字；畫面保留章節與思高譯本，經文背景預設展開，進入頁面即可閱讀。中文經文版權屬 Studium Biblicum O.F.M.，引用經文不代表已取得對整個遊戲的教會審批或背書。

## 目錄與維護

```text
src/
  app/                 # 流程、書卷選擇頁
  components/          # 對話框與站內連結
  lib/                 # 路由、儲存 adapter、資源路徑、圖片匯出
  modules/
    books.ts           # 書卷目錄
    series.ts          # 共用系列名稱與標語
    project.ts         # 製作者、Instagram 與個人作品說明
    catalog.ts         # 未來遊戲模組目錄
    genesis/
      data/            # 題目、權重、人物與經文
      components/      # 結果與介紹頁共用故事、聖言內容
      engine/          # 純函式計分及單元測試
      pages/           # 創世紀首頁、作答、結果
      types.ts
build/                 # GitHub Pages 實體路由入口產生器
public/                # 本機圖片、favicon
e2e/                   # 桌面、手機、無障礙、路由與匯出測試
```

- 修改題目與配對權重：`src/modules/genesis/data/questions.ts`。
- 修改人物故事與聖言：`characters.ts`；每筆經文保留來源與語境。
- 修改題目、權重或配對設定時，遞增 `CONTENT_VERSION`，避免還原不相容進度。目前版本為 3。
- 新增書卷：更新 `books.ts`，並在獨立遊戲模組中實作資料與頁面。
- 新增人物：同步更新人物 id、題庫權重與實體入口；確認人物有可達結果，再進行內容核對。

每位人物有 4–5 次主要選項。計分先累加各選項的多人物權重，再除以該人物於完整題庫可取得的最高權重，按校正後分數配對，避免因出場次數不同而占優；同分依 `characterIds` 明確順序處理。不顯示心理測量或信德百分比。

## 檢查

```sh
npm run check
npx playwright install chromium  # 首次執行瀏覽器測試前
npm run test:e2e
npm run preview                  # http://127.0.0.1:4173/bible-discovery/genesis
```

測試包含型別檢查、計分與儲存單元測試、桌面及手機的完整作答、乾淨路由、續答、十三位人物聖言、PNG 匯出、鍵盤操作與 axe WCAG A/AA 自動檢查。自動檢查不能取代真機與讀屏驗證。截圖和下載圖片存於 `test-results/`，不納入 Git。

## 路由與 GitHub Pages

Vite base 為 `/bible-discovery/`。使用乾淨路徑：

- `/bible-discovery/`：書卷選擇。
- `/bible-discovery/genesis`：創世紀首頁。
- `/bible-discovery/genesis/quiz`：作答。
- `/bible-discovery/genesis/result`：本機結果。
- `/bible-discovery/genesis/result/:characterId`：可分享的人物卡。
- `/bible-discovery/genesis/characters`：本次測驗人物列表。
- `/bible-discovery/genesis/characters/:characterId`：單一人物介紹。

建置會為所有已開放路徑產生實體 `index.html`；因此 Pages 不需伺服器 rewrite，也可直接開啟或重新整理。Pages 可能將資料夾入口補上結尾斜線。舊 hash 分享連結會轉至相應的新路徑。

部署流程依 [Vite 官方 Pages 指南](https://vite.dev/guide/static-deploy#github-pages) 設定。PR 只檢查，main push 或手動 workflow 在檢查通過後部署。GitHub Settings → Pages 使用 GitHub Actions。使用者已於 2026-12-15 授權此次推送與公開發布；後續推送與發布仍須依當次授權辦理。

## 資料與隱私

不需登入，不使用 Firebase、後端、執行時 API、廣告或外部追蹤。localStorage 僅保存此裝置上的進度，key 為 `bible-discovery:genesis:progress`。儲存受限時仍可完成當次作答，但重新整理可能失去答案。分享文字包含人物、Instagram 與簡短個人說明，連結只含人物代號，不包含作答紀錄。圖片由本機 Canvas 製作。Instagram 只是一個主動點擊才開啟的外部連結，沒有嵌入元件。

`ProgressRepository` 可於日後替換為 Firebase adapter，不需讓 UI 或計分引擎依賴雲端 SDK。插畫隨專案提供，系統字型不需外部服務。素材紀錄見 [ASSETS.md](ASSETS.md)，規格見 [SPEC.md](SPEC.md)。
