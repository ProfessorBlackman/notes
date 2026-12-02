"use client"

import Link from "next/link"
import { useState, useEffect, useMemo, useRef } from "react"
import { getCurrentUser } from "@/lib/auth"
import {
  getUserLinks,
  type Link as LinkType,
  deleteLink,
  disableLinks,
  addTagToLinks,
  removeTagsFromLinks,
  enableLinks, // added
} from "@/lib/links"
import { Button } from "@/components/ui/button"
import { Plus, Trash2, X, Tag as TagIcon } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { toast } from "@/components/ui/use-toast"
import { ToastAction } from "@/components/ui/toast"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { useRouter, usePathname, useSearchParams } from 'next/navigation'

export default function DashboardPage() {
  // All loaded links
  const [allLinks, setAllLinks] = useState<LinkType[]>([])
  const [isLoading, setIsLoading] = useState(true)

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const hasSelection = selectedIds.size > 0

  // Filters & search
  const [searchInput, setSearchInput] = useState("")
  const [searchQuery, setSearchQuery] = useState("") // committed search
  const [leadCaptureFilter, setLeadCaptureFilter] = useState("all") // all | yes | no
  const [statusFilter, setStatusFilter] = useState("all") // all | active | disabled

  const [isActionLoading, setIsActionLoading] = useState(false)

  // Tag modal state
  const [isTagModalOpen, setIsTagModalOpen] = useState(false)
  // new confirmation dialog state
  const [isDisableDialogOpen, setIsDisableDialogOpen] = useState(false)
  const [isEnableDialogOpen, setIsEnableDialogOpen] = useState(false)
  const [tagValue, setTagValue] = useState("")
  const [tagError, setTagError] = useState("")
  const [isTagSubmitting, setIsTagSubmitting] = useState(false)
  const [recentTags, setRecentTags] = useState<string[]>([])
  const RECENT_TAGS_KEY = 'recentLinkTags'

  // delete confirmation dialog
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [linkPendingDelete, setLinkPendingDelete] = useState<LinkType | null>(null)
  const deletionDelayMs = 10000
  const pendingDeleteTimeouts = useRef<Map<string, number>>(new Map())
  const pendingDeleteOriginalLinks = useRef<Map<string, LinkType>>(new Map())

  // bulk remove tags dialog
  const [isBulkRemoveTagsDialogOpen, setIsBulkRemoveTagsDialogOpen] = useState(false)

  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const hasInitializedFiltersRef = useRef(false)

  useEffect(() => {
    const fetchLinks = async () => {
      const user = getCurrentUser()
      if (user) {
        const userLinks = await getUserLinks(user.id)
        setAllLinks(userLinks)
      }
      setIsLoading(false)
    }
    fetchLinks()
  }, [])

  useEffect(() => {
    // load recent tags from localStorage
    try {
      const stored = JSON.parse(localStorage.getItem(RECENT_TAGS_KEY) || '[]')
      if (Array.isArray(stored)) setRecentTags(stored.slice(0, 15))
    } catch {}
  }, [])

  useEffect(() => {
    return () => {
      // cleanup any pending timeouts on unmount
      pendingDeleteTimeouts.current.forEach((t) => clearTimeout(t))
      pendingDeleteTimeouts.current.clear()
      pendingDeleteOriginalLinks.current.clear()
    }
  }, [])

  useEffect(() => {
    if (hasInitializedFiltersRef.current) return
    // Initialize filters from URL first
    const urlQ = searchParams.get('q') || ''
    const urlStatus = searchParams.get('status') || 'all'
    const urlLead = searchParams.get('lead') || 'all'

    let applied = false
    if (urlQ) {
      setSearchInput(urlQ)
      setSearchQuery(urlQ)
      applied = true
    }
    if (['all','active','disabled'].includes(urlStatus) && urlStatus !== statusFilter) {
      setStatusFilter(urlStatus)
      applied = true
    }
    if (['all','yes','no'].includes(urlLead) && urlLead !== leadCaptureFilter) {
      setLeadCaptureFilter(urlLead)
      applied = true
    }

    // If nothing in URL, try localStorage (session continuity, not shareable)
    if (!applied) {
      try {
        const stored = JSON.parse(localStorage.getItem('dashboardFilters') || 'null')
        if (stored) {
          if (stored.q) { setSearchInput(stored.q); setSearchQuery(stored.q) }
          if (stored.status && ['all','active','disabled'].includes(stored.status)) setStatusFilter(stored.status)
            if (stored.lead && ['all','yes','no'].includes(stored.lead)) setLeadCaptureFilter(stored.lead)
        }
      } catch {}
    }
    hasInitializedFiltersRef.current = true
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Persist filters to URL & localStorage whenever they change (after init)
  useEffect(() => {
    if (!hasInitializedFiltersRef.current) return
    const params = new URLSearchParams()
    if (searchQuery) params.set('q', searchQuery)
    if (statusFilter !== 'all') params.set('status', statusFilter)
    if (leadCaptureFilter !== 'all') params.set('lead', leadCaptureFilter)
    const newQuery = params.toString()
    const currentQuery = searchParams.toString()
    if (newQuery !== currentQuery) {
      const url = newQuery ? `${pathname}?${newQuery}` : pathname
      router.replace(url, { scroll: false })
    }
    try {
      localStorage.setItem('dashboardFilters', JSON.stringify({ q: searchQuery, status: statusFilter, lead: leadCaptureFilter }))
    } catch {}
  }, [searchQuery, statusFilter, leadCaptureFilter, router, pathname, searchParams])

  // Derived filtered links
  const filteredLinks = useMemo(() => {
    return allLinks.filter((link) => {
      if (searchQuery) {
        const q = searchQuery.toLowerCase()
        if (!(
          link.title.toLowerCase().includes(q) ||
          link.shortCode.toLowerCase().includes(q) ||
          (link.description || "").toLowerCase().includes(q)
        )) {
          return false
        }
      }
      if (leadCaptureFilter === "yes" && !link.requiresLeadCapture) return false
      if (leadCaptureFilter === "no" && link.requiresLeadCapture) return false
      if (statusFilter === "disabled" && !link.disabled) return false
      if (statusFilter === "active" && link.disabled) return false
      return true
    })
  }, [allLinks, searchQuery, leadCaptureFilter, statusFilter])

  const selectedLinks = useMemo(() => allLinks.filter(l => selectedIds.has(l.id)), [allLinks, selectedIds])
  const existingTagsAcrossSelection = useMemo(() => {
    const tagCounts: Record<string, number> = {}
    selectedLinks.forEach(l => (l.tags || []).forEach(t => { tagCounts[t] = (tagCounts[t] || 0) + 1 }))
    return Object.entries(tagCounts).sort((a,b) => b[1]-a[1]) // [tag, count]
  }, [selectedLinks])
  const anySelectedDisabled = selectedLinks.some(l => l.disabled)
  const anySelectedEnabled = selectedLinks.some(l => !l.disabled)

  // Master checkbox state
  const allVisibleSelected =
    filteredLinks.length > 0 && filteredLinks.every((l) => selectedIds.has(l.id))
  const someVisibleSelected =
    !allVisibleSelected && filteredLinks.some((l) => selectedIds.has(l.id))

  const toggleSelectAllVisible = () => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (allVisibleSelected) {
        // unselect all visible
        filteredLinks.forEach((l) => next.delete(l.id))
      } else {
        filteredLinks.forEach((l) => next.add(l.id))
      }
      return next
    })
  }

  const toggleSelectOne = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleExport = (format: 'json' | 'csv') => {
    const selected = allLinks.filter((l) => selectedIds.has(l.id))
    if (selected.length === 0) return

    if (format === 'json') {
      const json = JSON.stringify(selected, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `links-export-${new Date().toISOString()}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
      toast({
        title: 'Export complete',
        description: `Exported ${selected.length} link${selected.length === 1 ? '' : 's'} as JSON`,
      })
      return
    }

    // CSV export
    const headers = [
      'id',
      'title',
      'shortCode',
      'destinationUrl',
      'requiresLeadCapture',
      'disabled',
      'clickCount',
      'createdAt',
      'expiresAt',
      'tags',
    ]

    const escape = (val: any) => {
      const str = val == null ? '' : String(val)
      const needsQuotes = /[",\n]/.test(str)
      const escaped = str.replace(/"/g, '""')
      return needsQuotes ? `"${escaped}"` : escaped
    }

    const rows = selected.map((l) => [
      l.id,
      l.title,
      l.shortCode,
      l.destinationUrl,
      l.requiresLeadCapture,
      l.disabled || false,
      l.clickCount,
      l.createdAt,
      l.expiresAt || '',
      (l.tags || []).join(';'),
    ])

    const csv = [headers.join(','), ...rows.map((r) => r.map(escape).join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `links-export-${new Date().toISOString()}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
    toast({
      title: 'Export complete',
      description: `Exported ${selected.length} link${selected.length === 1 ? '' : 's'} as CSV`,
    })
  }

  const persistRecentTags = (newTags: string[]) => {
    const merged = [...newTags, ...recentTags].filter(Boolean)
    const dedup = Array.from(new Set(merged)).slice(0, 15)
    setRecentTags(dedup)
    try { localStorage.setItem(RECENT_TAGS_KEY, JSON.stringify(dedup)) } catch {}
  }

  const handleTag = async (raw: string) => {
    const ids = Array.from(selectedIds)
    if (ids.length === 0) return
    // support comma/semicolon/space separated
    const parts = raw
      .split(/[,;\n]/)
      .map(t => t.trim())
      .filter(Boolean)
      .slice(0, 25) // safety limit
    const normalizedUnique = Array.from(new Set(parts))
    if (!normalizedUnique.length) {
      setTagError("Enter at least one tag")
      return
    }
    setIsTagSubmitting(true)
    setTagError("")
    try {
      await addTagToLinks(ids, normalizedUnique)
      // optimistic update
      setAllLinks(prev => prev.map(l => ids.includes(l.id) ? {
        ...l,
        tags: Array.from(new Set([...(l.tags || []), ...normalizedUnique]))
      } : l))
      toast({
        title: 'Tags added',
        description: `Added ${normalizedUnique.length} tag${normalizedUnique.length===1?'':'s'} to ${ids.length} link${ids.length===1?'':'s'}`,
      })
      persistRecentTags(normalizedUnique)
      setTagValue("")
    } catch (e) {
      setTagError("Failed to add tags. Please try again.")
    } finally {
      setIsTagSubmitting(false)
    }
  }

  const handleQuickAddTag = (t: string) => {
    if (!t) return
    // append to input if not present
    const currentSet = new Set(tagValue.split(/[,;]/).map(s=>s.trim()).filter(Boolean))
    if (!currentSet.has(t)) {
      const updated = [...currentSet, t]
      setTagValue(updated.join(', '))
    }
  }

  const handleRemoveTag = async (tag: string) => {
    const ids = Array.from(selectedIds)
    if (!tag || ids.length === 0) return
    try {
      await removeTagsFromLinks(ids, [tag])
      setAllLinks(prev => prev.map(l => ids.includes(l.id) ? { ...l, tags: (l.tags || []).filter(t=>t!==tag) } : l))
      toast({ title: 'Tag removed', description: `Removed tag "${tag}" from selected links` })
    } catch {
      toast({ title: 'Removal failed', description: 'Could not remove tag', })
    }
  }

  const handleBulkRemoveTags = async () => {
    // Open dialog for bulk tag removal
    if (!existingTagsAcrossSelection.length || !selectedIds.size) return
    setIsBulkRemoveTagsDialogOpen(true)
  }

  const confirmBulkRemoveAllTags = async () => {
    const ids = Array.from(selectedIds)
    if (!ids.length || !existingTagsAcrossSelection.length) { setIsBulkRemoveTagsDialogOpen(false); return }
    const allTags = existingTagsAcrossSelection.map(([t]) => t)
    setIsTagSubmitting(true)
    try {
      await removeTagsFromLinks(ids, allTags)
      setAllLinks(prev => prev.map(l => ids.includes(l.id) ? { ...l, tags: (l.tags || []).filter(t => !allTags.includes(t)) } : l))
      toast({ title: 'Tags removed', description: `Removed ${allTags.length} tag${allTags.length===1?'':'s'} from selected links` })
      setIsBulkRemoveTagsDialogOpen(false)
    } catch {
      toast({ title: 'Removal failed', description: 'Unable to bulk remove tags' })
    } finally {
      setIsTagSubmitting(false)
    }
  }

  function copyToClipboard(text: string) {
      if (navigator.clipboard && window.isSecureContext) {
          // navigator clipboard api method'
          return navigator.clipboard.writeText(text).then(
            () => toast({ title: 'Copied to clipboard', description: text }),
          );
      } else {
          // alert the user that the clipboard API is not available
          toast({ title: 'Clipboard not available', description: 'Your browser does not support clipboard API' });
      }
  }

  // Re-added: disable selected links handler
  const handleConfirmDisable = async () => {
    const ids = selectedLinks.filter(l => !l.disabled).map(l => l.id)
    if (!ids.length) { setIsDisableDialogOpen(false); return }
    setIsActionLoading(true)
    try {
      await disableLinks(ids)
      setAllLinks(prev => prev.map(l => ids.includes(l.id) ? { ...l, disabled: true } : l))
      toast({ title: 'Links disabled', description: `Disabled ${ids.length} link${ids.length===1?'':'s'}` })
    } catch {
      toast({ title: 'Action failed', description: 'Could not disable links' })
    } finally {
      setIsActionLoading(false)
      setIsDisableDialogOpen(false)
    }
  }

  const handleConfirmEnable = async () => {
    const ids = selectedLinks.filter(l => l.disabled).map(l => l.id)
    if (!ids.length) { setIsEnableDialogOpen(false); return }
    setIsActionLoading(true)
    try {
      await enableLinks(ids)
      setAllLinks(prev => prev.map(l => ids.includes(l.id) ? { ...l, disabled: false } : l))
      toast({ title: 'Links enabled', description: `Enabled ${ids.length} link${ids.length===1?'':'s'}` })
    } catch {
      toast({ title: 'Action failed', description: 'Could not enable links' })
    } finally {
      setIsActionLoading(false)
      setIsEnableDialogOpen(false)
    }
  }

  const commitSearch = () => {
    setSearchQuery(searchInput.trim())
  }

  const activeFilters = useMemo(() => {
    const pills: { key: string; label: string; onClear: () => void }[] = []
    if (searchQuery) pills.push({ key: 'search', label: `Search: "${searchQuery}"`, onClear: () => setSearchQuery("") })
    if (statusFilter !== 'all') pills.push({ key: 'status', label: `Status: ${statusFilter === 'active' ? 'Active' : 'Disabled'}`, onClear: () => setStatusFilter('all') })
    if (leadCaptureFilter !== 'all') pills.push({ key: 'lead', label: leadCaptureFilter === 'yes' ? 'Lead Capture: Yes' : 'Lead Capture: No', onClear: () => setLeadCaptureFilter('all') })
    return pills
  }, [searchQuery, statusFilter, leadCaptureFilter])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto" />
          <p className="mt-4 text-sm text-muted-foreground">Loading your links...</p>
        </div>
      </div>
    )
  }

  const openDeleteDialogFor = (link: LinkType) => {
    setLinkPendingDelete(link)
    setIsDeleteDialogOpen(true)
  }

  const finalizePermanentDeletion = async (id: string) => {
    try {
      await deleteLink(id)
      setAllLinks(prev => prev.filter(l => l.id !== id))
      setSelectedIds(prev => { const next = new Set(prev); next.delete(id); return next })
      toast({ title: 'Link deleted', description: 'Link permanently removed.' })
    } catch {
      const original = pendingDeleteOriginalLinks.current.get(id)
      if (original) {
        // restore if delete failed
        await enableLinks([id])
        setAllLinks(prev => prev.map(l => l.id === id ? { ...l, disabled: original.disabled ?? false } : l))
      }
      toast({ title: 'Delete failed', description: 'Could not permanently delete link.' })
    } finally {
      pendingDeleteTimeouts.current.delete(id)
      pendingDeleteOriginalLinks.current.delete(id)
    }
  }

  const handleSoftDeleteConfirm = async () => {
    if (!linkPendingDelete) return
    const link = linkPendingDelete
    setIsDeleteDialogOpen(false)
    setLinkPendingDelete(null)
    if (pendingDeleteTimeouts.current.has(link.id)) {
      toast({ title: 'Already pending', description: 'This link is already scheduled for deletion.' })
      return
    }
    pendingDeleteOriginalLinks.current.set(link.id, link)
    setIsActionLoading(true)
    try {
      // soft disable (if not already disabled)
      if (!link.disabled) {
        await disableLinks([link.id])
      }
      setAllLinks(prev => prev.map(l => l.id === link.id ? { ...l, disabled: true } : l))
      const timeoutId = window.setTimeout(() => finalizePermanentDeletion(link.id), deletionDelayMs)
      pendingDeleteTimeouts.current.set(link.id, timeoutId)

      toast({
        title: 'Link scheduled for deletion',
        description: `Will be permanently deleted in ${(deletionDelayMs/1000).toFixed(0)}s`,
        action: (
          <ToastAction altText="Undo delete" onClick={async () => {
            const t = pendingDeleteTimeouts.current.get(link.id)
            if (t) {
              clearTimeout(t)
              pendingDeleteTimeouts.current.delete(link.id)
              const original = pendingDeleteOriginalLinks.current.get(link.id)
              await enableLinks([link.id])
              setAllLinks(prev => prev.map(l => l.id === link.id ? { ...l, disabled: original?.disabled ?? false } : l))
              pendingDeleteOriginalLinks.current.delete(link.id)
              toast({ title: 'Deletion undone', description: 'Link restored.' })
            }
          }}>Undo</ToastAction>
        )
      })
    } catch {
      pendingDeleteOriginalLinks.current.delete(link.id)
      toast({ title: 'Delete failed', description: 'Could not schedule deletion.' })
    } finally {
      setIsActionLoading(false)
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Your Links</h1>
          <p className="mt-2 text-muted-foreground">Create and manage your shortened tracking links</p>
        </div>
        <div className="flex flex-col gap-4 w-full lg:w-auto">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="flex flex-1 gap-2">
              <Input
                placeholder="Search by title, code, description"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') commitSearch()
                }}
              />
              <Button variant="outline" onClick={commitSearch} disabled={isActionLoading}>
                Search
              </Button>
            </div>
            <div className="flex gap-2">
              <Select value={leadCaptureFilter} onValueChange={setLeadCaptureFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Lead Capture" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="yes">Lead Capture</SelectItem>
                  <SelectItem value="no">No Capture</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[130px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="disabled">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 -mt-1">
              {activeFilters.map(f => (
                <span key={f.key} className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs">
                  {f.label}
                  <button onClick={f.onClear} className="hover:text-destructive focus:outline-none" aria-label={`Clear ${f.key} filter`}>
                    ×
                  </button>
                </span>
              ))}
              <button
                onClick={() => { setSearchQuery(''); setSearchInput(''); setStatusFilter('all'); setLeadCaptureFilter('all') }}
                className="text-xs text-muted-foreground underline decoration-dotted hover:text-foreground"
              >
                Clear all
              </button>
            </div>
          )}
          <div className="flex justify-end">
            <Link href="/dashboard/links/new">
              <Button size="lg" className="h-11">
                <Plus className="mr-2 h-4 w-4" />
                Create Link
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {filteredLinks.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <div className="mx-auto max-w-md space-y-4">
            <h3 className="text-lg font-medium">No links found</h3>
            <p className="text-sm text-muted-foreground">
              {allLinks.length === 0
                ? 'Get started by creating your first shortened tracking link with optional lead capture'
                : 'Try adjusting your search or filters'}
            </p>
            <Link href="/dashboard/links/new">
              <Button className="mt-4">
                <Plus className="mr-2 h-4 w-4" />
                Create Link
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* Bulk actions toolbar */}
          <div className="flex items-center gap-4 rounded-md border bg-card/50 p-3 text-sm">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={allVisibleSelected ? true : someVisibleSelected ? "indeterminate" : false}
                onCheckedChange={toggleSelectAllVisible}
                aria-label="Select all visible links"
              />
              <span className="text-muted-foreground">
                {selectedIds.size > 0
                  ? `${selectedIds.size} selected`
                  : `${filteredLinks.length} link${filteredLinks.length === 1 ? '' : 's'}`}
              </span>
            </div>
            <div className="ml-auto flex items-center gap-2">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={!hasSelection || isActionLoading}
                  >
                    Export
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => handleExport('json')}>
                    Export as JSON
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleExport('csv')}>
                    Export as CSV
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button
                variant="ghost"
                size="sm"
                disabled={!hasSelection || isActionLoading}
                onClick={() => { setIsTagModalOpen(true); /* preserve tagValue for multi-add */ setTagError("") }}
              >
                Tag
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={!hasSelection || isActionLoading || !anySelectedEnabled}
                onClick={() => setIsDisableDialogOpen(true)}
              >
                Disable
              </Button>
              <Button
                variant="ghost"
                size="sm"
                disabled={!hasSelection || isActionLoading || !anySelectedDisabled}
                onClick={() => setIsEnableDialogOpen(true)}
              >
                Enable
              </Button>
            </div>
          </div>
          {/* Links grid */}
          <div className="grid gap-4">
            {filteredLinks.map((link) => {
              const isSelected = selectedIds.has(link.id)
              return (
                <div
                  key={link.id}
                  className={`rounded-lg border bg-card p-6 shadow-sm transition-shadow hover:shadow-md ${link.disabled ? 'opacity-60' : ''}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4 w-full">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => toggleSelectOne(link.id)}
                        aria-label={`Select link ${link.title}`}
                        className="mt-1"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center gap-3">
                          <h3 className="text-lg font-medium flex items-center gap-2">
                            {link.title}
                            {link.disabled && (
                              <span className="rounded-full bg-destructive/10 px-2 py-0.5 text-[10px] font-medium text-destructive">
                                Disabled
                              </span>
                            )}
                          </h3>
                          {link.requiresLeadCapture && (
                            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
                              Lead Capture
                            </span>
                          )}
                          {link.tags && link.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {link.tags.slice(0, 4).map((t) => (
                                <span key={t} className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium">
                                  {t}
                                </span>
                              ))}
                              {link.tags.length > 4 && (
                                <span className="text-[10px] text-muted-foreground">+{link.tags.length - 4}</span>
                              )}
                            </div>
                          )}
                        </div>
                        {link.description && (
                          <p className="text-sm text-muted-foreground line-clamp-2">{link.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-4 text-sm">
                          <div className="flex items-center gap-1">
                            <span className="text-muted-foreground">Short URL:</span>
                            <code className="rounded bg-muted px-2 py-1 font-mono text-xs" onClick={()=>copyToClipboard(`${typeof window !== "undefined" && window.location.origin}/l/${link.shortCode}`)} style={{cursor: 'pointer'}}>
                              {typeof window !== "undefined" && window.location.origin}/l/{link.shortCode}
                            </code>
                          </div>
                          <div className="flex items-center gap-1">
                            <span className="text-muted-foreground">Clicks:</span>
                            <span className="font-medium">{link.clickCount}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          onClick={() => openDeleteDialogFor(link)}
                          disabled={isActionLoading}
                          aria-label="Delete link"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                        <Link href={`/dashboard/links/${link.id}`}>
                          <Button variant="outline" size="sm">
                            View Details
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Add Tag Modal */}
      <Dialog open={isTagModalOpen} onOpenChange={(open) => { if(!open && !isTagSubmitting){ setIsTagModalOpen(open); setTagValue(""); setTagError("") } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Manage Tags</DialogTitle>
            <DialogDescription>
              Add or remove tags for {selectedIds.size} selected link{selectedIds.size === 1 ? '' : 's'}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-5 py-2 max-h-[65vh] overflow-y-auto pr-1">
            <div className="space-y-2">
              <Label htmlFor="bulk-tag">Add Tags (comma separated)</Label>
              <Input
                id="bulk-tag"
                placeholder="campaign-q4, webinar, gated"
                autoFocus
                value={tagValue}
                onChange={(e) => setTagValue(e.target.value)}
                onKeyDown={(e) => { if(e.key === 'Enter'){ e.preventDefault(); if(!isTagSubmitting) handleTag(tagValue) } }}
                disabled={isTagSubmitting}
              />
              {tagError && <p className="text-xs text-destructive">{tagError}</p>}
              <div className="flex gap-2">
                <Button type="button" size="sm" disabled={isTagSubmitting || !tagValue.trim()} onClick={() => handleTag(tagValue)}>
                  {isTagSubmitting ? 'Adding...' : 'Add Tags'}
                </Button>
                <Button type="button" size="sm" variant="outline" disabled={isTagSubmitting || !tagValue.trim()} onClick={() => setTagValue("")}>Clear</Button>
              </div>
            </div>

            {recentTags.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground tracking-wide">
                  <TagIcon className="h-3 w-3" /> Recent
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentTags.map(rt => (
                    <button
                      key={rt}
                      type="button"
                      onClick={() => handleQuickAddTag(rt)}
                      className="rounded-full border px-2 py-1 text-xs hover:bg-accent transition"
                    >
                      {rt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {existingTagsAcrossSelection.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground tracking-wide">
                    <TagIcon className="h-3 w-3" /> Existing Tags
                  </div>
                  <Button type="button" variant="destructive" size="sm" onClick={handleBulkRemoveTags} disabled={isTagSubmitting || !existingTagsAcrossSelection.length}>
                    Remove All
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {existingTagsAcrossSelection.map(([tag, count]) => (
                    <span key={tag} className="group inline-flex items-center gap-1 rounded-full border bg-muted/40 px-2 py-1 text-[10px] font-medium">
                      <span>{tag}</span>
                      <span className="text-muted-foreground">({count})</span>
                      <button
                        type="button"
                        aria-label={`Remove tag ${tag}`}
                        onClick={() => handleRemoveTag(tag)}
                        className="opacity-60 hover:opacity-100 transition"
                        disabled={isTagSubmitting}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" type="button" onClick={() => { if(!isTagSubmitting){ setIsTagModalOpen(false); setTagValue(""); } }} disabled={isTagSubmitting}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Disable confirmation dialog */}
      <Dialog open={isDisableDialogOpen} onOpenChange={(o)=>{ if(!isActionLoading) setIsDisableDialogOpen(o) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Disable selected links</DialogTitle>
            <DialogDescription>
              {anySelectedEnabled ? `You are about to disable ${selectedLinks.filter(l=>!l.disabled).length} active link${selectedLinks.filter(l=>!l.disabled).length===1?'':'s'}. They will stop redirecting until re-enabled.` : 'All selected links are already disabled.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={()=> setIsDisableDialogOpen(false)} disabled={isActionLoading}>Cancel</Button>
            <Button variant="destructive" onClick={handleConfirmDisable} disabled={isActionLoading || !anySelectedEnabled}>
              {isActionLoading ? 'Disabling...' : 'Disable'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enable confirmation dialog */}
      <Dialog open={isEnableDialogOpen} onOpenChange={(o)=>{ if(!isActionLoading) setIsEnableDialogOpen(o) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enable selected links</DialogTitle>
            <DialogDescription>
              {anySelectedDisabled ? `You are about to enable ${selectedLinks.filter(l=>l.disabled).length} disabled link${selectedLinks.filter(l=>l.disabled).length===1?'':'s'}. They will start redirecting again.` : 'No disabled links in your selection.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={()=> setIsEnableDialogOpen(false)} disabled={isActionLoading}>Cancel</Button>
            <Button onClick={handleConfirmEnable} disabled={isActionLoading || !anySelectedDisabled}>
              {isActionLoading ? 'Enabling...' : 'Enable'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation dialog */}
      <Dialog open={isDeleteDialogOpen} onOpenChange={(o)=>{ if(!isActionLoading) setIsDeleteDialogOpen(o) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete link</DialogTitle>
            <DialogDescription>
              {linkPendingDelete ? `The link "${linkPendingDelete.title}" will be disabled now and permanently deleted in ${(deletionDelayMs/1000).toFixed(0)} seconds. You can undo from the toast notification.` : 'No link selected.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={()=> setIsDeleteDialogOpen(false)} disabled={isActionLoading}>Cancel</Button>
            <Button variant="destructive" onClick={handleSoftDeleteConfirm} disabled={isActionLoading || !linkPendingDelete}>
              {isActionLoading ? 'Processing...' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulk Remove Tags confirmation dialog */}
      <Dialog open={isBulkRemoveTagsDialogOpen} onOpenChange={(o) => { if(!isTagSubmitting) setIsBulkRemoveTagsDialogOpen(o) }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove all tags?</DialogTitle>
            <DialogDescription>
              This will permanently remove {existingTagsAcrossSelection.length} tag{existingTagsAcrossSelection.length===1?'':'s'} from {selectedIds.size} selected link{selectedIds.size===1?'':'s'}. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-wrap gap-2 max-h-[120px] overflow-y-auto py-2">
            {existingTagsAcrossSelection.slice(0,50).map(([tag]) => (
              <span key={tag} className="rounded bg-muted px-2 py-0.5 text-[10px] font-medium">{tag}</span>
            ))}
            {existingTagsAcrossSelection.length > 50 && (
              <span className="text-[10px] text-muted-foreground">+{existingTagsAcrossSelection.length - 50} more</span>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBulkRemoveTagsDialogOpen(false)} disabled={isTagSubmitting}>Cancel</Button>
            <Button variant="destructive" onClick={confirmBulkRemoveAllTags} disabled={isTagSubmitting}>
              {isTagSubmitting ? 'Removing...' : 'Remove All'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

    </div>
  )
}
