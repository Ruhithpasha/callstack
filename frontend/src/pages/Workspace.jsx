import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useLogger } from '../hooks/useLogger';
import { useErrorHandler } from '../hooks/useErrorHandler';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  Send,
  Plus,
  Trash2,
  Copy,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  Save
} from 'lucide-react';
import SaveRequestModal from '../components/modals/SaveRequestModal';

// Predefined request templates
const REQUEST_TEMPLATES = {
  signup: {
    name: 'Signup User',
    method: 'POST',
    url: 'http://localhost:5000/api/v1/auth/signup',
    headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    body: JSON.stringify({
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'Test123!'
    }, null, 2)
  },
  login: {
    name: 'Login User',
    method: 'POST',
    url: 'http://localhost:5000/api/v1/auth/login',
    headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    body: JSON.stringify({
      email: 'demo@example.com',
      password: 'Test123!'
    }, null, 2)
  },
  collections: {
    name: 'Get Collections',
    method: 'GET',
    url: 'http://localhost:5000/api/v1/collections',
    headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    body: ''
  },
  'create-collection': {
    name: 'Create Collection',
    method: 'POST',
    url: 'http://localhost:5000/api/v1/collections',
    headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    body: JSON.stringify({
      name: 'My API Tests',
      description: 'Collection of API test requests'
    }, null, 2)
  },
  stats: {
    name: 'Get Dashboard Stats',
    method: 'GET',
    url: 'http://localhost:5000/api/v1/dashboard/stats',
    headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    body: ''
  },
  runs: {
    name: 'Get Recent Runs',
    method: 'GET',
    url: 'http://localhost:5000/api/v1/dashboard/recent-runs?limit=10',
    headers: [{ key: 'Content-Type', value: 'application/json', enabled: true }],
    body: ''
  }
};

/**
 * Workspace Page
 * Main API testing interface with request builder and response viewer
 */
export default function Workspace() {
  const { logAction } = useLogger('Workspace');
  const { handleError } = useErrorHandler();
  const [searchParams, setSearchParams] = useSearchParams();

  // Request state
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('http://localhost:5000/api/v1/collections');
  const [headers, setHeaders] = useState([{ key: 'Content-Type', value: 'application/json', enabled: true }]);
  const [body, setBody] = useState('');
  const [activeTab, setActiveTab] = useState('headers'); // headers, body, tests

  // Response state
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [responseTime, setResponseTime] = useState(null);
  const [showSaveModal, setShowSaveModal] = useState(false);

  const methods = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'HEAD', 'OPTIONS'];

  // Load template or collection request from URL params
  useEffect(() => {
    const templateKey = searchParams.get('template');
    const collectionId = searchParams.get('collection');
    const requestIndex = searchParams.get('request');

    // Load predefined template
    if (templateKey && REQUEST_TEMPLATES[templateKey]) {
      const template = REQUEST_TEMPLATES[templateKey];
      setMethod(template.method);
      setUrl(template.url);
      setHeaders(template.headers);
      setBody(template.body);
      setActiveTab(template.body ? 'body' : 'headers');
      logAction('load_template', { template: template.name });
      // Clear the URL param after loading
      setSearchParams({});
    }
    
    // Load request from collection
    else if (collectionId && requestIndex !== null) {
      // Fetch the collection and load the specific request
      fetch(`http://localhost:5000/api/v1/collections/${collectionId}`)
        .then(res => res.json())
        .then(data => {
          if (data.success && data.data) {
            const collection = data.data;
            const request = collection.requests[parseInt(requestIndex)];
            
            if (request) {
              setMethod(request.method || 'GET');
              setUrl(request.url || '');
              
              // Convert headers Map to array format
              const headersArray = request.headers 
                ? Object.entries(request.headers).map(([key, value]) => ({
                    key,
                    value,
                    enabled: true
                  }))
                : [{ key: 'Content-Type', value: 'application/json', enabled: true }];
              
              setHeaders(headersArray);
              setBody(request.body || '');
              setActiveTab(request.body ? 'body' : 'headers');
              logAction('load_collection_request', { 
                collectionId, 
                requestIndex, 
                requestName: request.name 
              });
            }
          }
          // Clear the URL params after loading
          setSearchParams({});
        })
        .catch(error => {
          handleError(error, { 
            context: { action: 'load_collection_request', collectionId, requestIndex },
            showToast: true 
          });
          setSearchParams({});
        });
    }
  }, [searchParams, setSearchParams, logAction, handleError]);

  const handleSendRequest = async () => {
    try {
      setLoading(true);
      logAction('send_request', { method, url });

      const startTime = performance.now();

      // Build headers object
      const requestHeaders = {};
      headers.forEach(header => {
        if (header.enabled && header.key) {
          requestHeaders[header.key] = header.value;
        }
      });

      // Build fetch options
      const options = {
        method,
        headers: requestHeaders,
      };

      // Add body for methods that support it
      if (['POST', 'PUT', 'PATCH'].includes(method) && body) {
        options.body = body;
      }

      // Send request
      const res = await fetch(url, options);
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);

      // Parse response
      const contentType = res.headers.get('content-type');
      let responseData;
      
      if (contentType?.includes('application/json')) {
        responseData = await res.json();
      } else {
        responseData = await res.text();
      }

      // Get response headers
      const responseHeaders = {};
      res.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      setResponse({
        status: res.status,
        statusText: res.statusText,
        headers: responseHeaders,
        data: responseData,
        size: new Blob([JSON.stringify(responseData)]).size,
      });

      setResponseTime(duration);

      logAction('request_success', { status: res.status, duration });
    } catch (error) {
      logAction('request_error', { error: error.message });
      handleError(error, { 
        context: { action: 'send_request', url },
        showToast: true 
      });
      setResponse({
        error: true,
        message: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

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

  return (
    <>
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold glow-text">API Workspace</h1>
          <p className="text-muted-foreground">Build and test your API requests</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            onClick={() => setShowSaveModal(true)} 
            disabled={!url}
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
          <Button variant="neon" onClick={handleSendRequest} disabled={loading || !url}>
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="w-4 h-4 mr-2" />
                Send
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Request Builder */}
      <Card>
        <CardHeader>
          <CardTitle>Request</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* URL Bar */}
          <div className="flex gap-2">
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="px-4 py-2 rounded-md border border-input bg-input text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {methods.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <Input
              type="url"
              placeholder="https://api.example.com/endpoint"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1"
            />
          </div>

          {/* Tabs */}
          <div className="border-b border-border">
            <div className="flex gap-4">
              {['headers', 'body', 'tests'].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 text-sm font-medium capitalize transition-colors ${
                    activeTab === tab
                      ? 'text-primary border-b-2 border-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="min-h-[200px]">
            {activeTab === 'headers' && (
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
                      variant="ghost"
                      size="sm"
                      onClick={() => removeHeader(index)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={addHeader}>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Header
                </Button>
              </div>
            )}

            {activeTab === 'body' && (
              <div>
                <textarea
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder='{"key": "value"}'
                  className="w-full h-[200px] p-3 rounded-md border border-input bg-input text-foreground font-mono text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                  disabled={!['POST', 'PUT', 'PATCH'].includes(method)}
                />
                {!['POST', 'PUT', 'PATCH'].includes(method) && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Request body is only available for POST, PUT, and PATCH methods
                  </p>
                )}
              </div>
            )}

            {activeTab === 'tests' && (
              <div className="text-center py-8 text-muted-foreground">
                <p>Test assertions coming soon...</p>
                <p className="text-sm mt-2">Add automated tests to validate your API responses</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Response Viewer */}
      {response && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Response</CardTitle>
              {responseTime && (
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span>{responseTime}ms</span>
                  </div>
                  {response.status && (
                    <div className="flex items-center gap-2">
                      {response.status >= 200 && response.status < 300 ? (
                        <CheckCircle2 className="w-4 h-4 text-success" />
                      ) : (
                        <XCircle className="w-4 h-4 text-destructive" />
                      )}
                      <span className={response.status >= 200 && response.status < 300 ? 'text-success' : 'text-destructive'}>
                        {response.status} {response.statusText}
                      </span>
                    </div>
                  )}
                  {response.size && (
                    <span className="text-muted-foreground">{(response.size / 1024).toFixed(2)} KB</span>
                  )}
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {response.error ? (
              <div className="p-4 rounded-md bg-destructive/10 border border-destructive/20 text-destructive">
                <p className="font-medium">Error</p>
                <p className="text-sm mt-1">{response.message}</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Response Body */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium">Body</h4>
                    <Button variant="ghost" size="sm">
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                  <pre className="p-4 rounded-md bg-muted/50 border border-border overflow-x-auto">
                    <code className="text-sm font-mono">
                      {typeof response.data === 'object'
                        ? JSON.stringify(response.data, null, 2)
                        : response.data}
                    </code>
                  </pre>
                </div>

                {/* Response Headers */}
                {response.headers && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Headers</h4>
                    <div className="space-y-1">
                      {Object.entries(response.headers).map(([key, value]) => (
                        <div key={key} className="flex gap-2 text-sm">
                          <span className="font-medium text-primary">{key}:</span>
                          <span className="text-muted-foreground">{value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>

    {/* Save Request Modal */}
    <SaveRequestModal 
      isOpen={showSaveModal}
      onClose={() => setShowSaveModal(false)}
      requestData={{
        method,
        url,
        headers,
        body
      }}
    />
    </>
  );
}
