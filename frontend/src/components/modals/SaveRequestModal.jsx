import { useState } from 'react';
import { useCollectionStore } from '../../store/collectionStore';
import { useLogger } from '../../hooks/useLogger';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { X, Plus } from 'lucide-react';
import { toast } from 'sonner';

/**
 * SaveRequestModal Component
 * Modal for saving current workspace request to a collection
 */
export default function SaveRequestModal({ isOpen, onClose, requestData }) {
  const { logAction } = useLogger('SaveRequestModal');
  const { collections, createCollection } = useCollectionStore();
  
  const [name, setName] = useState('');
  const [selectedCollectionId, setSelectedCollectionId] = useState('');
  const [newCollectionName, setNewCollectionName] = useState('');
  const [showNewCollection, setShowNewCollection] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Request name is required');
      return;
    }

    let collectionId = selectedCollectionId;

    try {
      setLoading(true);

      // Create new collection if needed
      if (showNewCollection) {
        if (!newCollectionName.trim()) {
          toast.error('Collection name is required');
          return;
        }
        
        const newCollection = await createCollection({ 
          name: newCollectionName.trim(), 
          description: '' 
        });
        collectionId = newCollection._id;
      } else if (!collectionId) {
        toast.error('Please select a collection');
        return;
      }

      logAction('save_request', { collectionId, name });

      // Fetch current collection
      const res = await fetch(`http://localhost:5000/api/v1/collections/${collectionId}`);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch collection');
      }

      const collection = data.data;
      
      // Convert headers array to object
      const headersObj = {};
      requestData.headers.forEach(header => {
        if (header.enabled && header.key) {
          headersObj[header.key] = header.value;
        }
      });

      const newRequest = {
        name: name.trim(),
        method: requestData.method,
        url: requestData.url,
        headers: headersObj,
        body: requestData.body,
        order: collection.requests?.length || 0
      };

      // Update collection with new request
      const updateRes = await fetch(`http://localhost:5000/api/v1/collections/${collectionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          requests: [...(collection.requests || []), newRequest]
        })
      });

      const updateData = await updateRes.json();

      if (!updateData.success) {
        throw new Error(updateData.message || 'Failed to save request');
      }

      toast.success('Request saved successfully');
      
      // Reset form
      setName('');
      setSelectedCollectionId('');
      setNewCollectionName('');
      setShowNewCollection(false);
      
      // Refresh the page to show new request
      window.location.reload();
      
      onClose();
    } catch (error) {
      toast.error(error.message || 'Failed to save request');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md bg-card border border-border rounded-lg shadow-lg p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Save Request</h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-accent transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Request Name */}
          <div>
            <label htmlFor="req-name" className="block text-sm font-medium mb-2">
              Request Name <span className="text-destructive">*</span>
            </label>
            <Input
              id="req-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Get User Profile"
              required
              autoFocus
            />
          </div>

          {/* Collection Selection */}
          {!showNewCollection ? (
            <div>
              <label htmlFor="collection" className="block text-sm font-medium mb-2">
                Collection <span className="text-destructive">*</span>
              </label>
              <select
                id="collection"
                value={selectedCollectionId}
                onChange={(e) => setSelectedCollectionId(e.target.value)}
                className="w-full px-4 py-2 rounded-md border border-input bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                required={!showNewCollection}
              >
                <option value="">Select a collection</option>
                {collections.map((collection) => (
                  <option key={collection._id} value={collection._id}>
                    {collection.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowNewCollection(true)}
                className="mt-2 text-sm text-primary hover:underline flex items-center gap-1"
              >
                <Plus className="w-3 h-3" />
                Create new collection
              </button>
            </div>
          ) : (
            <div>
              <label htmlFor="new-collection" className="block text-sm font-medium mb-2">
                New Collection Name <span className="text-destructive">*</span>
              </label>
              <Input
                id="new-collection"
                type="text"
                value={newCollectionName}
                onChange={(e) => setNewCollectionName(e.target.value)}
                placeholder="My API Collection"
                required={showNewCollection}
              />
              <button
                type="button"
                onClick={() => {
                  setShowNewCollection(false);
                  setNewCollectionName('');
                }}
                className="mt-2 text-sm text-muted-foreground hover:underline"
              >
                Use existing collection
              </button>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="neon"
              disabled={loading || !name.trim()}
            >
              {loading ? 'Saving...' : 'Save'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
