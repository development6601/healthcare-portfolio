import { GALLERY_ENTRIES, findEntry } from './registry'

/**
 * Every named component from docs/frontend/foundation/03-component-library.md, mapped to the gallery
 * entry that demonstrates it. One entry can cover several closely related components.
 */
export const DOC_03_COMPONENTS = [
  // Actions
  { name: 'Button', entryId: 'button', section: 'Actions' },
  { name: 'SplitButton', entryId: 'split-button', section: 'Actions' },
  { name: 'ActionMenu', entryId: 'split-button', section: 'Actions' },
  { name: 'IconButton', entryId: 'icon-button', section: 'Actions' },
  { name: 'Toggle', entryId: 'toggle', section: 'Actions' },
  { name: 'SegmentedControl', entryId: 'segmented-control', section: 'Actions' },
  // Inputs and forms
  { name: 'TextInput', entryId: 'input', section: 'Inputs and forms' },
  { name: 'EmailInput', entryId: 'input', section: 'Inputs and forms' },
  { name: 'Textarea', entryId: 'textarea', section: 'Inputs and forms' },
  { name: 'NumberInput', entryId: 'number-inputs', section: 'Inputs and forms' },
  { name: 'Select', entryId: 'select', section: 'Inputs and forms' },
  { name: 'MultiSelect', entryId: 'select', section: 'Inputs and forms' },
  { name: 'Combobox', entryId: 'combobox', section: 'Inputs and forms' },
  { name: 'DatePicker', entryId: 'date-pickers', section: 'Inputs and forms' },
  { name: 'DateRangePicker', entryId: 'date-pickers', section: 'Inputs and forms' },
  { name: 'TimePicker', entryId: 'date-pickers', section: 'Inputs and forms' },
  { name: 'Checkbox', entryId: 'choice', section: 'Inputs and forms' },
  { name: 'RadioGroup', entryId: 'choice', section: 'Inputs and forms' },
  { name: 'RadioCards', entryId: 'choice', section: 'Inputs and forms' },
  { name: 'Switch', entryId: 'choice', section: 'Inputs and forms' },
  { name: 'PhoneInput', entryId: 'masked-inputs', section: 'Inputs and forms' },
  { name: 'SSNInput', entryId: 'masked-inputs', section: 'Inputs and forms' },
  { name: 'FileDropzone', entryId: 'file-dropzone', section: 'Inputs and forms' },
  { name: 'SignaturePad', entryId: 'signature-pad', section: 'Inputs and forms' },
  { name: 'OtpInput', entryId: 'otp-input', section: 'Inputs and forms' },
  { name: 'SearchInput', entryId: 'search-input', section: 'Inputs and forms' },
  { name: 'Slider', entryId: 'tag-input', section: 'Inputs and forms' },
  { name: 'TagInput', entryId: 'tag-input', section: 'Inputs and forms' },
  { name: 'FormSection', entryId: 'form-layout', section: 'Inputs and forms' },
  { name: 'FormStepper', entryId: 'form-stepper', section: 'Inputs and forms' },
  { name: 'StickyFormFooter', entryId: 'form-layout', section: 'Inputs and forms' },
  // Data display
  { name: 'DataTable', entryId: 'data-table', section: 'Data display' },
  { name: 'FilterBar', entryId: 'filter-bar', section: 'Data display' },
  { name: 'Card', entryId: 'card', section: 'Data display' },
  { name: 'KpiCard', entryId: 'kpi-card', section: 'Data display' },
  { name: 'ChartCard', entryId: 'charts-cartesian', section: 'Data display' },
  { name: 'StatTile', entryId: 'stat-tile', section: 'Data display' },
  { name: 'EntityCard', entryId: 'entity-card', section: 'Data display' },
  { name: 'InsightCard', entryId: 'insight-card', section: 'Data display' },
  { name: 'StatusBadge', entryId: 'status-badge', section: 'Data display' },
  { name: 'Tag', entryId: 'tag-chip', section: 'Data display' },
  { name: 'Chip', entryId: 'tag-chip', section: 'Data display' },
  { name: 'CountBadge', entryId: 'count-badge', section: 'Data display' },
  { name: 'RiskBadge', entryId: 'risk-badge', section: 'Data display' },
  { name: 'Timeline', entryId: 'timeline', section: 'Data display' },
  { name: 'StatusPipeline', entryId: 'status-pipeline', section: 'Data display' },
  { name: 'ActivityFeed', entryId: 'timeline', section: 'Data display' },
  { name: 'LineChart', entryId: 'charts-cartesian', section: 'Data display' },
  { name: 'AreaChart', entryId: 'charts-cartesian', section: 'Data display' },
  { name: 'BarChart', entryId: 'charts-cartesian', section: 'Data display' },
  { name: 'DonutChart', entryId: 'charts-special', section: 'Data display' },
  { name: 'Sparkline', entryId: 'charts-special', section: 'Data display' },
  { name: 'Gauge', entryId: 'charts-special', section: 'Data display' },
  { name: 'Heatmap', entryId: 'charts-special', section: 'Data display' },
  { name: 'FunnelChart', entryId: 'charts-special', section: 'Data display' },
  { name: 'ScatterPlot', entryId: 'charts-special', section: 'Data display' },
  { name: 'DescriptionList', entryId: 'description-list', section: 'Data display' },
  { name: 'Avatar', entryId: 'avatar', section: 'Data display' },
  { name: 'ProgressBar', entryId: 'progress', section: 'Data display' },
  { name: 'ProgressRing', entryId: 'progress', section: 'Data display' },
  { name: 'Tabs', entryId: 'tabs', section: 'Data display' },
  { name: 'Accordion', entryId: 'accordion', section: 'Data display' },
  { name: 'Tooltip', entryId: 'menus', section: 'Data display' },
  { name: 'CopyToClipboard', entryId: 'code-block', section: 'Data display' },
  { name: 'CodeBlock', entryId: 'code-block', section: 'Data display' },
  { name: 'DiffView', entryId: 'diff-view', section: 'Data display' },
  { name: 'KanbanBoard', entryId: 'kanban-board', section: 'Data display' },
  // Overlays
  { name: 'Modal', entryId: 'modal', section: 'Overlays' },
  { name: 'ConfirmDialog', entryId: 'confirm-dialog', section: 'Overlays' },
  { name: 'Drawer', entryId: 'drawer', section: 'Overlays' },
  { name: 'Sheet', entryId: 'sheet', section: 'Overlays' },
  { name: 'Popover', entryId: 'menus', section: 'Overlays' },
  { name: 'Dropdown', entryId: 'menus', section: 'Overlays' },
  { name: 'ContextMenu', entryId: 'menus', section: 'Overlays' },
  { name: 'CommandPalette', entryId: 'command-palette', section: 'Overlays' },
  // Feedback
  { name: 'Toast', entryId: 'toast', section: 'Feedback' },
  { name: 'InlineAlert', entryId: 'alert-banner', section: 'Feedback' },
  { name: 'AlertBanner', entryId: 'alert-banner', section: 'Feedback' },
  { name: 'CriticalAlertModal', entryId: 'critical-alert-modal', section: 'Overlays' },
  { name: 'EmptyState', entryId: 'empty-state', section: 'Feedback' },
  { name: 'ErrorState', entryId: 'error-permission-state', section: 'Feedback' },
  { name: 'PermissionState', entryId: 'error-permission-state', section: 'Feedback' },
  { name: 'Skeleton', entryId: 'skeletons', section: 'Feedback' },
  { name: 'Spinner', entryId: 'spinner', section: 'Feedback' },
  { name: 'TopLoadingBar', entryId: 'top-loading-bar', section: 'Feedback' },
  // Patient context
  { name: 'PatientBanner', entryId: 'patient-banner', section: 'Patient context' },
  { name: 'PatientQuickView', entryId: 'patient-banner', section: 'Patient context' },
  { name: 'PatientSearch', entryId: 'patient-search', section: 'Patient context' },
  { name: 'PatientAvatar', entryId: 'patient-search', section: 'Patient context' },
  { name: 'ProviderCell', entryId: 'provider-picker', section: 'Patient context' },
  { name: 'ProviderPicker', entryId: 'provider-picker', section: 'Patient context' },
  // Scheduling
  { name: 'CalendarGrid', entryId: 'calendar-grid', section: 'Scheduling' },
  { name: 'SlotPicker', entryId: 'slot-picker', section: 'Scheduling' },
  { name: 'WaitlistPanel', entryId: 'waitlist-panel', section: 'Scheduling' },
  // Documents
  { name: 'DocumentPreview', entryId: 'document-preview', section: 'Documents and printing' },
  { name: 'PrintLayout', entryId: 'document-preview', section: 'Documents and printing' },
] as const

export type Doc03Component = (typeof DOC_03_COMPONENTS)[number]

export interface CoverageRow {
  name: string
  entryId: string
  section: string
  present: boolean
  hasStates: boolean
  hasMotion: boolean
}

/** Resolves each doc 03 component against the live gallery registry. */
export function getCoverage(): CoverageRow[] {
  return DOC_03_COMPONENTS.map((item) => {
    const entry = findEntry(item.entryId)
    return {
      name: item.name,
      entryId: item.entryId,
      section: item.section,
      present: Boolean(entry),
      hasStates: Boolean(entry?.States),
      hasMotion: Boolean(entry?.Motion),
    }
  })
}

export function coverageSummary() {
  const rows = getCoverage()
  const present = rows.filter((row) => row.present).length
  const withStates = rows.filter((row) => row.hasStates).length
  const withMotion = rows.filter((row) => row.hasMotion).length
  return {
    total: rows.length,
    present,
    missing: rows.filter((row) => !row.present),
    withStates,
    withMotion,
    entryCount: GALLERY_ENTRIES.length,
  }
}
