'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import {
  FiSend, FiCode, FiCopy, FiDownload, FiSave, FiTrash2, FiSearch,
  FiMonitor, FiTablet, FiSmartphone, FiChevronRight,
  FiGrid, FiList, FiPlus, FiX, FiCheck, FiClock, FiFolder,
  FiLayers, FiLayout, FiSidebar, FiSettings,
  FiExternalLink, FiRefreshCw, FiEdit2, FiEye
} from 'react-icons/fi'
import { HiOutlineSparkles } from 'react-icons/hi'
import { BiPalette } from 'react-icons/bi'
import { VscSymbolComponent } from 'react-icons/vsc'

// ==================== CONSTANTS ====================

const DESIGN_AGENT_ID = '6998e9b34657541456743d1d'
const EXPORT_AGENT_ID = '6998e9b4e1522e8a48d1d2ba'
const COMPONENT_AGENT_ID = '6998e9b47acfd7d95876f9d1'

const AGENTS_INFO = [
  { id: DESIGN_AGENT_ID, name: 'Design Generation', purpose: 'Generates HTML/React code from natural language descriptions' },
  { id: EXPORT_AGENT_ID, name: 'Code Export', purpose: 'Formats and packages code for export (HTML, React, Figma)' },
  { id: COMPONENT_AGENT_ID, name: 'Component Suggestion', purpose: 'Recommends UI components with code snippets' },
]

const COMPONENT_CATEGORIES = ['All', 'Forms', 'Cards', 'Navigation', 'Modals', 'Tables', 'Lists', 'Headers', 'Footers']

const SAMPLE_MESSAGES: Message[] = [
  {
    id: 'sample-1',
    role: 'user',
    content: 'Create a modern pricing card with three tiers: Starter, Pro, and Enterprise. Use a dark theme with gradient accents.',
    timestamp: new Date(Date.now() - 300000).toISOString(),
  },
  {
    id: 'sample-2',
    role: 'assistant',
    content: 'Here is your pricing card design with three tiers featuring a dark theme and gradient accents.',
    htmlCode: '<html><head><style>*{margin:0;padding:0;box-sizing:border-box}body{background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,sans-serif;padding:2rem}.container{display:flex;gap:1.5rem;flex-wrap:wrap;justify-content:center}.card{background:rgba(255,255,255,0.05);backdrop-filter:blur(12px);border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:2rem;width:280px;color:#fff;transition:transform 0.3s,box-shadow 0.3s}.card:hover{transform:translateY(-8px);box-shadow:0 20px 60px rgba(0,200,255,0.15)}.card.featured{border-color:rgba(0,200,255,0.4);background:rgba(0,200,255,0.08)}.tier{font-size:0.875rem;text-transform:uppercase;letter-spacing:0.1em;color:#0cc}.price{font-size:3rem;font-weight:700;margin:1rem 0}.price span{font-size:1rem;color:#aaa}.features{list-style:none;margin:1.5rem 0}.features li{padding:0.5rem 0;border-bottom:1px solid rgba(255,255,255,0.06);font-size:0.875rem;color:#ccc}.features li::before{content:"\\2713";color:#0cc;margin-right:0.5rem}.btn{width:100%;padding:0.75rem;border:none;border-radius:8px;font-size:0.875rem;font-weight:600;cursor:pointer;transition:all 0.3s}.btn-outline{background:transparent;border:1px solid rgba(0,200,255,0.4);color:#0cc}.btn-outline:hover{background:rgba(0,200,255,0.1)}.btn-solid{background:linear-gradient(135deg,#00c8ff,#0080ff);color:#000}.btn-solid:hover{opacity:0.9}</style></head><body><div class="container"><div class="card"><div class="tier">Starter</div><div class="price">$9<span>/mo</span></div><ul class="features"><li>5 Projects</li><li>Basic Analytics</li><li>Email Support</li><li>1GB Storage</li></ul><button class="btn btn-outline">Get Started</button></div><div class="card featured"><div class="tier">Pro</div><div class="price">$29<span>/mo</span></div><ul class="features"><li>Unlimited Projects</li><li>Advanced Analytics</li><li>Priority Support</li><li>50GB Storage</li><li>Custom Domains</li></ul><button class="btn btn-solid">Start Free Trial</button></div><div class="card"><div class="tier">Enterprise</div><div class="price">$99<span>/mo</span></div><ul class="features"><li>Everything in Pro</li><li>SSO & SAML</li><li>Dedicated Manager</li><li>Unlimited Storage</li><li>SLA Guarantee</li></ul><button class="btn btn-outline">Contact Sales</button></div></div></body></html>',
    reactCode: '// PricingCard.tsx\nimport React from "react";\n\nconst tiers = [\n  { name: "Starter", price: "$9", features: ["5 Projects", "Basic Analytics", "Email Support", "1GB Storage"], featured: false },\n  { name: "Pro", price: "$29", features: ["Unlimited Projects", "Advanced Analytics", "Priority Support", "50GB Storage", "Custom Domains"], featured: true },\n  { name: "Enterprise", price: "$99", features: ["Everything in Pro", "SSO & SAML", "Dedicated Manager", "Unlimited Storage", "SLA Guarantee"], featured: false },\n];\n\nexport default function PricingCard() {\n  return (\n    <div className="flex gap-6 flex-wrap justify-center">\n      {tiers.map(t => (\n        <div key={t.name} className={`card ${t.featured ? "featured" : ""}`}>\n          <span className="tier">{t.name}</span>\n          <div className="price">{t.price}<span>/mo</span></div>\n          <ul>{t.features.map(f => <li key={f}>{f}</li>)}</ul>\n          <button className={t.featured ? "btn-solid" : "btn-outline"}>{t.featured ? "Start Free Trial" : "Get Started"}</button>\n        </div>\n      ))}\n    </div>\n  );\n}',
    designNotes: 'The design uses glassmorphism for depth, gradient background for richness, and the Pro tier is visually elevated with a highlighted border and solid CTA button to guide user attention.',
    timestamp: new Date(Date.now() - 280000).toISOString(),
  },
]

const SAMPLE_COMPONENTS: ComponentItem[] = [
  { name: 'Notification Toast', category: 'Modals', description: 'Animated notification component with success, warning, and error variants', html_snippet: '<div class="toast">Notification message</div>', react_snippet: 'function Toast({ message, type }) { return <div className={`toast toast-${type}`}>{message}</div> }' },
  { name: 'Data Table', category: 'Tables', description: 'Sortable data table with pagination and row selection', html_snippet: '<table class="data-table"><thead><tr><th>Name</th></tr></thead></table>', react_snippet: 'function DataTable({ columns, data }) { return <table>...</table> }' },
  { name: 'Search Bar', category: 'Forms', description: 'Autocomplete search input with keyboard navigation', html_snippet: '<div class="search-bar"><input type="search" placeholder="Search..." /></div>', react_snippet: 'function SearchBar({ onSearch }) { return <input onChange={e => onSearch(e.target.value)} /> }' },
  { name: 'Profile Card', category: 'Cards', description: 'User profile card with avatar, stats, and action buttons', html_snippet: '<div class="profile-card"><img src="avatar.png" /><h3>User Name</h3></div>', react_snippet: 'function ProfileCard({ user }) { return <div className="profile-card">...</div> }' },
  { name: 'Navbar', category: 'Navigation', description: 'Responsive navigation bar with hamburger menu for mobile', html_snippet: '<nav class="navbar"><a href="/">Home</a></nav>', react_snippet: 'function Navbar({ links }) { return <nav>...</nav> }' },
]

const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Pricing Page',
    htmlCode: '<html><body style="background:#0d0820;color:#66ffff;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;"><h1>Pricing Page</h1></body></html>',
    reactCode: 'function PricingPage() { return <div>Pricing</div> }',
    messages: [],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000).toISOString(),
    model: 'Gemini 2.5 Pro',
    versions: [{ id: 'v1', htmlCode: '<div>v1</div>', reactCode: '', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), prompt: 'Create pricing page' }],
  },
  {
    id: 'proj-2',
    name: 'Dashboard Layout',
    htmlCode: '<html><body style="background:#0d0820;color:#66ffff;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;"><h1>Dashboard</h1></body></html>',
    reactCode: 'function Dashboard() { return <div>Dashboard</div> }',
    messages: [],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    model: 'Gemini 2.5 Pro',
    versions: [
      { id: 'v1', htmlCode: '<div>v1</div>', reactCode: '', timestamp: new Date(Date.now() - 86400000 * 5).toISOString(), prompt: 'Create dashboard' },
      { id: 'v2', htmlCode: '<div>v2</div>', reactCode: '', timestamp: new Date(Date.now() - 86400000 * 3).toISOString(), prompt: 'Add sidebar navigation' },
    ],
  },
  {
    id: 'proj-3',
    name: 'Contact Form',
    htmlCode: '<html><body style="background:#0d0820;color:#66ffff;display:flex;align-items:center;justify-content:center;height:100vh;font-family:sans-serif;"><h1>Contact Form</h1></body></html>',
    reactCode: 'function ContactForm() { return <form>Contact</form> }',
    messages: [],
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    model: 'Gemini 2.5 Pro',
    versions: [{ id: 'v1', htmlCode: '<div>v1</div>', reactCode: '', timestamp: new Date(Date.now() - 86400000 * 7).toISOString(), prompt: 'Create contact form' }],
  },
]

// ==================== TYPES ====================

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  htmlCode?: string
  reactCode?: string
  designNotes?: string
  timestamp: string
}

interface ExportData {
  htmlExport: string
  reactExport: string
  figmaStructure: string
  dependencies: string
  exportNotes: string
}

interface ComponentItem {
  name: string
  category: string
  description: string
  html_snippet: string
  react_snippet: string
}

interface Project {
  id: string
  name: string
  htmlCode: string
  reactCode: string
  messages: Message[]
  createdAt: string
  updatedAt: string
  model: string
  versions: ProjectVersion[]
}

interface ProjectVersion {
  id: string
  htmlCode: string
  reactCode: string
  timestamp: string
  prompt: string
}

// ==================== HELPERS ====================

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-1.5">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function formatTimestamp(ts: string): string {
  try {
    const d = new Date(ts)
    return d.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

function formatRelativeTime(ts: string): string {
  try {
    const diff = Date.now() - new Date(ts).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    return `${days}d ago`
  } catch {
    return ''
  }
}

// ==================== ERROR BOUNDARY ====================

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ==================== SUB-COMPONENTS ====================

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-1 py-1">
      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '150ms' }} />
      <div className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce" style={{ animationDelay: '300ms' }} />
    </div>
  )
}

function GlassCard({ children, className = '', onClick }: { children: React.ReactNode; className?: string; onClick?: () => void }) {
  return (
    <div onClick={onClick} className={`rounded bg-card/60 backdrop-blur-xl border border-border/30 shadow-lg ${className}`}>
      {children}
    </div>
  )
}

function CodeBlock({ code, language }: { code: string; language: string }) {
  const [copied, setCopied] = useState(false)
  const handleCopy = useCallback(() => {
    if (!code) return
    navigator.clipboard.writeText(code).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }).catch(() => {})
  }, [code])

  return (
    <div className="relative">
      <div className="flex items-center justify-between px-3 py-1.5 bg-muted/50 rounded-t border-b border-border/30">
        <span className="text-xs font-mono text-muted-foreground tracking-wider uppercase">{language}</span>
        <Button variant="ghost" size="sm" onClick={handleCopy} className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground">
          {copied ? <FiCheck className="w-3 h-3 mr-1" /> : <FiCopy className="w-3 h-3 mr-1" />}
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <ScrollArea className="h-64">
        <pre className="p-3 text-xs font-mono leading-relaxed text-foreground/80 whitespace-pre-wrap break-all bg-muted/30 rounded-b">
          {code || 'No code available'}
        </pre>
      </ScrollArea>
    </div>
  )
}

function PreviewSkeleton() {
  return (
    <div className="p-6 space-y-4 animate-pulse">
      <div className="h-8 bg-primary/10 rounded w-3/4" />
      <div className="h-4 bg-primary/10 rounded w-1/2" />
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="h-32 bg-primary/10 rounded" />
        <div className="h-32 bg-primary/10 rounded" />
        <div className="h-32 bg-primary/10 rounded" />
      </div>
      <div className="h-4 bg-primary/10 rounded w-2/3 mt-4" />
      <div className="h-4 bg-primary/10 rounded w-1/3" />
      <div className="h-20 bg-primary/10 rounded mt-4" />
    </div>
  )
}

function ComponentCardSkeleton() {
  return (
    <GlassCard className="p-4 space-y-3 animate-pulse">
      <div className="h-4 bg-primary/10 rounded w-2/3" />
      <div className="h-3 bg-primary/10 rounded w-1/3" />
      <div className="h-12 bg-primary/10 rounded" />
      <div className="h-8 bg-primary/10 rounded w-1/2" />
    </GlassCard>
  )
}

function StatusBar({ message, type = 'info' }: { message: string; type?: 'info' | 'success' | 'error' }) {
  if (!message) return null
  const colorMap = {
    info: 'bg-primary/10 border-primary/30 text-primary',
    success: 'bg-green-500/10 border-green-500/30 text-green-400',
    error: 'bg-destructive/10 border-destructive/30 text-destructive',
  }
  return (
    <div className={`px-3 py-2 text-xs rounded border ${colorMap[type]} flex items-center gap-2`}>
      {type === 'success' && <FiCheck className="w-3 h-3 flex-shrink-0" />}
      {type === 'error' && <FiX className="w-3 h-3 flex-shrink-0" />}
      {type === 'info' && <HiOutlineSparkles className="w-3 h-3 flex-shrink-0" />}
      {message}
    </div>
  )
}

function AgentStatusPanel({ activeAgentId }: { activeAgentId: string | null }) {
  return (
    <GlassCard className="p-3">
      <h4 className="text-[10px] font-mono uppercase tracking-widest text-muted-foreground mb-2">Agents</h4>
      <div className="space-y-1.5">
        {AGENTS_INFO.map((agent) => (
          <div key={agent.id} className="flex items-center gap-2 text-xs group" title={agent.purpose}>
            <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all duration-300 ${activeAgentId === agent.id ? 'bg-primary animate-pulse shadow-sm shadow-primary/50' : 'bg-muted-foreground/40'}`} />
            <span className={`truncate transition-colors duration-200 ${activeAgentId === agent.id ? 'text-primary font-medium' : 'text-muted-foreground'}`}>{agent.name}</span>
            {activeAgentId === agent.id && <span className="text-primary/60 ml-auto text-[10px] flex-shrink-0">Active</span>}
          </div>
        ))}
      </div>
    </GlassCard>
  )
}

// ==================== SECTION: DESIGN STUDIO ====================

function DesignStudio({
  messages, setMessages, currentPrompt, setCurrentPrompt,
  isGenerating, setIsGenerating, currentHtmlCode, setCurrentHtmlCode,
  currentReactCode, setCurrentReactCode, viewportMode, setViewportMode,
  showCodePanel, setShowCodePanel, sessionId,
  showExportModal, setShowExportModal, isExporting, setIsExporting,
  exportData, setExportData, activeAgentId, setActiveAgentId,
  statusMessage, setStatusMessage, saveProject,
}: {
  messages: Message[]
  setMessages: React.Dispatch<React.SetStateAction<Message[]>>
  currentPrompt: string
  setCurrentPrompt: React.Dispatch<React.SetStateAction<string>>
  isGenerating: boolean
  setIsGenerating: React.Dispatch<React.SetStateAction<boolean>>
  currentHtmlCode: string
  setCurrentHtmlCode: React.Dispatch<React.SetStateAction<string>>
  currentReactCode: string
  setCurrentReactCode: React.Dispatch<React.SetStateAction<string>>
  viewportMode: 'desktop' | 'tablet' | 'mobile'
  setViewportMode: React.Dispatch<React.SetStateAction<'desktop' | 'tablet' | 'mobile'>>
  showCodePanel: boolean
  setShowCodePanel: React.Dispatch<React.SetStateAction<boolean>>
  sessionId: string
  showExportModal: boolean
  setShowExportModal: React.Dispatch<React.SetStateAction<boolean>>
  isExporting: boolean
  setIsExporting: React.Dispatch<React.SetStateAction<boolean>>
  exportData: ExportData | null
  setExportData: React.Dispatch<React.SetStateAction<ExportData | null>>
  activeAgentId: string | null
  setActiveAgentId: React.Dispatch<React.SetStateAction<string | null>>
  statusMessage: { text: string; type: 'info' | 'success' | 'error' }
  setStatusMessage: React.Dispatch<React.SetStateAction<{ text: string; type: 'info' | 'success' | 'error' }>>
  saveProject: () => void
}) {
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isGenerating])

  const handleSendPrompt = useCallback(async () => {
    const prompt = currentPrompt.trim()
    if (!prompt || isGenerating) return

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])
    setCurrentPrompt('')
    setIsGenerating(true)
    setActiveAgentId(DESIGN_AGENT_ID)
    setStatusMessage({ text: 'Generating design...', type: 'info' })

    try {
      const result = await callAIAgent(prompt, DESIGN_AGENT_ID, { session_id: sessionId })
      if (result.success) {
        const htmlCode = result.response?.result?.html_code || ''
        const reactCode = result.response?.result?.react_code || ''
        const description = result.response?.result?.description || ''
        const designNotes = result.response?.result?.design_notes || ''

        if (htmlCode) setCurrentHtmlCode(htmlCode)
        if (reactCode) setCurrentReactCode(reactCode)

        const assistantMsg: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: description || 'Design generated successfully.',
          htmlCode,
          reactCode,
          designNotes,
          timestamp: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, assistantMsg])
        setStatusMessage({ text: 'Design generated successfully', type: 'success' })
      } else {
        const errorMsg: Message = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: `Generation failed: ${result.error || 'Unknown error'}`,
          timestamp: new Date().toISOString(),
        }
        setMessages((prev) => [...prev, errorMsg])
        setStatusMessage({ text: result.error || 'Generation failed', type: 'error' })
      }
    } catch {
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'An unexpected error occurred. Please try again.',
        timestamp: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, errorMsg])
      setStatusMessage({ text: 'Unexpected error occurred', type: 'error' })
    } finally {
      setIsGenerating(false)
      setActiveAgentId(null)
    }
  }, [currentPrompt, isGenerating, sessionId, setMessages, setCurrentPrompt, setIsGenerating, setActiveAgentId, setStatusMessage, setCurrentHtmlCode, setCurrentReactCode])

  const handleExport = useCallback(async () => {
    if (!currentHtmlCode || isExporting) return
    setIsExporting(true)
    setActiveAgentId(EXPORT_AGENT_ID)
    setStatusMessage({ text: 'Exporting code...', type: 'info' })

    try {
      const result = await callAIAgent(
        `Export the following code as clean production-ready HTML/CSS and React. Also prepare a Figma-compatible JSON structure. Here is the code:\n\n${currentHtmlCode}`,
        EXPORT_AGENT_ID
      )
      if (result.success) {
        setExportData({
          htmlExport: result.response?.result?.html_export || currentHtmlCode,
          reactExport: result.response?.result?.react_export || currentReactCode,
          figmaStructure: result.response?.result?.figma_structure || '',
          dependencies: result.response?.result?.dependencies || '',
          exportNotes: result.response?.result?.export_notes || '',
        })
        setShowExportModal(true)
        setStatusMessage({ text: 'Export ready', type: 'success' })
      } else {
        setStatusMessage({ text: result.error || 'Export failed', type: 'error' })
      }
    } catch {
      setStatusMessage({ text: 'Export failed unexpectedly', type: 'error' })
    } finally {
      setIsExporting(false)
      setActiveAgentId(null)
    }
  }, [currentHtmlCode, currentReactCode, isExporting, setIsExporting, setActiveAgentId, setStatusMessage, setExportData, setShowExportModal])

  const handleDownload = useCallback((content: string, filename: string) => {
    if (!content) return
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }, [])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendPrompt()
    }
  }, [handleSendPrompt])

  const viewportWidth = viewportMode === 'desktop' ? '100%' : viewportMode === 'tablet' ? '768px' : '375px'

  const defaultPreview = '<html><body style="display:flex;align-items:center;justify-content:center;height:100vh;background:#0d0820;color:#66ffff;font-family:sans-serif;"><div style="text-align:center"><p style="font-size:1.25rem;margin-bottom:0.5rem;">Your design will appear here</p><p style="font-size:0.75rem;color:#5a8a8a;">Describe your UI in the chat panel to generate a preview</p></div></body></html>'

  return (
    <div className="flex flex-1 overflow-hidden h-full">
      {/* Left: Chat Panel */}
      <div className="w-[40%] min-w-[300px] flex flex-col border-r border-border/30 bg-card/20 backdrop-blur-sm">
        <div className="px-4 py-2.5 border-b border-border/30 flex items-center gap-2 bg-card/30">
          <HiOutlineSparkles className="w-4 h-4 text-primary" />
          <span className="text-xs font-mono tracking-wider text-foreground">DESIGN CONVERSATION</span>
          <Badge variant="outline" className="ml-auto text-[10px] border-border/40 text-muted-foreground">{messages.length}</Badge>
        </div>

        <ScrollArea className="flex-1">
          <div className="px-4 py-3">
            {messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-16 h-16 rounded bg-primary/5 border border-primary/15 flex items-center justify-center mb-4">
                  <BiPalette className="w-8 h-8 text-primary/40" />
                </div>
                <p className="text-sm text-foreground/70 mb-1 font-mono tracking-wide">Describe your first design</p>
                <p className="text-xs text-muted-foreground max-w-[260px] leading-relaxed">Type a UI description below and the AI will generate a live preview with HTML and React code.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] rounded px-3 py-2.5 ${msg.role === 'user' ? 'bg-primary/10 border border-primary/20' : 'bg-muted/30 border border-border/15'}`}>
                      <div className="text-sm text-foreground/90">{renderMarkdown(msg.content)}</div>
                      {msg.designNotes && (
                        <div className="mt-2.5 pt-2 border-t border-border/15">
                          <div className="flex items-center gap-1.5 mb-1">
                            <FiEdit2 className="w-3 h-3 text-secondary/70" />
                            <span className="text-[10px] font-mono uppercase tracking-wider text-secondary/70">Design Notes</span>
                          </div>
                          <div className="text-xs text-foreground/60">{renderMarkdown(msg.designNotes)}</div>
                        </div>
                      )}
                      <p className="text-[10px] text-muted-foreground/60 mt-1.5">{formatTimestamp(msg.timestamp)}</p>
                    </div>
                  </div>
                ))}
                {isGenerating && (
                  <div className="flex justify-start">
                    <div className="bg-muted/30 border border-border/15 rounded px-3 py-2">
                      <TypingIndicator />
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="p-3 border-t border-border/30 space-y-2 bg-card/30">
          {statusMessage.text && <StatusBar message={statusMessage.text} type={statusMessage.type} />}
          <div className="relative">
            <Textarea
              placeholder="Describe your design..."
              value={currentPrompt}
              onChange={(e) => setCurrentPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              className="min-h-[80px] max-h-[140px] resize-none pr-20 bg-input/60 border-border/30 text-foreground placeholder:text-muted-foreground/50 font-sans text-sm"
              disabled={isGenerating}
            />
            <div className="absolute bottom-2 right-2 flex items-center gap-2">
              <span className="text-[10px] text-muted-foreground/50 font-mono">{currentPrompt.length}</span>
              <Button
                size="sm"
                onClick={handleSendPrompt}
                disabled={!currentPrompt.trim() || isGenerating}
                className="h-8 w-8 p-0 bg-primary text-primary-foreground hover:bg-primary/80 disabled:opacity-30 shadow-md shadow-primary/20 transition-all duration-200"
              >
                {isGenerating ? <FiRefreshCw className="w-3.5 h-3.5 animate-spin" /> : <FiSend className="w-3.5 h-3.5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Preview Panel */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Toolbar */}
        <div className="px-4 py-2 border-b border-border/30 flex items-center gap-3 bg-card/20 backdrop-blur-sm">
          <div className="flex items-center gap-0.5 bg-muted/30 rounded p-0.5">
            {([{ mode: 'desktop' as const, icon: FiMonitor }, { mode: 'tablet' as const, icon: FiTablet }, { mode: 'mobile' as const, icon: FiSmartphone }]).map(({ mode, icon: Icon }) => (
              <Button key={mode} variant="ghost" size="sm" onClick={() => setViewportMode(mode)} className={`h-7 w-7 p-0 ${viewportMode === mode ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                <Icon className="w-3.5 h-3.5" />
              </Button>
            ))}
          </div>

          <Separator orientation="vertical" className="h-5" />

          <Button variant="ghost" size="sm" onClick={() => setShowCodePanel(!showCodePanel)} className={`h-7 px-2.5 text-xs font-mono ${showCodePanel ? 'text-primary bg-primary/10' : 'text-muted-foreground hover:text-foreground'}`}>
            <FiCode className="w-3.5 h-3.5 mr-1.5" />
            Code
          </Button>

          <div className="ml-auto flex items-center gap-1">
            <Button variant="ghost" size="sm" onClick={handleExport} disabled={!currentHtmlCode || isExporting} className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 font-mono">
              {isExporting ? <FiRefreshCw className="w-3 h-3 mr-1.5 animate-spin" /> : <FiExternalLink className="w-3 h-3 mr-1.5" />}
              Export
            </Button>
            <Button variant="ghost" size="sm" onClick={saveProject} disabled={!currentHtmlCode} className="h-7 px-2.5 text-xs text-muted-foreground hover:text-foreground disabled:opacity-30 font-mono">
              <FiSave className="w-3 h-3 mr-1.5" />
              Save
            </Button>
          </div>
        </div>

        {/* Preview */}
        <div className="flex-1 flex flex-col overflow-hidden bg-muted/5">
          <div className="flex-1 flex items-start justify-center p-4 overflow-auto">
            <div className="bg-white rounded shadow-2xl shadow-primary/5 overflow-hidden transition-all duration-300" style={{ width: viewportWidth, height: viewportMode === 'desktop' ? '100%' : viewportMode === 'tablet' ? '600px' : '667px', maxWidth: '100%' }}>
              {isGenerating ? (
                <PreviewSkeleton />
              ) : (
                <iframe
                  srcDoc={currentHtmlCode || defaultPreview}
                  className="w-full h-full border-0"
                  sandbox="allow-scripts"
                  title="Design Preview"
                />
              )}
            </div>
          </div>

          {/* Code Panel */}
          {showCodePanel && (
            <div className="h-64 border-t border-border/30 bg-card/40 backdrop-blur-sm flex flex-col">
              <Tabs defaultValue="html" className="flex-1 flex flex-col overflow-hidden">
                <div className="px-3 py-1 border-b border-border/20 flex items-center flex-shrink-0">
                  <TabsList className="h-7 bg-muted/20 p-0.5">
                    <TabsTrigger value="html" className="text-[10px] h-6 px-3 font-mono data-[state=active]:bg-primary/15 data-[state=active]:text-primary">HTML</TabsTrigger>
                    <TabsTrigger value="react" className="text-[10px] h-6 px-3 font-mono data-[state=active]:bg-primary/15 data-[state=active]:text-primary">React</TabsTrigger>
                  </TabsList>
                  <Button variant="ghost" size="sm" onClick={() => setShowCodePanel(false)} className="ml-auto h-6 w-6 p-0 text-muted-foreground hover:text-foreground">
                    <FiX className="w-3 h-3" />
                  </Button>
                </div>
                <TabsContent value="html" className="flex-1 overflow-hidden m-0">
                  <CodeBlock code={currentHtmlCode} language="HTML" />
                </TabsContent>
                <TabsContent value="react" className="flex-1 overflow-hidden m-0">
                  <CodeBlock code={currentReactCode} language="React" />
                </TabsContent>
              </Tabs>
            </div>
          )}
        </div>
      </div>

      {/* Export Modal */}
      <Dialog open={showExportModal} onOpenChange={setShowExportModal}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto bg-card border-border/40 text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-mono tracking-wider text-sm">
              <FiExternalLink className="w-4 h-4 text-primary" />
              EXPORT CODE
            </DialogTitle>
          </DialogHeader>
          {exportData && (
            <Tabs defaultValue="html-exp" className="mt-2">
              <TabsList className="bg-muted/20">
                <TabsTrigger value="html-exp" className="text-xs font-mono data-[state=active]:bg-primary/15 data-[state=active]:text-primary">HTML/CSS</TabsTrigger>
                <TabsTrigger value="react-exp" className="text-xs font-mono data-[state=active]:bg-primary/15 data-[state=active]:text-primary">React</TabsTrigger>
                <TabsTrigger value="figma-exp" className="text-xs font-mono data-[state=active]:bg-primary/15 data-[state=active]:text-primary">Figma</TabsTrigger>
                <TabsTrigger value="deps-exp" className="text-xs font-mono data-[state=active]:bg-primary/15 data-[state=active]:text-primary">Deps</TabsTrigger>
              </TabsList>
              <TabsContent value="html-exp" className="mt-3 space-y-2">
                <CodeBlock code={exportData.htmlExport} language="HTML/CSS" />
                <Button size="sm" onClick={() => handleDownload(exportData.htmlExport, 'design.html')} className="bg-primary text-primary-foreground hover:bg-primary/80 font-mono text-xs">
                  <FiDownload className="w-3 h-3 mr-1.5" /> Download HTML
                </Button>
              </TabsContent>
              <TabsContent value="react-exp" className="mt-3 space-y-2">
                <CodeBlock code={exportData.reactExport} language="React" />
                <Button size="sm" onClick={() => handleDownload(exportData.reactExport, 'Component.tsx')} className="bg-primary text-primary-foreground hover:bg-primary/80 font-mono text-xs">
                  <FiDownload className="w-3 h-3 mr-1.5" /> Download React
                </Button>
              </TabsContent>
              <TabsContent value="figma-exp" className="mt-3 space-y-2">
                <CodeBlock code={exportData.figmaStructure} language="JSON" />
                <Button size="sm" onClick={() => handleDownload(exportData.figmaStructure, 'figma-structure.json')} className="bg-primary text-primary-foreground hover:bg-primary/80 font-mono text-xs">
                  <FiDownload className="w-3 h-3 mr-1.5" /> Download JSON
                </Button>
              </TabsContent>
              <TabsContent value="deps-exp" className="mt-3 space-y-4">
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">Dependencies</p>
                  <div className="text-sm bg-muted/20 p-3 rounded font-mono text-foreground/80">{renderMarkdown(exportData.dependencies)}</div>
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1.5">Export Notes</p>
                  <div className="text-sm bg-muted/20 p-3 rounded text-foreground/80">{renderMarkdown(exportData.exportNotes)}</div>
                </div>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ==================== SECTION: COMPONENT LIBRARY ====================

function ComponentLibrary({
  componentSearch, setComponentSearch, selectedCategory, setSelectedCategory,
  suggestedComponents, setSuggestedComponents, isLoadingComponents, setIsLoadingComponents,
  expandedComponent, setExpandedComponent, setActiveAgentId,
  setStatusMessage, statusMessage,
}: {
  componentSearch: string
  setComponentSearch: React.Dispatch<React.SetStateAction<string>>
  selectedCategory: string
  setSelectedCategory: React.Dispatch<React.SetStateAction<string>>
  suggestedComponents: ComponentItem[]
  setSuggestedComponents: React.Dispatch<React.SetStateAction<ComponentItem[]>>
  isLoadingComponents: boolean
  setIsLoadingComponents: React.Dispatch<React.SetStateAction<boolean>>
  expandedComponent: string | null
  setExpandedComponent: React.Dispatch<React.SetStateAction<string | null>>
  setActiveAgentId: React.Dispatch<React.SetStateAction<string | null>>
  setStatusMessage: React.Dispatch<React.SetStateAction<{ text: string; type: 'info' | 'success' | 'error' }>>
  statusMessage: { text: string; type: 'info' | 'success' | 'error' }
}) {
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchComponents = useCallback(async (query: string, category: string) => {
    if (!query.trim() && category === 'All') return
    setIsLoadingComponents(true)
    setActiveAgentId(COMPONENT_AGENT_ID)
    setStatusMessage({ text: 'Searching components...', type: 'info' })

    try {
      const message = category !== 'All'
        ? `Suggest UI components for: ${query || 'general purpose'} in category: ${category}`
        : `Suggest UI components for: ${query}`
      const result = await callAIAgent(message, COMPONENT_AGENT_ID)
      if (result.success) {
        const components = Array.isArray(result.response?.result?.components) ? result.response.result.components : []
        const contextAnalysis = result.response?.result?.context_analysis || ''
        const usageTips = result.response?.result?.usage_tips || ''
        setSuggestedComponents(components)
        setStatusMessage({ text: `Found ${components.length} component${components.length !== 1 ? 's' : ''}${contextAnalysis ? ' - ' + contextAnalysis.slice(0, 80) : ''}`, type: 'success' })
      } else {
        setStatusMessage({ text: result.error || 'Failed to fetch components', type: 'error' })
      }
    } catch {
      setStatusMessage({ text: 'Failed to fetch components', type: 'error' })
    } finally {
      setIsLoadingComponents(false)
      setActiveAgentId(null)
    }
  }, [setIsLoadingComponents, setActiveAgentId, setSuggestedComponents, setStatusMessage])

  const handleSearchChange = useCallback((val: string) => {
    setComponentSearch(val)
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current)
    searchTimeoutRef.current = setTimeout(() => {
      if (val.trim()) fetchComponents(val, selectedCategory)
    }, 500)
  }, [setComponentSearch, selectedCategory, fetchComponents])

  const handleCategoryChange = useCallback((cat: string) => {
    setSelectedCategory(cat)
    if (cat !== 'All' || componentSearch.trim()) {
      fetchComponents(componentSearch, cat)
    }
  }, [setSelectedCategory, componentSearch, fetchComponents])

  const handleInsert = useCallback((snippet: string) => {
    if (!snippet) return
    navigator.clipboard.writeText(snippet).then(() => {
      setStatusMessage({ text: 'Component code copied to clipboard', type: 'success' })
    }).catch(() => {
      setStatusMessage({ text: 'Component snippet ready for insertion', type: 'success' })
    })
  }, [setStatusMessage])

  return (
    <div className="flex-1 p-6">
      <div className="max-w-6xl mx-auto w-full space-y-5">
        <div>
          <h2 className="text-base font-mono tracking-wider text-foreground flex items-center gap-2">
            <VscSymbolComponent className="w-5 h-5 text-primary" />
            COMPONENT LIBRARY
          </h2>
          <p className="text-xs text-muted-foreground mt-1 leading-relaxed">Search and browse reusable UI components. Click to expand code snippets.</p>
        </div>

        <div className="relative">
          <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground/50" />
          <Input
            placeholder="Search components..."
            value={componentSearch}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-10 bg-input/60 border-border/30 text-foreground placeholder:text-muted-foreground/40 font-sans text-sm"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COMPONENT_CATEGORIES.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleCategoryChange(cat)}
              className={`text-[10px] h-7 font-mono tracking-wider ${selectedCategory === cat ? 'bg-primary text-primary-foreground shadow-md shadow-primary/20' : 'border-border/30 text-muted-foreground hover:text-foreground hover:border-primary/30'}`}
            >
              {cat}
            </Button>
          ))}
        </div>

        {statusMessage.text && <StatusBar message={statusMessage.text} type={statusMessage.type} />}

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {isLoadingComponents ? (
            Array.from({ length: 6 }).map((_, i) => <ComponentCardSkeleton key={i} />)
          ) : suggestedComponents.length > 0 ? (
            suggestedComponents.map((comp, idx) => {
              const cardKey = `${comp?.name || 'comp'}-${idx}`
              const isExpanded = expandedComponent === cardKey
              return (
                <GlassCard
                  key={cardKey}
                  className={`p-4 cursor-pointer transition-all duration-300 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 ${isExpanded ? 'border-primary/30 shadow-md shadow-primary/10' : ''}`}
                  onClick={() => setExpandedComponent(isExpanded ? null : cardKey)}
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-sm font-semibold text-foreground truncate flex-1">{comp?.name || 'Unnamed'}</h3>
                    <Badge variant="outline" className="text-[9px] ml-2 border-secondary/30 text-secondary/80 flex-shrink-0">{comp?.category || 'General'}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">{comp?.description || 'No description'}</p>

                  {isExpanded && (
                    <div className="mt-3 space-y-3 border-t border-border/15 pt-3">
                      <div>
                        <p className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-1">HTML Snippet</p>
                        <pre className="text-[10px] font-mono bg-muted/20 p-2 rounded overflow-x-auto whitespace-pre-wrap break-all text-foreground/60 max-h-32">{comp?.html_snippet || 'N/A'}</pre>
                      </div>
                      <div>
                        <p className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground mb-1">React Snippet</p>
                        <pre className="text-[10px] font-mono bg-muted/20 p-2 rounded overflow-x-auto whitespace-pre-wrap break-all text-foreground/60 max-h-32">{comp?.react_snippet || 'N/A'}</pre>
                      </div>
                    </div>
                  )}

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => { e.stopPropagation(); handleInsert(comp?.html_snippet || '') }}
                    className="mt-3 h-7 px-3 text-[10px] text-primary hover:bg-primary/10 w-full justify-center font-mono tracking-wider"
                  >
                    <FiPlus className="w-3 h-3 mr-1" />
                    Insert to Design
                  </Button>
                </GlassCard>
              )
            })
          ) : (
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded bg-primary/5 border border-primary/15 flex items-center justify-center mb-4">
                <VscSymbolComponent className="w-7 h-7 text-primary/30" />
              </div>
              <p className="text-sm text-muted-foreground font-mono">Search or select a category</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Results will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ==================== SECTION: PROJECT HISTORY ====================

function ProjectHistory({
  projects, setProjects, historyView, setHistoryView, onOpenProject,
}: {
  projects: Project[]
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>
  historyView: 'grid' | 'list'
  setHistoryView: React.Dispatch<React.SetStateAction<'grid' | 'list'>>
  onOpenProject: (project: Project) => void
}) {
  const handleDelete = useCallback((projectId: string) => {
    setProjects((prev) => {
      const updated = prev.filter((p) => p.id !== projectId)
      localStorage.setItem('stitchcraft_projects', JSON.stringify(updated))
      return updated
    })
  }, [setProjects])

  const handleDuplicate = useCallback((project: Project) => {
    const dup: Project = {
      ...project,
      id: crypto.randomUUID(),
      name: `${project.name} (Copy)`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    setProjects((prev) => {
      const updated = [...prev, dup]
      localStorage.setItem('stitchcraft_projects', JSON.stringify(updated))
      return updated
    })
  }, [setProjects])

  return (
    <div className="flex-1 p-6">
      <div className="max-w-6xl mx-auto w-full space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-mono tracking-wider text-foreground flex items-center gap-2">
              <FiFolder className="w-5 h-5 text-primary" />
              PROJECT HISTORY
            </h2>
            <p className="text-xs text-muted-foreground mt-1">{projects.length} saved project{projects.length !== 1 ? 's' : ''}</p>
          </div>
          <div className="flex items-center gap-0.5 bg-muted/30 rounded p-0.5">
            <Button variant="ghost" size="sm" onClick={() => setHistoryView('grid')} className={`h-7 w-7 p-0 ${historyView === 'grid' ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}>
              <FiGrid className="w-3.5 h-3.5" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setHistoryView('list')} className={`h-7 w-7 p-0 ${historyView === 'list' ? 'bg-primary/20 text-primary' : 'text-muted-foreground'}`}>
              <FiList className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded bg-primary/5 border border-primary/15 flex items-center justify-center mb-4">
              <FiFolder className="w-8 h-8 text-primary/30" />
            </div>
            <p className="text-sm text-foreground/70 mb-1 font-mono">No saved projects</p>
            <p className="text-xs text-muted-foreground">Generate a design and save it to see it here.</p>
          </div>
        ) : historyView === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {projects.map((proj) => (
              <GlassCard key={proj.id} className="p-4 transition-all duration-300 hover:border-primary/30 hover:shadow-md hover:shadow-primary/5">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-sm font-semibold text-foreground truncate flex-1">{proj.name}</h3>
                  <Badge variant="outline" className="text-[9px] ml-2 border-secondary/30 text-secondary/80">{(proj.versions?.length ?? 0)} ver</Badge>
                </div>

                <div className="h-24 rounded bg-muted/10 border border-border/15 overflow-hidden mb-3">
                  <iframe
                    srcDoc={proj.htmlCode || '<html><body style="background:#0d0820;color:#555;display:flex;align-items:center;justify-content:center;height:100vh;font-size:11px;">Empty</body></html>'}
                    className="w-full h-full border-0 pointer-events-none"
                    sandbox=""
                    title={`Preview ${proj.name}`}
                  />
                </div>

                <div className="flex items-center gap-2 text-[10px] text-muted-foreground mb-3">
                  <FiClock className="w-3 h-3 flex-shrink-0" />
                  <span>{formatRelativeTime(proj.updatedAt)}</span>
                  <span className="ml-auto font-mono text-[9px]">{proj.model}</span>
                </div>

                <div className="flex gap-1">
                  <Button variant="ghost" size="sm" onClick={() => onOpenProject(proj)} className="h-7 px-2 text-[10px] text-primary hover:bg-primary/10 flex-1 font-mono">
                    <FiEye className="w-3 h-3 mr-1" /> Open
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDuplicate(proj)} className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground">
                    <FiCopy className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(proj.id)} className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive">
                    <FiTrash2 className="w-3 h-3" />
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {projects.map((proj) => (
              <GlassCard key={proj.id} className="p-3 flex items-center gap-4 transition-all duration-300 hover:border-primary/30">
                <div className="w-20 h-14 rounded bg-muted/10 border border-border/15 overflow-hidden flex-shrink-0">
                  <iframe
                    srcDoc={proj.htmlCode || '<html><body style="background:#0d0820;"></body></html>'}
                    className="w-full h-full border-0 pointer-events-none"
                    sandbox=""
                    title={`Preview ${proj.name}`}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground truncate">{proj.name}</h3>
                  <div className="flex items-center gap-3 text-[10px] text-muted-foreground mt-1">
                    <span>{formatRelativeTime(proj.updatedAt)}</span>
                    <span className="font-mono">{proj.model}</span>
                    <Badge variant="outline" className="text-[9px] border-secondary/30 text-secondary/80">{(proj.versions?.length ?? 0)} ver</Badge>
                  </div>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <Button variant="ghost" size="sm" onClick={() => onOpenProject(proj)} className="h-7 px-2 text-[10px] text-primary hover:bg-primary/10 font-mono">
                    <FiEye className="w-3 h-3 mr-1" /> Open
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDuplicate(proj)} className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground">
                    <FiCopy className="w-3 h-3" />
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(proj.id)} className="h-7 w-7 p-0 text-muted-foreground hover:text-destructive">
                    <FiTrash2 className="w-3 h-3" />
                  </Button>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ==================== MAIN PAGE ====================

export default function Page() {
  // Navigation
  const [activeSection, setActiveSection] = useState<'studio' | 'library' | 'history'>('studio')
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  // Design Studio
  const [messages, setMessages] = useState<Message[]>([])
  const [currentPrompt, setCurrentPrompt] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentHtmlCode, setCurrentHtmlCode] = useState('')
  const [currentReactCode, setCurrentReactCode] = useState('')
  const [viewportMode, setViewportMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop')
  const [showCodePanel, setShowCodePanel] = useState(false)
  const [sessionId] = useState(() => {
    if (typeof window !== 'undefined') return crypto.randomUUID()
    return 'ssr-fallback'
  })

  // Export
  const [showExportModal, setShowExportModal] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [exportData, setExportData] = useState<ExportData | null>(null)

  // Component Library
  const [componentSearch, setComponentSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [suggestedComponents, setSuggestedComponents] = useState<ComponentItem[]>([])
  const [isLoadingComponents, setIsLoadingComponents] = useState(false)
  const [expandedComponent, setExpandedComponent] = useState<string | null>(null)

  // Project History
  const [projects, setProjects] = useState<Project[]>([])
  const [historyView, setHistoryView] = useState<'grid' | 'list'>('grid')

  // General
  const [selectedModel] = useState('Gemini 2.5 Pro')
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'info' | 'success' | 'error' }>({ text: '', type: 'info' })
  const [sampleDataOn, setSampleDataOn] = useState(false)

  // Load projects from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem('stitchcraft_projects')
      if (stored) {
        const parsed = JSON.parse(stored)
        if (Array.isArray(parsed)) setProjects(parsed)
      }
    } catch {
      // ignore
    }
  }, [])

  // Sample data toggle
  useEffect(() => {
    if (sampleDataOn) {
      setMessages(SAMPLE_MESSAGES)
      setCurrentHtmlCode(SAMPLE_MESSAGES[1]?.htmlCode || '')
      setCurrentReactCode(SAMPLE_MESSAGES[1]?.reactCode || '')
      setSuggestedComponents(SAMPLE_COMPONENTS)
      setProjects((prev) => prev.length === 0 ? SAMPLE_PROJECTS : prev)
    } else {
      setMessages([])
      setCurrentHtmlCode('')
      setCurrentReactCode('')
      setSuggestedComponents([])
    }
  }, [sampleDataOn])

  const saveProject = useCallback(() => {
    if (!currentHtmlCode) return
    const project: Project = {
      id: crypto.randomUUID(),
      name: `Project ${projects.length + 1}`,
      htmlCode: currentHtmlCode,
      reactCode: currentReactCode,
      messages,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      model: selectedModel,
      versions: [{
        id: crypto.randomUUID(),
        htmlCode: currentHtmlCode,
        reactCode: currentReactCode,
        timestamp: new Date().toISOString(),
        prompt: messages.length > 0 ? messages[messages.length - 1]?.content || '' : '',
      }],
    }
    setProjects((prev) => {
      const updated = [...prev, project]
      localStorage.setItem('stitchcraft_projects', JSON.stringify(updated))
      return updated
    })
    setStatusMessage({ text: 'Project saved successfully', type: 'success' })
  }, [currentHtmlCode, currentReactCode, messages, projects.length, selectedModel])

  const handleOpenProject = useCallback((project: Project) => {
    setCurrentHtmlCode(project.htmlCode || '')
    setCurrentReactCode(project.reactCode || '')
    setMessages(Array.isArray(project.messages) ? project.messages : [])
    setActiveSection('studio')
    setStatusMessage({ text: `Opened "${project.name}"`, type: 'success' })
  }, [])

  const navItems = [
    { id: 'studio' as const, label: 'Design Studio', icon: FiLayout },
    { id: 'library' as const, label: 'Components', icon: FiLayers },
    { id: 'history' as const, label: 'History', icon: FiFolder },
  ]

  return (
    <ErrorBoundary>
      <div className="min-h-screen h-screen flex flex-col overflow-hidden" style={{ background: 'linear-gradient(135deg, hsl(260 35% 8%) 0%, hsl(280 30% 10%) 50%, hsl(240 25% 8%) 100%)' }}>
        {/* Top Header */}
        <header className="h-11 flex-shrink-0 border-b border-border/25 flex items-center px-3 backdrop-blur-xl" style={{ background: 'rgba(20, 10, 40, 0.6)' }}>
          <Button variant="ghost" size="sm" onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="h-7 w-7 p-0 mr-2 text-muted-foreground hover:text-foreground">
            {sidebarCollapsed ? <FiChevronRight className="w-3.5 h-3.5" /> : <FiSidebar className="w-3.5 h-3.5" />}
          </Button>

          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-primary/15 border border-primary/25 flex items-center justify-center">
              <HiOutlineSparkles className="w-3 h-3 text-primary" />
            </div>
            <h1 className="text-xs font-mono font-bold tracking-[0.2em] text-foreground" style={{ textShadow: '0 0 20px hsl(180 100% 50% / 0.25)' }}>
              STITCHCRAFT
            </h1>
          </div>

          <Separator orientation="vertical" className="h-4 mx-3 bg-border/25" />

          <nav className="flex items-center gap-0.5">
            {navItems.map((item) => (
              <Button
                key={item.id}
                variant="ghost"
                size="sm"
                onClick={() => setActiveSection(item.id)}
                className={`h-7 px-2.5 text-[10px] font-mono tracking-wider transition-all duration-200 ${activeSection === item.id ? 'bg-primary/10 text-primary border border-primary/25' : 'text-muted-foreground hover:text-foreground border border-transparent'}`}
              >
                <item.icon className="w-3 h-3 mr-1.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </Button>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <Label htmlFor="sample-data" className="text-[9px] font-mono uppercase tracking-widest text-muted-foreground/60 cursor-pointer">
                Sample
              </Label>
              <Switch id="sample-data" checked={sampleDataOn} onCheckedChange={setSampleDataOn} className="scale-75 data-[state=checked]:bg-primary" />
            </div>

            <Separator orientation="vertical" className="h-4 bg-border/25" />

            <Badge variant="outline" className="text-[9px] border-border/30 text-muted-foreground/70 font-mono h-5 px-1.5">
              {selectedModel}
            </Badge>

            <div className="w-6 h-6 rounded bg-secondary/15 border border-secondary/25 flex items-center justify-center">
              <span className="text-[9px] font-bold text-secondary/80 font-mono">SC</span>
            </div>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar */}
          {!sidebarCollapsed && (
            <aside className="w-48 flex-shrink-0 border-r border-border/25 flex flex-col backdrop-blur-xl" style={{ background: 'rgba(20, 10, 40, 0.4)' }}>
              <nav className="flex-1 p-2.5 space-y-0.5">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setActiveSection(item.id)}
                    className={`w-full flex items-center gap-2 px-2.5 py-2 rounded text-xs transition-all duration-200 ${activeSection === item.id ? 'bg-primary/10 text-primary border border-primary/20' : 'text-muted-foreground hover:text-foreground hover:bg-muted/15 border border-transparent'}`}
                  >
                    <item.icon className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="font-mono tracking-wider text-[10px]">{item.label}</span>
                  </button>
                ))}

                <Separator className="my-2 bg-border/20" />

                <button className="w-full flex items-center gap-2 px-2.5 py-2 rounded text-xs text-muted-foreground hover:text-foreground hover:bg-muted/15 transition-all duration-200 border border-transparent">
                  <FiSettings className="w-3.5 h-3.5 flex-shrink-0" />
                  <span className="font-mono tracking-wider text-[10px]">Settings</span>
                </button>
              </nav>

              <div className="p-2.5 space-y-2.5 border-t border-border/15">
                <AgentStatusPanel activeAgentId={activeAgentId} />
                <p className="text-[8px] text-muted-foreground/30 font-mono text-center tracking-widest">STITCHCRAFT v1.0</p>
              </div>
            </aside>
          )}

          {/* Main Content */}
          <main className="flex-1 flex flex-col overflow-hidden">
            {activeSection === 'studio' && (
              <DesignStudio
                messages={messages} setMessages={setMessages}
                currentPrompt={currentPrompt} setCurrentPrompt={setCurrentPrompt}
                isGenerating={isGenerating} setIsGenerating={setIsGenerating}
                currentHtmlCode={currentHtmlCode} setCurrentHtmlCode={setCurrentHtmlCode}
                currentReactCode={currentReactCode} setCurrentReactCode={setCurrentReactCode}
                viewportMode={viewportMode} setViewportMode={setViewportMode}
                showCodePanel={showCodePanel} setShowCodePanel={setShowCodePanel}
                sessionId={sessionId}
                showExportModal={showExportModal} setShowExportModal={setShowExportModal}
                isExporting={isExporting} setIsExporting={setIsExporting}
                exportData={exportData} setExportData={setExportData}
                activeAgentId={activeAgentId} setActiveAgentId={setActiveAgentId}
                statusMessage={statusMessage} setStatusMessage={setStatusMessage}
                saveProject={saveProject}
              />
            )}

            {activeSection === 'library' && (
              <ScrollArea className="flex-1">
                <ComponentLibrary
                  componentSearch={componentSearch} setComponentSearch={setComponentSearch}
                  selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory}
                  suggestedComponents={suggestedComponents} setSuggestedComponents={setSuggestedComponents}
                  isLoadingComponents={isLoadingComponents} setIsLoadingComponents={setIsLoadingComponents}
                  expandedComponent={expandedComponent} setExpandedComponent={setExpandedComponent}
                  setActiveAgentId={setActiveAgentId}
                  statusMessage={statusMessage} setStatusMessage={setStatusMessage}
                />
              </ScrollArea>
            )}

            {activeSection === 'history' && (
              <ScrollArea className="flex-1">
                <ProjectHistory
                  projects={projects} setProjects={setProjects}
                  historyView={historyView} setHistoryView={setHistoryView}
                  onOpenProject={handleOpenProject}
                />
              </ScrollArea>
            )}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  )
}
