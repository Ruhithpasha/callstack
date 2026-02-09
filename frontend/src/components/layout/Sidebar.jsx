import { Link, useLocation } from 'react-router-dom';
import { useCollectionStore } from '../../store/collectionStore';
import { useLogger } from '../../hooks/useLogger';
import { 
  Folder, 
  FolderOpen, 
  FileText, 
  ChevronRight, 
  ChevronDown,
  Plus,
  Clock,
  Trash2
} from 'lucide-react';
import { useState, useEffect } from 'react';
import CreateCollectionModal from '../modals/CreateCollectionModal';
import AddRequestModal from '../modals/AddRequestModal';
import ConfirmDialog from '../ui/ConfirmDialog';
import { toast } from 'sonner';

/**
 * Sidebar Component
 * Collapsible sidebar with collections and recent requests
 */
export default function Sidebar({ isOpen, onToggle }) {
  const { logAction, logError } = useLogger('Sidebar');
  const location = useLocation();
  const { collections, fetchCollections, loading, error } = useCollectionStore();
  const [expandedCollections, setExpandedCollections] = useState(new Set());
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAddRequestModal, setShowAddRequestModal] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ isOpen: false, title: '', message: '', onConfirm: null });

  useEffect(() => {
    fetchCollections().catch((err) => {
      logError('Failed to fetch collections', err);
    });
  }, [fetchCollections, logError]);

  const toggleCollection = (collectionId) => {
    const newExpanded = new Set(expandedCollections);
    if (newExpanded.has(collectionId)) {
      newExpanded.delete(collectionId);
    } else {
      newExpanded.add(collectionId);
    }
    setExpandedCollections(newExpanded);
    logAction('toggle_collection', { collectionId, expanded: !expandedCollections.has(collectionId) });
  };

  const handleDeleteCollection = async (collectionId) => {
    try {
      logAction('delete_collection', { collectionId });
      
      const response = await fetch(`http://localhost:5000/api/v1/collections/${collectionId}`, {
        method: 'DELETE'
      });

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to delete collection');
      }

      // Refresh collections
      await fetchCollections();
      
      toast.success('Collection deleted successfully');
    } catch (error) {
      logError('Failed to delete collection', error);
      toast.error(error.message || 'Failed to delete collection');
    }
  };

  const handleDeleteRequest = async (collectionId, requestIndex) => {
    try {
      logAction('delete_request', { collectionId, requestIndex });

      // Fetch current collection
      const res = await fetch(`http://localhost:5000/api/v1/collections/${collectionId}`);
      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to fetch collection');
      }

      const collection = data.data;
      const updatedRequests = collection.requests.filter((_, index) => index !== requestIndex);

      // Update collection without the deleted request
      const updateRes = await fetch(`http://localhost:5000/api/v1/collections/${collectionId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          requests: updatedRequests
        })
      });

      const updateData = await updateRes.json();

      if (!updateData.success) {
        throw new Error(updateData.message || 'Failed to delete request');
      }

      // Refresh collections
      await fetchCollections();
      
      toast.success('Request deleted successfully');
    } catch (error) {
      logError('Failed to delete request', error);
      toast.error(error.message || 'Failed to delete request');
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <>
    <aside className="w-64 border-r border-border bg-card/50 backdrop-blur h-[calc(100vh-4rem)] overflow-y-auto">
      <div className="p-4 space-y-6">
        {/* Collections Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Folder className="w-4 h-4 text-primary" />
              Collections
            </h2>
            <button
              onClick={() => {
                logAction('create_collection_click');
                setShowCreateModal(true);
              }}
              className="p-1 rounded hover:bg-accent transition-colors"
              title="New Collection"
            >
              <Plus className="w-4 h-4 text-primary" />
            </button>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-8 bg-muted/50 rounded animate-pulse" />
              ))}
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="text-sm text-destructive p-2 bg-destructive/10 rounded border border-destructive/30">
              Failed to load collections
            </div>
          )}

          {/* Collections List */}
          {!loading && !error && collections.length === 0 && (
            <div className="text-sm text-muted-foreground text-center py-4">
              No collections yet
            </div>
          )}

          {!loading && !error && collections.length > 0 && (
            <div className="space-y-1">
              {collections.map((collection) => (
                <div key={collection._id}>
                  {/* Collection Item */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleCollection(collection._id)}
                      className="flex-1 flex items-center gap-2 px-2 py-1.5 rounded text-sm hover:bg-accent transition-colors group"
                    >
                      {expandedCollections.has(collection._id) ? (
                        <ChevronDown className="w-3 h-3 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-3 h-3 text-muted-foreground" />
                      )}
                      {expandedCollections.has(collection._id) ? (
                        <FolderOpen className="w-4 h-4 text-primary" />
                      ) : (
                        <Folder className="w-4 h-4 text-muted-foreground group-hover:text-primary" />
                      )}
                      <span className="flex-1 text-left truncate text-foreground">
                        {collection.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {collection.requests?.length || 0}
                      </span>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCollection(collection);
                        setShowAddRequestModal(true);
                        logAction('add_request_click', { collectionId: collection._id });
                      }}
                      className="p-1 rounded hover:bg-accent transition-colors"
                      title="Add Request"
                    >
                      <Plus className="w-3 h-3 text-primary" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDialog({
                          isOpen: true,
                          title: 'Delete Collection',
                          message: `Are you sure you want to delete "${collection.name}"? This will also delete all requests in this collection.`,
                          onConfirm: () => handleDeleteCollection(collection._id)
                        });
                      }}
                      className="p-1 rounded hover:bg-destructive/20 transition-colors"
                      title="Delete Collection"
                    >
                      <Trash2 className="w-3 h-3 text-destructive" />
                    </button>
                  </div>

                  {/* Requests in Collection */}
                  {expandedCollections.has(collection._id) && collection.requests && (
                    <div className="ml-6 mt-1 space-y-0.5">
                      {collection.requests.map((request, index) => (
                        <div key={request._id || index} className="flex items-center gap-1 group/request">
                          <Link
                            to={`/workspace?collection=${collection._id}&request=${index}`}
                            onClick={() => logAction('open_request', { 
                              requestId: request._id, 
                              collectionId: collection._id,
                              requestName: request.name 
                            })}
                            className="flex-1 flex items-center gap-2 px-2 py-1 rounded text-sm hover:bg-accent transition-colors"
                          >
                            <FileText className="w-3 h-3 text-muted-foreground group-hover/request:text-primary" />
                            <span className="flex-1 truncate text-muted-foreground group-hover/request:text-foreground">
                              {request.name}
                            </span>
                            <span className={`text-xs px-1.5 py-0.5 rounded ${
                              request.method === 'GET' ? 'bg-success/20 text-success' :
                              request.method === 'POST' ? 'bg-primary/20 text-primary' :
                              request.method === 'PUT' ? 'bg-warning/20 text-warning' :
                              request.method === 'DELETE' ? 'bg-destructive/20 text-destructive' :
                              'bg-muted text-muted-foreground'
                            }`}>
                              {request.method}
                            </span>
                          </Link>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmDialog({
                                isOpen: true,
                                title: 'Delete Request',
                                message: `Are you sure you want to delete "${request.name}"?`,
                                onConfirm: () => handleDeleteRequest(collection._id, index)
                              });
                            }}
                            className="p-1 rounded hover:bg-destructive/20 transition-colors opacity-0 group-hover/request:opacity-100"
                            title="Delete Request"
                          >
                            <Trash2 className="w-3 h-3 text-destructive" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Requests Section */}
        <div>
          <h2 className="text-sm font-semibold text-foreground flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-accent" />
            Recent
          </h2>
          <div className="space-y-0.5">
            {/* Placeholder for recent requests */}
            <div className="text-sm text-muted-foreground text-center py-2">
              No recent requests
            </div>
          </div>
        </div>
      </div>
    </aside>

    {/* Create Collection Modal */}
    <CreateCollectionModal 
      isOpen={showCreateModal}
      onClose={() => setShowCreateModal(false)}
    />

    {/* Add Request Modal */}
    <AddRequestModal 
      isOpen={showAddRequestModal}
      onClose={() => {
        setShowAddRequestModal(false);
        setSelectedCollection(null);
      }}
      collectionId={selectedCollection?._id}
      collectionName={selectedCollection?.name}
    />

    {/* Confirm Dialog */}
    <ConfirmDialog
      isOpen={confirmDialog.isOpen}
      onClose={() => setConfirmDialog({ ...confirmDialog, isOpen: false })}
      onConfirm={confirmDialog.onConfirm}
      title={confirmDialog.title}
      message={confirmDialog.message}
    />
    </>
  );
}
