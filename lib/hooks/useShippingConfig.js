'use client'

import { useEffect, useState } from 'react'

export function useShippingConfig() {
  const [config, setConfig] = useState({ freeShippingThreshold: 3000, shippingFee: 120 })

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.freeShippingThreshold != null) {
          setConfig({
            freeShippingThreshold: data.freeShippingThreshold,
            shippingFee: data.shippingFee,
          })
        }
      })
      .catch(() => {})
  }, [])

  return config
}
