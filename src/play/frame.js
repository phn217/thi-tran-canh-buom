// Đưa máy quay tới một chỗ cần xem trong lúc một tờ giấy đang mở, chừa phần màn hình bị giấy che, rồi trả máy quay về chỗ cũ.
// Dùng cho lúc chọn xây gì, thay đồ, coi nhà.
export function createFrame(app) {
  const F = { on: false };
  let back = null, // đang nhìn từ trên thì nhớ chỗ cũ để bay về
    cover = 0;
  /* Tờ giấy che bên phải trên máy tính, che bên dưới trên điện thoại. part: giấy che bao nhiêu phần chiều cao */
  F.size = () => {
    if (!F.on) return;
    const small = innerWidth <= 760,
      paper = Math.min(440, innerWidth - 20) + 24;
    app.cam.room = small ? { x: 0, y: cover / 2 } : { x: Math.min(0.3, paper / 2 / innerWidth), y: 0 };
  };
  /* shot.at(to): đặt máy ở to.p, nhìn vào to.t, góc mở to.f. shot.centre: chỗ đang xem, nếu ở xa chỗ bạn đứng */
  F.show = (shot, { sec = 1.1, part = 0.6 } = {}) => {
    const { cam, view } = app;
    if (!F.on && view.high) back = { p: cam.cam.position.clone(), t: cam.orbit.target.clone() };
    F.on = true;
    app.posing = true;
    cover = part;
    F.size();
    cam.go('canh', sec, shot);
  };
  F.back = (sec = 0.9) => {
    if (!F.on) return;
    F.on = app.posing = false;
    app.cam.room = { x: 0, y: 0 };
    if (back && app.view.high) app.cam.go('tren', sec, back);
    else app.cam.go('pho', sec);
    back = null;
  };
  return F;
}
