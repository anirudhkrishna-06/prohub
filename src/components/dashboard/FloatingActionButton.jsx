import React, { useState } from 'react'
import { Plus } from 'lucide-react'
import AddItemModal from '../items/AddItemModal'

function FloatingActionButton() {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleModalClose = (itemAdded = false) => {
    setIsModalOpen(false)
    if (itemAdded) {
        // Refresh the page to show new items
        console.log('🔄 Refreshing page to show new items')
        setTimeout(() => {
        window.location.reload()
        }, 100)
    }
    }

  // This effect will re-render the component when refreshTrigger changes
  React.useEffect(() => {
    if (refreshTrigger > 0) {
      console.log('🎯 Dashboard refresh triggered')
    }
  }, [refreshTrigger])

  return (
    <>
      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6 z-40">
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-14 h-14 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full shadow-lg hover:shadow-xl flex items-center justify-center text-white transition-all duration-200 transform hover:scale-110"
        >
          <Plus className="w-6 h-6" />
        </button>
      </div>

      {/* Add Item Modal - Pass refresh trigger */}
      <AddItemModal 
        isOpen={isModalOpen} 
        onClose={handleModalClose}
        key={refreshTrigger} // This forces re-render when refreshTrigger changes
      />
    </>
  )
}

export default FloatingActionButton