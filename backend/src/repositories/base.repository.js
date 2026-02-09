/**
 * Base Repository Pattern
 * Provides common CRUD operations for all models
 */
export class BaseRepository {
  constructor(model) {
    this.model = model;
  }

  async findById(id) {
    return this.model.findById(id);
  }

  async findOne(query) {
    return this.model.findOne(query);
  }

  async find(query = {}, options = {}) {
    const { sort = { createdAt: -1 }, skip = 0, limit = 50, select } = options;
    
    let queryBuilder = this.model.find(query);
    
    if (select) queryBuilder = queryBuilder.select(select);
    queryBuilder = queryBuilder.sort(sort).skip(skip).limit(limit);
    
    return queryBuilder;
  }

  async findWithPagination(query = {}, options = {}) {
    const { page = 1, limit = 20, sort = { createdAt: -1 }, select } = options;
    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.find(query, { sort, skip, limit, select }),
      this.model.countDocuments(query),
    ]);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async create(data) {
    return this.model.create(data);
  }

  async createMany(dataArray) {
    return this.model.insertMany(dataArray);
  }

  async updateById(id, data) {
    return this.model.findByIdAndUpdate(id, data, { 
      new: true, 
      runValidators: true 
    });
  }

  async updateOne(query, data) {
    return this.model.findOneAndUpdate(query, data, { 
      new: true, 
      runValidators: true 
    });
  }

  async deleteById(id) {
    return this.model.findByIdAndDelete(id);
  }

  async deleteOne(query) {
    return this.model.findOneAndDelete(query);
  }

  async deleteMany(query) {
    return this.model.deleteMany(query);
  }

  async count(query = {}) {
    return this.model.countDocuments(query);
  }

  async exists(query) {
    return this.model.exists(query);
  }
}
