import Collection from '../models/Collection.model.js';
import Run from '../models/Run.model.js';

/**
 * Dashboard Service
 * Handles dashboard business logic with MongoDB
 */
export const dashboardService = {
  /**
   * Get dashboard statistics
   * @param {string} userId - User ID
   * @returns {Promise<Object>}
   */
  async getStats(userId = null) {
    const query = userId ? { userId } : {};

    // Get counts
    const [totalCollections, totalRuns] = await Promise.all([
      Collection.countDocuments(query),
      Run.countDocuments(query),
    ]);

    // Get total requests across all collections
    const collections = await Collection.find(query).select('requests').lean();
    const totalRequests = collections.reduce(
      (sum, col) => sum + (col.requests?.length || 0),
      0
    );

    // Calculate success rate from completed runs
    const runs = await Run.find({ ...query, status: { $ne: 'running' } })
      .select('passedTests totalTests')
      .lean();

    let successRate = 0;
    if (runs.length > 0) {
      const totalTests = runs.reduce((sum, run) => sum + run.totalTests, 0);
      const passedTests = runs.reduce((sum, run) => sum + run.passedTests, 0);
      successRate = totalTests > 0 ? ((passedTests / totalTests) * 100).toFixed(1) : 0;
    }

    return {
      totalCollections,
      totalRequests,
      totalRuns,
      successRate: parseFloat(successRate),
    };
  },

  /**
   * Get recent test runs
   * @param {number} limit - Number of runs to return
   * @param {string} userId - User ID
   * @returns {Promise<Array>}
   */
  async getRecentRuns(limit = 10, userId = null) {
    const query = userId ? { userId } : {};

    const runs = await Run.find(query)
      .sort({ createdAt: -1 })
      .limit(limit)
      .select('-results -__v')
      .lean();

    return runs.map((run) => ({
      id: run._id,
      collectionName: run.collectionName,
      status: run.status,
      passedTests: run.passedTests,
      failedTests: run.failedTests,
      totalTests: run.totalTests,
      duration: run.duration,
      timestamp: run.completedAt || run.createdAt,
    }));
  },
};

