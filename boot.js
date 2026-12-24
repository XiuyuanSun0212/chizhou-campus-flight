(() => {
  const touch = matchMedia('(any-pointer: coarse)').matches || (navigator.maxTouchPoints > 0 && innerWidth <= 950);
  const choice = new URLSearchParams(location.search).get('quality');
  const quality = choice === 'full' || choice === 'lite' ? choice : touch ? 'lite' : 'full';
  document.documentElement.dataset.touch = String(touch);
  document.documentElement.dataset.quality = quality;
  const progress = document.getElementById('progress');
  const go = document.getElementById('start');
  const retry = document.getElementById('retry');
  const qualityHint = document.getElementById('quality-hint');
  qualityHint.textContent = quality === 'lite' ? '轻量画质 · 触屏适配' : '标准画质 · 支持键鼠与触屏';
  retry.onclick = () => location.reload();

  async function text(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`无法载入 ${path}（${response.status}）`);
    return response.text();
  }

  async function readBase64(path) {
    const response = await fetch(path);
    if (!response.ok) throw new Error(`无法载入 ${path}（${response.status}）`);
    const buf = new Uint8Array(await response.arrayBuffer());
    if (typeof buf.toBase64 === 'function') return buf.toBase64();
    let ascii = '';
    for (let i=0;i<buf.length;i+=8192) ascii += String.fromCharCode(...buf.subarray(i,i+8192));
    return btoa(ascii);
  }

  async function main() {
    if (location.protocol === 'file:') throw new Error('此发布包需要网页服务器。离线请使用单文件版。');
    progress.textContent = quality === 'lite' ? '正在下载轻量场景…' : '正在下载校园场景…';
    const assets = {
      'tex-data': text(`assets/textures-${quality}.json`),
      'layout-data': text('assets/layout.json'),
      'glb-data': readBase64('assets/campus.pack'),
      'avatar-data': readBase64('assets/avatar.pack'),
    };
    await Promise.all(Object.entries(assets).map(async ([id, data]) => {
      document.getElementById(id).textContent = await data;
    }));
    progress.textContent = '正在构建 3D 场景…';
    await import('./flight.js');
  }

  main().catch(error => {
    progress.textContent = error.message || '校园资源未能加载。';
    progress.classList.add('site-load-error');
    retry.hidden = false;
    go.disabled = true;
  });
})();
