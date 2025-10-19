import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

export async function exportCardsAsLongPng(container: HTMLElement, fileBase = 'hanzi-cards') {
  document.body.classList.add('exporting')
  await new Promise((r) => setTimeout(r, 50))

  const canvas = await html2canvas(container, {
    backgroundColor: null,
    scale: 2,
    useCORS: true,
  })

  const dataURL = canvas.toDataURL('image/png')
  const a = document.createElement('a')
  const ts = new Date().toISOString().replace(/[:.]/g, '-')
  a.href = dataURL
  a.download = `${fileBase}-${ts}.png`
  a.click()

  document.body.classList.remove('exporting')
}

export async function exportCardsAsPDF(
  container: HTMLElement,
  cardEls: HTMLElement[],
  fileBase = 'hanzi-cards'
) {
  document.body.classList.add('exporting')
  await new Promise((r) => setTimeout(r, 50))

  // Render the whole list into one big canvas first
  const big = await html2canvas(container, {
    backgroundColor: '#ffffff',
    scale: 2,
    useCORS: true,
  })

  const imgWidth = big.width
  const imgHeight = big.height
  const bigDataUrl = big.toDataURL('image/jpeg', 0.95)

  // Prepare card bottom boundaries to avoid cutting through a card
  const containerTop = container.getBoundingClientRect().top + window.scrollY
  const cardBottoms: number[] = cardEls.map((el) => {
    const rect = el.getBoundingClientRect()
    const top = rect.top + window.scrollY - containerTop
    const bottom = top + rect.height
    // Scale to canvas coordinates (scale=2)
    return bottom * 2
  })

  const pdf = new jsPDF({ unit: 'pt', format: 'a4', orientation: 'portrait' })
  const pageWidth = pdf.internal.pageSize.getWidth()
  const pageHeight = pdf.internal.pageSize.getHeight()

  // Determine the render width/height keeping aspect ratio
  const ratio = pageWidth / imgWidth
  const renderWidth = pageWidth
  const renderHeight = imgHeight * ratio

  // How tall a single PDF page is in image pixels after scaling
  const pagePixelHeight = pageHeight / ratio

  let y = 0
  let first = true

  while (y < imgHeight) {
    let target = y + pagePixelHeight

    // Find the nearest card boundary around target, bias to not overflow
    const candidates = cardBottoms.filter((b) => b >= y + 50 && b <= y + pagePixelHeight + 50)
    if (candidates.length) {
      // choose the boundary closest to target
      target = candidates.reduce((prev, curr) => (Math.abs(curr - target) < Math.abs(prev - target) ? curr : prev))
    }

    const sliceHeight = Math.min(target - y, imgHeight - y)

    // Create a temp canvas for the slice
    const sliceCanvas = document.createElement('canvas')
    sliceCanvas.width = imgWidth
    sliceCanvas.height = sliceHeight
    const ctx = sliceCanvas.getContext('2d')!

    const img = new Image()
    img.src = bigDataUrl
    await new Promise((resolve) => (img.onload = () => resolve(null)))
    ctx.drawImage(img, 0, y, imgWidth, sliceHeight, 0, 0, imgWidth, sliceHeight)

    const sliceDataURL = sliceCanvas.toDataURL('image/jpeg', 0.95)

    if (!first) pdf.addPage('a4', 'portrait')
    first = false

    pdf.addImage(
      sliceDataURL,
      'JPEG',
      0,
      0,
      renderWidth,
      sliceHeight * ratio
    )

    y += sliceHeight
  }

  const ts = new Date().toISOString().replace(/[:.]/g, '-')
  pdf.save(`${fileBase}-${ts}.pdf`)

  document.body.classList.remove('exporting')
}
