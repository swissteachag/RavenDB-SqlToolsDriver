import AbstractDriver from '@sqltools/base-driver';
import * as Queries from './queries';
import { IConnectionDriver, MConnectionExplorer, NSDatabase, ContextValue, Arg0 } from '@sqltools/types';
import { DocumentStore, IDocumentStore } from 'ravendb';

type RavenDBConnectionOptions = {
  urls: string[];
  database: string;
  certificatePath?: string;
  certificatePassword?: string;
  useOptimisticConcurrency?: boolean;
};

export default class RavenDBDriver extends AbstractDriver<DocumentStore, RavenDBConnectionOptions> implements IConnectionDriver {
  public readonly deps: typeof AbstractDriver.prototype['deps'] = [];

  queries = Queries as any;

  public async showRecords(table: any, opt: any = {}): Promise<NSDatabase.IResult[]> {
    console.log('showRecords called with:', { table, opt });
    const query = this.queries.fetchRecords(table);
    console.log('Generated query:', query);
    const result = await this.query(query, opt);
    console.log('Query result:', result);
    return result;
  }

  public async describeTable(table: any, opt: any = {}): Promise<NSDatabase.IResult[]> {
    // Redirect to showRecords since they do the same thing
    return this.showRecords(table, opt);
  }

  public async open() {
    if (this.connection) {
      return this.connection;
    }

    try {
      const urls = this.credentials.urls || [this.credentials.server || 'http://localhost:8080'];
      const database = this.credentials.database;

      if (!database) {
        throw new Error('Database name is required');
      }

      let authOptions: any = undefined;

      // If certificate path is provided, load it
      if (this.credentials.certificatePath) {
        const fs = require('fs');
        const path = require('path');
        
        // Check if path exists
        if (!fs.existsSync(this.credentials.certificatePath)) {
          throw new Error(`Certificate file not found: ${this.credentials.certificatePath}`);
        }
        
        // Check if it's a file, not a directory
        const stats = fs.statSync(this.credentials.certificatePath);
        if (stats.isDirectory()) {
          throw new Error(`Certificate path is a directory, not a file. Please specify the full path to the .pfx file (e.g., ${path.join(this.credentials.certificatePath, 'certificate.pfx')})`);
        }
        
        const certBuffer = fs.readFileSync(this.credentials.certificatePath);
        
        // Configure authentication options with certificate
        authOptions = {
          certificate: certBuffer,
          type: 'pfx'
        };
        
        if (this.credentials.certificatePassword) {
          authOptions.password = this.credentials.certificatePassword;
        }
      }

      // Create and initialize the document store
      const store = authOptions 
        ? new DocumentStore(urls, database, authOptions)
        : new DocumentStore(urls, database);

      if (this.credentials.useOptimisticConcurrency) {
        store.conventions.useOptimisticConcurrency = true;
      }

      // Disable certificate validation for development (if using self-signed certs)
      if (process.env.NODE_TLS_REJECT_UNAUTHORIZED !== '0') {
        // Only for secure connections without proper cert
      }

      store.initialize();

      this.connection = Promise.resolve(store);
      return this.connection;
    } catch (error: any) {
      throw new Error(`Failed to connect to RavenDB: ${error.message}`);
    }
  }

  public async close() {
    if (!this.connection) return Promise.resolve();

    const store = await this.connection;
    store.dispose();
    this.connection = null as any;
  }

  public async query(queryString: string, opt: any = {}): Promise<NSDatabase.IResult[]> {
    const store = await this.open();
    const session = store.openSession();

    try {
      let results: any[] = [];

      // Handle special internal queries - these return tree items directly
      if (queryString.startsWith('__')) {
        results = await this.handleSpecialQuery(queryString, store, session);
        session.dispose();
        // Return tree items directly without formatting
        return [
          {
            connId: this.getId(),
            cols: [],
            messages: [{ date: new Date(), message: `Retrieved ${results.length} items` }],
            results: results,
            query: queryString,
            requestId: opt.requestId,
            resultId: this.generateId(),
            total: results.length,
            pageSize: results.length
          }
        ];
      }
      // Check if this is a raw RQL query or a collection query
      else if (queryString.trim().toLowerCase().startsWith('from')) {
        // Execute RQL query
        const queryResult = await session.advanced.rawQuery(queryString).all();
        results = queryResult;
      } else if (queryString.trim().toLowerCase().startsWith('select')) {
        // Handle legacy SQL-style queries - convert to RQL
        const rqlQuery = this.convertSqlToRql(queryString);
        const queryResult = await session.advanced.rawQuery(rqlQuery).all();
        results = queryResult;
      } else {
        // Treat as collection name
        const collectionName = queryString.trim();
        const queryResult = await session.query({ collection: collectionName }).all();
        results = queryResult;
      }

      // Format results for actual data queries
      const columns = this.getColumnsFromResults(results);
      const rows = results.map(doc => {
        const row: any = {};
        columns.forEach(col => {
          row[col.label] = this.getNestedValue(doc, col.label);
        });
        return row;
      });

      session.dispose();
      
      return [
        {
          connId: this.getId(),
          cols: columns.map(c => c.label),
          messages: [{ date: new Date(), message: `Query returned ${results.length} documents` }],
          results: rows,
          query: queryString,
          requestId: opt.requestId,
          resultId: this.generateId(),
          total: results.length,
          pageSize: results.length
        }
      ];
    } catch (err: any) {
      session.dispose();
      // Return error result with proper format
      return [
        {
          connId: this.getId(),
          cols: [],
          messages: [{ date: new Date(), message: `Error: ${err.message}` }],
          results: [],
          query: queryString,
          requestId: opt.requestId,
          resultId: this.generateId(),
          total: 0,
          pageSize: 0,
          error: err
        }
      ];
    }
  }

  private convertSqlToRql(sqlQuery: string): string {
    // Basic SQL to RQL conversion
    // This is a simplified converter - you may want to enhance it
    const match = sqlQuery.match(/SELECT\s+\*\s+FROM\s+(\w+)/i);
    if (match) {
      return `from ${match[1]}`;
    }
    return sqlQuery;
  }

  private getColumnsFromResults(results: any[]): NSDatabase.IColumn[] {
    if (results.length === 0) {
      return [];
    }

    const columns = new Set<string>();
    results.forEach(doc => {
      this.extractColumns(doc, '', columns);
    });

    return Array.from(columns).map(col => ({
      label: col,
      type: ContextValue.COLUMN,
      dataType: 'string',
      schema: '',
      database: this.credentials.database || '',
      table: '',
      isNullable: true,
      isPk: col === '@metadata.@id',
      isFk: false,
      size: undefined
    } as NSDatabase.IColumn));
  }

  private extractColumns(obj: any, prefix: string, columns: Set<string>, depth: number = 0) {
    if (depth > 2 || obj === null || obj === undefined) return;

    if (typeof obj === 'object' && !Array.isArray(obj)) {
      Object.keys(obj).forEach(key => {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        
        if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key])) {
          this.extractColumns(obj[key], fullKey, columns, depth + 1);
        } else {
          columns.add(fullKey);
        }
      });
    } else {
      columns.add(prefix);
    }
  }

  private getNestedValue(obj: any, path: string): any {
    const keys = path.split('.');
    let value = obj;
    
    for (const key of keys) {
      if (value && typeof value === 'object') {
        value = value[key];
      } else {
        return null;
      }
    }

    if (typeof value === 'object' && value !== null) {
      return JSON.stringify(value);
    }
    
    return value;
  }

  public async testConnection() {
    try {
      const store = await this.open();
      
      // Simple test: try to open a session and query for any document
      const session = store.openSession();
      
      try {
        // Just try to execute a simple query to verify connection
        await session.query({ collection: '@all_docs' }).take(1).all();
        session.dispose();
      } catch (error: any) {
        session.dispose();
        // If that fails, provide more helpful error message
        if (error.message && error.message.includes('fetch failed')) {
          throw new Error(`Cannot connect to RavenDB at ${this.credentials.server || 'http://localhost:8080'}. Please verify:\n1. RavenDB server is running\n2. Database "${this.credentials.database}" exists\n3. The server URL is correct`);
        }
        throw error;
      }

      await this.close();
    } catch (error: any) {
      throw new Error(`Connection test failed: ${error.message}`);
    }
  }

  public async getChildrenForItem({ item, parent }: Arg0<IConnectionDriver['getChildrenForItem']>) {
    switch (item.type) {
      case ContextValue.CONNECTION:
      case ContextValue.CONNECTED_CONNECTION:
        return this.executeQuery('__DATABASE__' as any);
      
      case ContextValue.DATABASE:
        return [
          { 
            label: 'Collections', 
            type: ContextValue.RESOURCE_GROUP, 
            iconId: 'folder',
            childType: ContextValue.TABLE 
          },
          { 
            label: 'Indexes', 
            type: ContextValue.RESOURCE_GROUP, 
            iconId: 'folder',
            childType: ContextValue.VIEW 
          }
        ];
      
      case ContextValue.RESOURCE_GROUP:
        return this.getChildrenForGroup(item);
      
      case ContextValue.TABLE:
        // Collections can have columns as children
        return this.executeQuery(`__COLUMNS__:${item.label}` as any);
      
      case ContextValue.VIEW:
      case ContextValue.COLUMN:
        // Indexes and columns don't have children
        return [];
      
      default:
        return [];
    }
  }

  private async getChildrenForGroup(item: any) {
    if (item.childType === ContextValue.TABLE) {
      // Fetch collections
      return this.executeQuery('__COLLECTIONS__' as any);
    } else if (item.childType === ContextValue.VIEW) {
      // Fetch indexes
      return this.executeQuery('__INDEXES__' as any);
    }
    return [];
  }

  public async searchItems(itemType: ContextValue, search: string, extraParams: any = {}): Promise<NSDatabase.SearchableItem[]> {
    switch (itemType) {
      case ContextValue.TABLE:
        return this.executeQuery(`__SEARCH_COLLECTIONS__:${search}` as any);
      case ContextValue.COLUMN:
        return this.executeQuery(`__SEARCH_COLUMNS__:${search}:${extraParams.tables?.[0]?.label || ''}` as any);
    }
    return [];
  }

  // Helper method to execute queries and return results
  private async executeQuery(query: any): Promise<any[]> {
    const results = await this.query(query);
    return results[0]?.results || [];
  }

  public async getStaticCompletions(): Promise<any> {
    return {
      functions: [
        'count()',
        'sum()',
        'max()',
        'min()',
        'avg()',
        'distinct()',
        'group by',
        'order by',
        'where',
        'select',
        'load',
        'include'
      ],
      keywords: [
        'FROM',
        'WHERE',
        'ORDER BY',
        'GROUP BY',
        'SELECT',
        'AS',
        'LOAD',
        'INCLUDE',
        'DISTINCT',
        'LIMIT',
        'OFFSET'
      ]
    };
  }

  private async handleSpecialQuery(queryString: string, store: DocumentStore, session: any): Promise<any[]> {
    const { GetCollectionStatisticsOperation, GetIndexNamesOperation, GetIndexOperation } = require('ravendb');

    if (queryString === '__DATABASE__') {
      return [{ label: this.credentials.database, type: ContextValue.DATABASE, database: this.credentials.database }];
    }

    if (queryString === '__COLLECTIONS__') {
      try {
        // Use GetCollectionStatisticsOperation to get collections
        const statsResult = await store.maintenance.send(new GetCollectionStatisticsOperation());
        const stats = (statsResult as any);
        
        if (stats && stats.collections && stats.collections.length > 0) {
          return stats.collections.map((col: any) => ({
            label: col.name,
            type: ContextValue.TABLE,
            database: this.credentials.database,
            isView: false,
            tableDatabase: this.credentials.database,
            tableName: col.name,
            detail: `${col.countOfDocuments || 0} document${col.countOfDocuments !== 1 ? 's' : ''}`
          })).sort((a: any, b: any) => a.label.localeCompare(b.label));
        }
        
        // Fallback: Query documents and extract collection names from metadata
        const allDocs = await session.query({ collection: '@all_docs' }).take(5000).all();
        const collectionsMap = new Map<string, number>();
        
        allDocs.forEach((doc: any) => {
          const metadata = doc['@metadata'];
          if (metadata && metadata['@collection']) {
            const collectionName = metadata['@collection'];
            collectionsMap.set(collectionName, (collectionsMap.get(collectionName) || 0) + 1);
          }
        });
        
        // Convert to array and sort by name
        const collections = Array.from(collectionsMap.entries())
          .map(([name, count]) => ({
            label: name,
            type: ContextValue.TABLE,
            database: this.credentials.database,
            isView: false,
            tableDatabase: this.credentials.database,
            tableName: name,
            detail: `${count} document${count !== 1 ? 's' : ''}`
          }))
          .sort((a, b) => a.label.localeCompare(b.label));
        
        return collections;
      } catch (error: any) {
        console.error('Error fetching collections:', error.message);
        return [];
      }
    }

    if (queryString === '__INDEXES__') {
      // Get all indexes
      const indexNamesResult = await store.maintenance.send(new GetIndexNamesOperation(0, 1000));
      const indexNames = (indexNamesResult as any);
      return indexNames.map((name: string) => ({
        label: name,
        type: ContextValue.VIEW,
        database: this.credentials.database,
        isView: true,
        tableDatabase: this.credentials.database,
        tableName: name,
        childType: undefined
      }));
    }

    if (queryString.startsWith('__COLUMNS__:')) {
      const tableName = queryString.split(':')[1];
      // Sample documents to determine schema
      const docs = await session.query({ collection: tableName }).take(10).all();
      
      if (docs.length === 0) {
        return [];
      }

      const columns = new Set<string>();
      docs.forEach((doc: any) => {
        this.extractColumns(doc, '', columns, 0);
      });

      return Array.from(columns).map(col => ({
        label: col,
        type: ContextValue.COLUMN,
        dataType: 'string',
        schema: '',
        database: this.credentials.database || '',
        table: tableName,
        isNullable: true,
        isPk: col === '@metadata.@id',
        isFk: false,
        size: undefined,
        childType: undefined
      } as NSDatabase.IColumn));
    }

    if (queryString.startsWith('__SEARCH_COLLECTIONS__:')) {
      const search = queryString.split(':')[1].toLowerCase();
      const statsResult = await store.maintenance.send(new GetCollectionStatisticsOperation());
      const stats = (statsResult as any);
      return stats.collections
        .filter((col: any) => col.name.toLowerCase().includes(search))
        .map((col: any) => ({
          label: col.name,
          type: ContextValue.TABLE,
          database: this.credentials.database,
          isView: false,
          tableDatabase: this.credentials.database,
          tableName: col.name
        }));
    }

    if (queryString.startsWith('__INDEX_DEFINITION__:')) {
      const indexName = queryString.split(':')[1];
      const indexDef = await store.maintenance.send(new GetIndexOperation(indexName));
      return [{ definition: JSON.stringify(indexDef, null, 2) }];
    }

    return [];
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
