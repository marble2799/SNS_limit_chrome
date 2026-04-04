import { updateTime } from "./background";

// 初回実行
updateTime();

// 1秒ごとに時刻を更新
setInterval(updateTime, 1000);
