import { useEffect, useState } from 'react';
import { useLogger } from '../hooks/useLogger';
import { useErrorHandler } from '../hooks/useErrorHandler';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/ui/card';
import { Activity, Folder, Clock, TrendingUp, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import dashboardService from '../services/dashboard.service';

/**
 * Dashboard Page
 * Main dashboard with analytics and recent activity
 */
export default function Dashboard() {
  const { logAction, logError } = useLogger('Dashboard');
  const { handleApiError } = useErrorHandler();
  const [stats, setStats] = useState(null);
  const [recentRuns, setRecentRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      logAction('load_dashboard');

      const [statsResult, runsResult] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getRecentRuns(),
      ]);

      if (statsResult.success) {
        setStats(statsResult.data);
      }

      if (runsResult.success) {
        // Ensure recentRuns is always an array
        setRecentRuns(Array.isArray(runsResult.data) ? runsResult.data : []);
      }
    } catch (error) {
      logError('Failed to load dashboard', error);
      handleApiError(error, { context: { action: 'load_dashboard' } });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold glow-text mb-2">Dashboard</h1>
        <p className="text-muted-foreground">
          Monitor your API testing activity and performance
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Collections</CardTitle>
            <Folder className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalCollections || 0}</div>
            <p className="text-xs text-muted-foreground">
              Organized API collections
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Requests</CardTitle>
            <Activity className="h-4 w-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalRequests || 0}</div>
            <p className="text-xs text-muted-foreground">
              API requests saved
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Runs</CardTitle>
            <Clock className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalRuns || 0}</div>
            <p className="text-xs text-muted-foreground">
              Collection executions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-success" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.successRate || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Test pass rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>Your latest collection runs</CardDescription>
        </CardHeader>
        <CardContent>
          {recentRuns.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No recent activity. Start by running a collection!
            </div>
          ) : (
            <div className="space-y-4">
              {recentRuns.map((run) => (
                <div
                  key={run.id}
                  className="flex items-center justify-between p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-1">
                    <h4 className="font-medium">{run.collectionName}</h4>
                    <p className="text-sm text-muted-foreground">
                      {new Date(run.timestamp).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <div className="text-sm">
                        <span className="text-success">{run.passedTests}</span>
                        {' / '}
                        <span className="text-muted-foreground">{run.totalTests}</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {run.duration}ms
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {run.status === 'passed' ? (
                        <CheckCircle2 className="w-5 h-5 text-success" />
                      ) : (
                        <XCircle className="w-5 h-5 text-destructive" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
