import React from 'react';
import { X } from 'lucide-react';
import AddItemModal from './AddItemModal';
import { useNavigate } from 'react-router-dom';

function AddTaskScreen() {
  const navigate = useNavigate();
  const [itemAdded, setItemAdded] = React.useState(false);

  const handleClose = (wasItemAdded) => {
    if (wasItemAdded) {
      // Navigate to dashboard with a slight delay
      setTimeout(() => {
        navigate('/');
      }, 100);
    } else {
      // If cancelled or closed, just go back
      navigate('/');
    }
  };

  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto animate-fadeIn">
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-sm font-semibold text-gray-900">Add New Item</h1>
            </div>
            <button
              onClick={() => navigate('/')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
          <AddItemModal 
            isOpen={true}
            onClose={handleClose}
            fullScreenMode={true}
          />
        

        {/* Recent Items Preview */}
        
  
    </div>
  );
}

export default AddTaskScreen;