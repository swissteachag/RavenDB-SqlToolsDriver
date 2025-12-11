import { IBaseQueries, ContextValue, NSDatabase } from '@sqltools/types';

export const fetchDatabases = () => {
  return '__DATABASE__';
};

export const fetchCollections = () => {
  return '__COLLECTIONS__';
};

export const fetchIndexes = () => {
  return '__INDEXES__';
};

export const fetchColumns = (parent: any) => {
  return `__COLUMNS__:${parent?.label || ''}`;
};

export const searchTables = (search: any) => {
  return `__SEARCH_COLLECTIONS__:${search?.search || search}`;
};

export const searchColumns = (params: any) => {
  return `__SEARCH_COLUMNS__:${params?.search || ''}:${params?.tables?.[0]?.label || ''}`;
};

export const describeTable = (params: any) => {
  // Describe table does the same as fetch records in RavenDB
  return fetchRecords(params);
};

export const fetchRecords = (params: any) => {
  const table = params?.table || params;
  const collectionName = table?.label || table?.tableName || table?.name || '';
  const isIndex = table?.isView === true || table?.type === 'connection.view';
  
  if (!collectionName) {
    console.error('fetchRecords called with invalid params:', params);
    return 'from Users';
  }
  
  // For indexes, query using index syntax
  if (isIndex) {
    return `from index "${collectionName}"`;
  }
  
  // For collections, use regular from syntax
  return `from "${collectionName}"`;
};

export const countRecords = (params: any) => {
  const table = params?.table || params;
  const collectionName = table?.label || table?.tableName || table?.name || '';
  if (!collectionName) {
    return 'from Users';
  }
  return `from "${collectionName}"`;
};

export const fetchTables = () => {
  return '__COLLECTIONS__';
};

// RavenDB specific queries
export const fetchDocuments = (collection: string, limit: number = 100) => {
  return `from ${collection} limit 0, ${limit}`;
};

export const fetchIndexDefinition = (indexName: string) => {
  return `__INDEX_DEFINITION__:${indexName}`;
};

export const fetchCollectionStats = (collection: string) => {
  return `__COLLECTION_STATS__:${collection}`;
};
