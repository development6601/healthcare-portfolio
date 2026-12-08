import { DocumentPreview, PrintLayout } from '@/components/documents'
import { DescriptionList } from '@/components/ui'
import { toast } from '@/components/feedback'
import { Demo, DemoStack } from '../DemoBlocks'
import type { GalleryEntry } from '../types'

const FACILITY = {
  name: 'Sunrise Medical Center',
  address: '100 Care Way, Springfield, IL 62701',
  phone: '(555) 010-1000',
  logoText: 'Sunrise Medical Center',
}

function summaryPage(title: string, body: string) {
  return (
    <PrintLayout facility={FACILITY} title={title} subtitle="Aaron Adams · HID-2026-004512">
      <p className="text-body text-ink-800">{body}</p>
      <DescriptionList
        className="mt-4"
        columns={2}
        items={[
          { label: 'Attending', value: 'Dr. Anika Rao, MD' },
          { label: 'Admission', value: 'Dec 5, 2026' },
          { label: 'Discharge', value: 'Dec 8, 2026' },
          { label: 'Disposition', value: 'Home with home health' },
        ]}
      />
    </PrintLayout>
  )
}

function DocumentExamples() {
  const pages = [
    summaryPage(
      'Discharge summary',
      'Aaron Adams was admitted for chest pain. Troponin peaked and then declined. He is stable for discharge with cardiology follow-up in one week.',
    ),
    <PrintLayout
      key="invoice"
      facility={FACILITY}
      title="Hospital invoice"
      subtitle="INV-20931 · Aaron Adams"
      variant="invoice"
    >
      <table className="w-full text-small">
        <thead>
          <tr className="border-b text-left text-ink-500">
            <th className="py-2">Description</th>
            <th className="py-2">Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-b">
            <td className="py-2">Room and board · CCU 204-B</td>
            <td className="py-2">$2,400.00</td>
          </tr>
          <tr className="border-b">
            <td className="py-2">Cardiology consult</td>
            <td className="py-2">$680.00</td>
          </tr>
          <tr>
            <td className="py-2 font-semibold">Total</td>
            <td className="py-2 font-semibold">$3,080.00</td>
          </tr>
        </tbody>
      </table>
    </PrintLayout>,
    <PrintLayout
      key="wristband"
      facility={FACILITY}
      title="Aaron Adams"
      subtitle="HID-2026-004512 · DOB Jun 14, 1968 · ALLERGY: Penicillin"
      variant="wristband"
    >
      <p className="font-mono text-mono text-ink-800">MRN-004512 · CCU 204-B</p>
    </PrintLayout>,
  ]

  return (
    <DemoStack>
      <Demo
        title="Document preview"
        note="Thumbnail rail on desktop; Pages sheet on phones. Pinch or use the zoom controls."
        className="w-full flex-col items-stretch"
      >
        <DocumentPreview
          title="Discharge packet"
          pages={pages}
          onPrint={() => window.print()}
          onDownload={() => toast.info('Download PDF (demo)')}
          onSendToPortal={() => toast.success('Sent to patient portal (demo)')}
        />
      </Demo>
    </DemoStack>
  )
}

export const documentEntries: GalleryEntry[] = [
  {
    id: 'document-preview',
    name: 'DocumentPreview / PrintLayout',
    group: 'Documents and printing',
    description: 'Paper preview with zoom, thumbnails, and print chrome for summaries and labels.',
    Examples: DocumentExamples,
  },
]
