import type { ExportFormat } from './types'

export interface ExportTable {
  fileName: string
  headers: string[]
  rows: string[][]
}

function download(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  URL.revokeObjectURL(url)
}

/** Builds and downloads the file. Export libraries load on demand so they stay out of the main bundle. */
export async function exportTable(format: ExportFormat, { fileName, headers, rows }: ExportTable) {
  if (format === 'csv') {
    const { default: Papa } = await import('papaparse')
    const csv = Papa.unparse([headers, ...rows])
    download(new Blob([csv], { type: 'text/csv;charset=utf-8' }), `${fileName}.csv`)
    return
  }

  if (format === 'xlsx') {
    const XLSX = await import('xlsx')
    const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
    const book = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(book, sheet, 'Export')
    const data: ArrayBuffer = XLSX.write(book, { bookType: 'xlsx', type: 'array' })
    download(
      new Blob([data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      }),
      `${fileName}.xlsx`,
    )
    return
  }

  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
  ])
  const pdf = new jsPDF({ orientation: headers.length > 6 ? 'landscape' : 'portrait', unit: 'pt' })
  autoTable(pdf, {
    head: [headers],
    body: rows,
    styles: { fontSize: 8 },
    headStyles: {
      fillColor: getComputedStyle(document.documentElement)
        .getPropertyValue('--primary-700')
        .trim(),
    },
  })
  pdf.save(`${fileName}.pdf`)
}
