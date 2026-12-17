const { ads, sectors, formats, sections, source, meta } = library
const $ = selector => document.querySelector(selector)
const dialog = $('dialog')
const query = $('#query')
const format = $('#format')
const paths = {
  all: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  pets: 'M8 13q4-6 8 0l3 4q2 6-7 3-9 3-7-3z M4 7a1.6 2.4 0 1 0 .01 4.8A1.6 2.4 0 1 0 4 7 M9 3a1.6 2.4 0 1 0 .01 4.8A1.6 2.4 0 1 0 9 3 M15 3a1.6 2.4 0 1 0 .01 4.8A1.6 2.4 0 1 0 15 3 M20 7a1.6 2.4 0 1 0 .01 4.8A1.6 2.4 0 1 0 20 7',
  beauty: 'M10 3Q11 12 19 13Q11 14 10 22Q9 14 2 13Q9 12 10 3Z M19 2v6M16 5h6',
  fitness: 'M8 16l8-8 M2 14l8 8 M4 10l10 10 M10 4l10 10 M14 2l8 8 M5 17l-2 2 M17 5l2-2',
  bookmark: 'M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5z',
  search: 'M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6',
  arrow: 'M5 12h14m-6-6 6 6-6 6',
  close: 'M5 5l14 14M19 5L5 19',
  image: 'M3 4h18v16H3z M3 17l5-6 4 4 3-3 6 6 M15 8h1',
  video: 'M4 4h16v16H4z M10 9l5 3-5 3z',
  carousel: 'M7 3h14v14H7z M3 7v14h14'
}
const icon = key => `<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="${paths[key]}"/></svg>`
let mode = 'both'
let sector = 'all'
let savedOnly = false
let shown = ads
let saved = new Set()
let persistent = true
try { saved = new Set(JSON.parse(localStorage.getItem('adfolio-stars') || '[]')) }
catch { persistent = false }

const label = (zh, en) => mode === 'en' ? en : zh
const dual = (zh, en) => mode === 'both' ? zh + ' · ' + en : label(zh, en)
const pair = ([zh, en]) => (mode !== 'en' ? '<span lang="zh-CN">' + zh + '</span>' : '') +
  (mode !== 'zh' ? '<span lang="en">' + en + '</span>' : '')

function preview(ad) {
  return `<div class="photo" style="--photo:url('${ad.photo}')">
    <span lang="en">${ad.quote}</span>
    <img src="${ad.photo}" alt="${ad.brand} · ${dual(...formats[ad.format])}" referrerpolicy="no-referrer">
  </div>`
}
document.addEventListener('error', e => {
  if (e.target.matches?.('.photo img')) e.target.parentElement.classList.add('missing')
}, true)

function star(ad) {
  const on = saved.has(ad.slug)
  const title = (on ? label('取消收藏', 'Unsave') : label('收藏', 'Save')) + ' ' + ad.brand
  return `<button class="star" data-star="${ad.slug}" title="${title}" aria-label="${title}" aria-pressed="${on}">${icon('bookmark')}</button>`
}

function render() {
  const term = query.value.trim().toLowerCase()
  shown = ads.filter(ad => (!savedOnly || saved.has(ad.slug)) &&
    (sector === 'all' || ad.sector === sector) && (!format.value || ad.format === format.value) &&
    [ad.brand, ad.quote, ad.cta, ...ad.title, ...ad.scene, ...ad.reading, ...sectors[ad.sector], ad.id]
      .some(t => t.toLowerCase().includes(term)))
  $('#saved').innerHTML = icon('bookmark') + label('收藏', 'Saved') + ' ' + saved.size
  $('#saved').setAttribute('aria-pressed', savedOnly)
  $('#sectors').innerHTML = Object.entries({ all: ['全部','All'], ...sectors }).map(([key, text]) =>
    `<button data-key="${key}" aria-pressed="${sector === key}">${icon(key)}${label(...text)}</button>`).join('')
  $('#grid').innerHTML = shown.map(ad => `<article>
    <a href="#${ad.slug}">${preview(ad)}
      <div class="body">
        <div class="meta">${label(...sectors[ad.sector])}<i></i>${icon(ad.format)}${label(...formats[ad.format])}</div>
        <h2>${ad.brand}</h2><p>${pair(ad.title)}</p>
      </div>
    </a>${star(ad)}
  </article>`).join('')
  $('#empty').hidden = shown.length > 0
  $('#empty').innerHTML = (savedOnly && !saved.size ? label('点击卡片的书签即可收藏案例。','Use the bookmark on a card to save it.') :
    label('没有匹配的案例。','No matching ads.')) + '<button id="reset">' + label('查看全部','Show all') + '</button>'
  $('#count').textContent = label('显示 ' + shown.length + ' 条案例', shown.length + ' cases shown') +
    (persistent ? '' : label(' · 收藏仅在本次浏览时有效',' · Saves last until you reload'))
}

function localize() {
  document.documentElement.lang = label('zh-CN','en')
  $('h1').innerHTML = label('Meta 广告创意库', 'Meta Ad Creatives') + '<em>.</em>'
  $('#intro').textContent = dual('精选英文广告，拆解画面、文案与转化思路', 'English ads with creative analysis and A/B test ideas')
  query.placeholder = label('搜索品牌、文案…', 'Search brand or copy…')
  query.setAttribute('aria-label', query.placeholder)
  const selected = format.value
  format.setAttribute('aria-label',label('广告形式','Format'))
  format.innerHTML = Object.entries({'':['全部形式','All formats'], ...formats})
    .map(([key,text])=>`<option value="${key}">${label(...text)}</option>`).join('')
  format.value = selected
  $('#note').innerHTML = pair(['预览与英文摘录来自 Sprites 广告档案，素材权利归原权利人。视频和轮播仅评析所示画面与文案。测试建议未经投放验证。收藏保存在当前浏览器。', 'Previews and excerpts via Sprites. Rights belong to their owners. Video and carousel notes cover the visible frame and copy. Tests are proposals. Saves stay in this browser.'])
  for (const [key, zh, en] of [['prev','上一条','Previous'],['next','下一条','Next'],['close','关闭','Close']]) {
    const button = $('#' + key)
    button.innerHTML = icon(key === 'close' ? key : 'arrow')
    button.setAttribute('aria-label', label(zh,en))
  }
  render()
}

function openCase() {
  const ad = ads.find(a => '#' + a.slug === location.hash)
  if (!ad) return dialog.close()
  const list = shown.includes(ad) ? shown : ads
  const index = list.indexOf(ad)
  $('#brand').textContent = ad.brand
  $('#position').textContent = (index + 1) + ' / ' + list.length
  for (const [id, step] of [['prev',-1],['next',1]]) {
    $('#' + id).disabled = list.length === 1
    $('#' + id).onclick = () => {
      history.replaceState(history.state, '', '#' + list[(index + step + list.length) % list.length].slug)
      openCase()
    }
  }
  $('#detail').innerHTML = `<aside>
    ${preview(ad)}
    <div class="meta">${dual(...formats[ad.format])} · ${label('档案首展日期','First shown')} ${ad.date}</div>
    <div class="links"><a href="${source(ad)}" target="_blank" rel="noopener">Sprites ↗</a>
    <a href="${meta(ad)}" target="_blank" rel="noopener">Meta Ad Library ↗</a></div>
    <small>Library ID · ${ad.id}</small>
    </aside><section><h2>${pair(ad.title)}</h2>
    <blockquote lang="en">“${ad.quote}”<small>CTA / ${ad.cta}</small></blockquote>
    ${Object.entries(sections).map(([key, title]) =>
      `<h3>${dual(...title)}</h3><p>${pair(ad[key])}</p>`).join('')}
    <small>${dual('以上为创意解读和测试建议，暂无投放结果。','Creative commentary and proposed tests. No performance data.')}</small>
    </section>`
  if (!dialog.open) dialog.showModal()
  $('#detail').scrollTop = 0
}

$('#search').insertAdjacentHTML('afterbegin', icon('search'))
$('#language').onchange = e => { mode = e.target.value; localize() }
query.oninput = format.onchange = render
$('#saved').onclick = () => { savedOnly = !savedOnly; render() }
$('#sectors').onclick = e => {
  const button = e.target.closest('button')
  if (button) {
    sector = button.dataset.key
    render()
    $('#sectors button[aria-pressed=true]').focus({preventScroll:true})
  }
}
$('#empty').onclick = e => {
  if (e.target.id !== 'reset') return
  savedOnly = false
  sector = 'all'
  format.value = query.value = ''
  render()
}
$('#grid').onclick = e => {
  const button = e.target.closest('button')
  if (button) {
    const k = button.dataset.star
    if (saved.has(k)) saved.delete(k)
    else saved.add(k)
    try { localStorage.setItem('adfolio-stars', JSON.stringify([...saved])) }
    catch { persistent = false }
    render()
    document.querySelector('[data-star="' + k + '"]')?.focus({preventScroll:true})
  } else if (e.target.closest('a') && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
    e.preventDefault()
    history.pushState({ fromGrid:true }, '', e.target.closest('a').hash)
    openCase()
  }
}
$('#close').onclick = () => dialog.close()
dialog.onclick = e => { if (e.target === dialog) dialog.close() }
dialog.onclose = () => {
  if (!location.hash) return
  if (history.state?.fromGrid) history.back()
  else history.replaceState(null,'',location.pathname + location.search)
}
window.addEventListener('hashchange', openCase)
localize()
openCase()
