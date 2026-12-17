const {writeFileSync} = require('node:fs')
const assert = require('node:assert/strict')
const {ads, sectors, formats, sections, source, meta} = require('./cases.js')
const site = 'https://yestupa.github.io/awesome-meta-ads-creatives/'
const link = (url,text) => `<a href="${url}">${text}</a>`
const dual = a => a.join(' · ')
for (const key of ['slug','id']) assert.equal(new Set(ads.map(ad=>ad[key])).size,ads.length)
for (const ad of ads) {
  assert.match(ad.id,/^\d+$/)
  assert.match(ad.slug,/^[a-z0-9-]+$/)
  assert.ok(ad.quote && ad.brand && ad.cta && formats[ad.format] && sectors[ad.sector])
  assert.equal(new URL(ad.photo).origin,'https://spritesai.b-cdn.net')
  for(const key of ['title',...Object.keys(sections)]) {
    assert.equal(ad[key].length,2)
    assert.match(ad[key][0],/\p{Script=Han}/u)
    assert.match(ad[key][1],/[a-z]/i)
  }
}
function entry(ad) {
  const image = `<img width="300" alt="${ad.brand} · ${ad.quote}" src="${ad.photo.replaceAll('&','&amp;')}">`
  return `### ${ad.brand} · ${dual(formats[ad.format])}

${link(site+'#'+ad.slug,image)}

**${dual(ad.title)}**

> ${ad.quote}

**CTA** · ${ad.cta} &nbsp; · &nbsp; **First shown / 档案首展日期** · ${ad.date}

${link(source(ad),'Sprites 英文档案 ↗')} · ${link(meta(ad),'Meta Ad Library ↗ '+ad.id)} · ${link(site+'#'+ad.slug,'网页详情 / Open case ↗')}

<details>
<summary>展开双语解析与测试建议 · Read the analysis and test idea</summary>

${Object.entries(sections).map(([key,name]) => '**'+dual(name)+'**\n\n'+ad[key].join('\n\n')).join('\n\n')}

</details>`
}
const content = `# Awesome Meta Ads Creatives

**${link(site,'打开创意库 / Browse Adfolio ↗')}** · ${ads.length} English ads · Facebook & Instagram · 中文 / English

按行业浏览英文广告，点击图片查看详情，或直接展开每条案例下的双语解析。网页版可按品牌、文案和形式筛选。

Browse by industry. Select an image to open its case or expand the notes below each ad. Search the gallery by brand, copy or format.

${Object.entries(sectors).map(([key,name])=>`## ${dual(name)}

${ads.filter(a=>a.sector===key).map(entry).join('\n\n')}`).join('\n\n')}

## 资料说明 · Sources and scope

英文摘录、外部预览、广告编号和首展日期取自各条链接中的 Sprites 档案。视频与轮播只分析可见帧和文案。品牌所称的价格、排名、效果和优惠可能有适用条件。Meta 链接可能因登录要求或广告下线而无法显示。图片与商标归各自权利人所有。分析和测试建议由本项目撰写，无账户投放数据。

Sprites provides the linked previews, copy excerpts, IDs and reported start dates. Notes on videos and carousels cover the visible frame and copy only. Prices, rankings, benefits and offers are advertiser claims. Meta links may require login or expire. Images and trademarks belong to their owners. The commentary and proposed tests are original. No account performance data is available.

## 本地使用 · Local use

下载仓库并解压，双击 index.html 即可浏览。图片需要联网。新增案例时，在 cases.js 中按已有格式填写资料，打开 PowerShell，在仓库目录运行 <code>node readme.cjs</code> 校验字段并更新本页。

Open index.html directly after extracting the repository. Previews need an internet connection. To add a case, follow the structure in cases.js, then run <code>node readme.cjs</code> with Node.js to validate the entries and rebuild this page.
`
writeFileSync('README.md',content)
console.log('Validated and rendered',ads.length,'ads')
