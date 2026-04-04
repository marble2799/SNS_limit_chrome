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

  initStorage(date_string);

  // 曜日を取得
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const weekday = weekdays[now.getDay()];


  showTime(hours, minutes, seconds);
}

function showTime(hours: number, minutes: number, seconds: number): void {
  // 画面に表示
  const clockElement = document.getElementById('clock') as HTMLDivElement;
  clockElement.textContent = `${hours}:${minutes}:${seconds}`;
}

function initStorage(date_string: string): void {
  /**
   * 1日の最初の閲覧時にstorageにデータを入れる
   */
  const remain_time: object = chrome.storage.sync.get(date_string);
  console.log(remain_time)
}
