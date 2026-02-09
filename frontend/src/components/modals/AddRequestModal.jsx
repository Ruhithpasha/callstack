import { useState } from 'react';
import { useLogger } from '../../hooks/useLogger';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { X, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

/**
 * AddRequestModal Component
 * Modal for adding a new request to a collection
 */
export default function AddRequestModal({ isOpen, onClose, collectionId, collectionName }) {
  const { logAction } = useLogger('AddRequestModal');
  
  const [name, setName] = useState('');
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('');
  const [headers, setHeaders] = useState([{ key: 'Content-Type', value: 'application/json', enabled: true }]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);

  const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

  const addHeader = () => {
    setHeaders([...headers, { key: '', value: '', enabled: true }]);
  };

  const updateHeader = (index, field, value) => {
    const newHeaders = [...headers];
    newHeaders[index][field] = value;
    setHeaders(newHeaders);
  };

  const removeHeader = (index) => {
    setHeaders(headers.filter((_, i) => i !== index));
  };

  const toggleHeader = (index) => {
    const newHeaders = [...headers];
    newHeaders[index].enabled = !newHeaders[index].enabled;
    setHeaders(newHeaders);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!name.trim()) {
      toast.error('Request name is required');
      return;
    }

    if (!url.trim()) {
      toast.error('URL is required');
      return;
    }

    try {
      setLoading(true);
      logAction('add_request', { collectionId, name, method, url });

      // Convert headers array to object
      const headersObj = {};
      headers.forEach(header => {
        if (header.enabled && header.key) {
          headersObj[header.key] = header.value;
        }
      });

      // Fetch current collection
      const res = await fetch(`http://localhost:5000/api/v1/collections/${collectionId}`);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch collection');
      }

      const collection = data.data;
      const newRequest = {
        name: name.trim(),
        method,
        url: url.trim(),
        headers: headersObj,
        body: body.trim(),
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
        throw new Error(updateData.message || 'Failed to add request');
      }

      toast.success('Request added successfully');
      
      // Reset form
      setName('');
      setMethod('GET');
      setUrl('');
      setHeaders([{ key: 'Content-Type', value: 'application/json', enabled: true }]);
      setBody('');
      
      // Refresh the page to show new request
      window.location.reload();
      
      onClose();
    } catch (error) {
      toast.error(error.message || 'Failed to add request');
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
      <div className="relative w-full max-w-2xl bg-card border border-border rounded-lg shadow-lg p-6 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Add Request</h2>
            <p className="text-sm text-muted-foreground">to {collectionName}</p>
          </div>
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
              Name <span className="text-destructive">*</span>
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

          {/* Method and URL */}
          <div className="flex gap-2">
            <div className="w-32">
              <label htmlFor="method" className="block text-sm font-medium mb-2">
                Method
              </label>
              <select
                id="method"
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full px-4 py-2 rounded-md border border-input bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              >
                {methods.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label htmlFor="url" className="block text-sm font-medium mb-2">
                URL <span className="text-destructive">*</span>
              </label>
              <Input
                id="url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://api.example.com/users/123"
                required
              />
            </div>
          </div>

          {/* Headers */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium">Headers</label>
              <Button type="button" variant="outline" size="sm" onClick={addHeader}>
                <Plus className="w-4 h-4 mr-2" />
                Add Header
              </Button>
            </div>
            <div className="space-y-2">
              {headers.map((header, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <input
                    type="checkbox"
                    checked={header.enabled}
                    onChange={() => toggleHeader(index)}
                    className="w-4 h-4"
                  />
                  <Input
                    placeholder="Key"
                    value={header.key}
                    onChange={(e) => updateHeader(index, 'key', e.target.value)}
                    className="flex-1"
                  />
                  <Input
                    placeholder="Value"
                    value={header.value}
                    onChange={(e) => updateHeader(index, 'value', e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeHeader(index)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Body */}
          {['POST', 'PUT', 'PATCH'].includes(method) && (
            <div>
              <label htmlFor="body" className="block text-sm font-medium mb-2">
                Body
              </label>
              <textarea
                id="body"
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder='{"key": "value"}'
                className="w-full h-32 p-3 rounded-md border border-input bg-input text-foreground font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              />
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
              disabled={loading || !name.trim() || !url.trim()}
            >
              {loading ? 'Adding...' : 'Add Request'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
