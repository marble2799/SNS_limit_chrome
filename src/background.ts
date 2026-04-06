export function updateTime(): void {
  /**
   * 表示する残り時間をupdateする関数
   */
  const now: Date = new Date();

  // 時、分、秒を取得（2桁表示に整形）
  const hours: number = now.getHours();
  const minutes: number = now.getMinutes();
  const seconds: number = now.getSeconds();

  // 年、月、日を取得
  const year = now.getFullYear();
  const month = now.getMonth() + 1; // 月は0から始まるので+1
  const day = now.getDate();
  const date_string: string = `${year}-${month}-${day}`;

  const remain_seconds = initStorage(date_string);

  // 曜日を取得
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const weekday = weekdays[now.getDay()];


  showTime(remain_seconds);
}

function showTime(remain_seconds: number): void {
  /**
   * 残り時間をmm:ss で表示
   */
  const show_minute: string = (remain_seconds / 60).toString().padStart(2, '0');
  const show_seconds: string = (remain_seconds % 60).toString().padStart(2, '0');
  // 画面に表示
  const clockElement = document.getElementById('clock') as HTMLDivElement;
  clockElement.textContent = `${show_minute}:${show_seconds}`;
}

function initStorage(date_string: string): number {
  /**
   * 1日の最初の閲覧時にstorageにデータを入れる
   */
  let remain_seconds: number = 3600; // とりあえず60分で設定
  chrome.storage.sync.get(date_string).then((result: Record<string, unknown>) => {
    console.log(result);
    if (Object.keys(result).length === 0) { // まだ今日のデータがない場合
      chrome.storage.sync.clear();
      chrome.storage.sync.set({ [date_string]: remain_seconds }).then(() => {
        console.log("Todays first watch");
      })
    } else {
      const keys: string[] = Object.keys(result);
      for (const key in keys) {
        if (key == date_string && (typeof result[key]) === "number") {
          remain_seconds = result[key];
        }
      }
    }
    console.log("remain_seconds" + remain_seconds);
  })

  return remain_seconds;
}
