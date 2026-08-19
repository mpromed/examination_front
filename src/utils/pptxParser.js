/**
 * Разбор .pptx прямо в браузере — без сервера и без внешнего API.
 *
 * PPTX — это zip-архив: текст слайда лежит в ppt/slides/slideN.xml как серия
 * <a:t> внутри <a:p> (абзацев), картинки — бинарно в ppt/media/*, а связь
 * между конкретной картинкой на слайде и файлом в ppt/media — в
 * ppt/slides/_rels/slideN.xml.rels (r:embed id → target). Достаточно
 * распаковать архив (JSZip) и пройтись DOMParser'ом по каждому slideN.xml.
 *
 * Старый бинарный .ppt (до Office 2007) — это OLE Compound File, не zip;
 * его в браузере без сервера нормально не распарсить, поддерживаем только
 * .pptx.
 */

import JSZip from 'jszip'

const NS = {
  a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
  r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
}

const MIME_BY_EXT = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg',
  gif: 'image/gif', bmp: 'image/bmp', emf: 'image/x-emf', wmf: 'image/x-wmf',
}

/** Номер слайда из имени файла: "ppt/slides/slide12.xml" → 12. */
function slideNumber(path) {
  const m = path.match(/slide(\d+)\.xml$/)
  return m ? Number(m[1]) : 0
}

/** Текст слайда как массив абзацев — так же, как его видел бы python-pptx. */
function extractParagraphs(slideXmlDoc) {
  const paragraphs = []
  const pNodes = slideXmlDoc.getElementsByTagNameNS(NS.a, 'p')
  for (const p of pNodes) {
    const runs = p.getElementsByTagNameNS(NS.a, 't')
    const text = Array.from(runs).map((t) => t.textContent).join('').trim()
    if (text) paragraphs.push(text)
  }
  return paragraphs
}

/** rId → имя файла в ppt/media из _rels/slideN.xml.rels конкретного слайда. */
function parseRels(relsXmlText) {
  const map = {}
  if (!relsXmlText) return map
  const doc = new DOMParser().parseFromString(relsXmlText, 'application/xml')
  const rels = doc.getElementsByTagName('Relationship')
  for (const rel of rels) {
    const id = rel.getAttribute('Id')
    const target = rel.getAttribute('Target')
    if (id && target && /media\//.test(target)) {
      map[id] = target.replace(/^\.\.\//, 'ppt/')
    }
  }
  return map
}

/** rId картинок, реально используемых на слайде (в порядке появления). */
function extractImageRefs(slideXmlDoc) {
  const refs = []
  const blips = slideXmlDoc.getElementsByTagNameNS(NS.a, 'blip')
  for (const b of blips) {
    const rId = b.getAttributeNS(NS.r, 'embed')
    if (rId) refs.push(rId)
  }
  return refs
}

/**
 * @param {File|Blob} file — файл .pptx, выбранный куратором/преподавателем
 * @returns {Promise<{slideCount:number, slides:Array<{index:number,title:string,paragraphs:string[],images:Array<{url:string,mime:string}>}>}>}
 */
export async function parsePptx(file) {
  const zip = await JSZip.loadAsync(file)
  const slideFiles = Object.keys(zip.files)
    .filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n))
    .sort((a, b) => slideNumber(a) - slideNumber(b))

  const slides = []
  for (const path of slideFiles) {
    const xmlText = await zip.file(path)?.async('text')
    if (!xmlText) continue
    const doc = new DOMParser().parseFromString(xmlText, 'application/xml')
    const paragraphs = extractParagraphs(doc)

    const relsPath = path.replace('ppt/slides/', 'ppt/slides/_rels/') + '.rels'
    const relsText = await zip.file(relsPath)?.async('text')
    const relMap = parseRels(relsText)
    const imageRefs = extractImageRefs(doc)

    const images = []
    for (const rId of imageRefs) {
      const mediaPath = relMap[rId]
      if (!mediaPath) continue
      const entry = zip.file(mediaPath)
      if (!entry) continue
      const ext = mediaPath.split('.').pop().toLowerCase()
      const mime = MIME_BY_EXT[ext]
      if (!mime) continue // emf/wmf — векторные, не рендерятся напрямую в <img>
      const blob = await entry.async('blob')
      images.push({ url: URL.createObjectURL(new Blob([blob], { type: mime })), mime })
    }

    slides.push({
      index: slideNumber(path),
      title: paragraphs[0] || '',
      paragraphs,
      images,
    })
  }

  return { slideCount: slides.length, slides }
}

export const isPptx = (file) =>
  /\.pptx$/i.test(file?.name || '') || file?.type === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
