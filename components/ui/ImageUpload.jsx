'use client'

import Image from 'next/image'
import { useCallback, useRef, useState } from 'react'

const MAX_SIZE = 5 * 1024 * 1024

async function uploadFile(file) {
  const form = new FormData()
  form.append('file', file)
  const res = await fetch('/api/upload', { method: 'POST', body: form })
  const data = await res.json()
  if (!res.ok) throw new Error(data.error || '上傳失敗')
  return data.url
}

function FileItem({ file, status, preview, error, onRemove }) {
  return (
    <div className="relative group flex items-center gap-3 bg-dark3 border border-white/5
                    rounded-xl p-3 overflow-hidden">
      {/* Thumbnail */}
      <div className="relative w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-dark2">
        {preview && (
          <Image src={preview} alt={file.name} fill sizes="48px" className="object-cover" />
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-xs text-[#E8E8F0]/70 truncate">{file.name}</p>
        <p className="font-space text-[10px] text-[#E8E8F0]/30 mt-0.5">
          {(file.size / 1024).toFixed(0)} KB
        </p>
      </div>

      {/* Status */}
      <div className="shrink-0">
        {status === 'uploading' && (
          <span className="w-5 h-5 border-2 border-neon/30 border-t-neon rounded-full animate-spin block" />
        )}
        {status === 'done' && (
          <span className="w-5 h-5 bg-neon/20 text-neon rounded-full flex items-center justify-center text-[10px]">
            ✓
          </span>
        )}
        {status === 'error' && (
          <span className="font-space text-[10px] text-neon2" title={error}>✗</span>
        )}
      </div>

      {/* Progress bar */}
      {status === 'uploading' && (
        <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-dark2">
          <div className="h-full bg-neon animate-pulse w-2/3" />
        </div>
      )}

      {/* Remove button */}
      {status !== 'uploading' && (
        <button
          onClick={() => onRemove()}
          className="absolute top-2 right-2 w-4 h-4 rounded-full bg-white/10
                     text-[#E8E8F0]/40 hover:bg-neon2/20 hover:text-neon2
                     items-center justify-center text-[10px] hidden group-hover:flex
                     transition-colors"
        >
          ✕
        </button>
      )}

      {/* Error tooltip */}
      {status === 'error' && error && (
        <p className="absolute bottom-1 left-3 right-3 font-space text-[9px] text-neon2/70 truncate">
          {error}
        </p>
      )}
    </div>
  )
}

export default function ImageUpload({ onUpload, multiple = false, className = '' }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)
  const [entries, setEntries] = useState([]) // { id, file, preview, status, error, url }

  const processFiles = useCallback(
    async (files) => {
      const list = multiple ? Array.from(files) : [files[0]]

      for (const file of list) {
        if (!file.type.startsWith('image/')) continue
        if (file.size > MAX_SIZE) {
          setEntries((prev) => [
            ...prev,
            { id: crypto.randomUUID(), file, preview: null, status: 'error', error: '超過 5MB 限制' },
          ])
          continue
        }

        const preview = URL.createObjectURL(file)
        const id = crypto.randomUUID()

        setEntries((prev) => [...prev, { id, file, preview, status: 'uploading', error: null }])

        try {
          const url = await uploadFile(file)
          setEntries((prev) =>
            prev.map((e) => (e.id === id ? { ...e, status: 'done', url } : e))
          )
          onUpload?.(url)
        } catch (err) {
          setEntries((prev) =>
            prev.map((e) => (e.id === id ? { ...e, status: 'error', error: err.message } : e))
          )
        }
      }
    },
    [multiple, onUpload]
  )

  const handleDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    processFiles(e.dataTransfer.files)
  }

  const handleChange = (e) => {
    if (e.target.files?.length) processFiles(e.target.files)
    e.target.value = ''
  }

  const removeEntry = (id) => {
    setEntries((prev) => {
      const entry = prev.find((e) => e.id === id)
      if (entry?.preview) URL.revokeObjectURL(entry.preview)
      return prev.filter((e) => e.id !== id)
    })
  }

  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Drop zone */}
      <div
        onClick={() => inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        className={`relative flex flex-col items-center justify-center gap-2 px-6 py-8 rounded-xl
                    border-2 border-dashed cursor-pointer transition-all duration-200 select-none
                    ${dragging
                      ? 'border-neon bg-neon/5 scale-[1.01]'
                      : 'border-white/10 hover:border-white/20 hover:bg-white/2'
                    }`}
      >
        <div className={`text-3xl transition-transform duration-200 ${dragging ? 'scale-110' : ''}`}>
          📷
        </div>
        <p className="text-sm text-[#E8E8F0]/50">
          {dragging ? '放開以上傳' : '拖曳圖片到這裡，或點擊選擇'}
        </p>
        <p className="font-space text-[10px] text-[#E8E8F0]/25">
          {multiple ? '支援多張' : '單張'} · image/* · 最大 5MB
        </p>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={handleChange}
      />

      {/* File list */}
      {entries.length > 0 && (
        <div className="flex flex-col gap-2">
          {entries.map((entry) => (
            <FileItem
              key={entry.id}
              file={entry.file}
              status={entry.status}
              preview={entry.preview}
              error={entry.error}
              onRemove={() => removeEntry(entry.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
