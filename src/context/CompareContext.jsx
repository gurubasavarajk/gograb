import { createContext, useContext, useState, useEffect } from 'react'
import toast from 'react-hot-toast'

const CompareContext = createContext(null)

export function CompareProvider({ children }) {
  const [compareList, setCompareList] = useState([])
  const [isOpen, setIsOpen] = useState(false)

  // Load from session or local
  useEffect(() => {
    try {
      const saved = localStorage.getItem('gograb_compare_list')
      if (saved) setCompareList(JSON.parse(saved))
    } catch {}
  }, [])

  const saveList = (list) => {
    setCompareList(list)
    try {
      localStorage.setItem('gograb_compare_list', JSON.stringify(list))
    } catch {}
  }

  const addToCompare = (product) => {
    if (compareList.some((p) => p.id === product.id)) {
      toast('Item already in comparison list')
      setIsOpen(true)
      return
    }
    if (compareList.length >= 3) {
      toast.error('You can compare a maximum of 3 products at a time.')
      setIsOpen(true)
      return
    }
    const updated = [...compareList, product]
    saveList(updated)
    toast.success(`Added ${product.name.slice(0, 20)}... to compare`)
    setIsOpen(true)
  }

  const removeFromCompare = (productId) => {
    const updated = compareList.filter((p) => p.id !== productId)
    saveList(updated)
  }

  const clearCompare = () => {
    saveList([])
    setIsOpen(false)
  }

  return (
    <CompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isOpen,
        setIsOpen,
        isInCompare: (id) => compareList.some((p) => p.id === id),
      }}
    >
      {children}
    </CompareContext.Provider>
  )
}

export function useCompare() {
  const context = useContext(CompareContext)
  if (!context) throw new Error('useCompare must be used within CompareProvider')
  return context
}
