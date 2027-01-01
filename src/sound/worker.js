// Chạy ở một luồng riêng: vẽ tiếng trong lúc trò chơi vẫn chạy đều. Nhận việc từ store.js.
import { draw } from './draw.js';

onmessage = ({ data: { id, what, args } }) => {
  const a = draw(what, args);
  postMessage({ id, a }, [a.buffer]);
};
