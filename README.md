# SQLTools RavenDB Driver

A Visual Studio Code extension that provides RavenDB support for SQLTools.

## Features

- **Browse Collections**: View all collections in your RavenDB database like tables
- **View Documents**: Explore documents within collections
- **Browse Indexes**: View all indexes defined in your database
- **Execute RQL Queries**: Run RavenDB Query Language (RQL) queries directly
- **Connection Management**: Easily manage multiple RavenDB connections

## Requirements

- Visual Studio Code 1.75.0 or higher
- SQLTools extension (`mtxr.sqltools`) must be installed
- RavenDB instance (local or remote)

## Installation

### From Source

1. Clone or download this repository
2. Open terminal in the extension directory
3. Install dependencies:
   ```bash
   npm install
   ```
4. Compile the extension:
   ```bash
   npm run compile
   ```
5. Press F5 in VS Code to launch the extension in development mode

### From VSIX (after building)

1. Build the extension:
   ```bash
   npm install -g vsce
   vsce package
   ```
2. Install the generated `.vsix` file:
   - Open VS Code
   - Go to Extensions view (Ctrl+Shift+X)
   - Click on the "..." menu → "Install from VSIX..."
   - Select the generated `.vsix` file

## Configuration

### Creating a Connection

1. Open SQLTools sidebar (Database icon in the Activity Bar)
2. Click on "Add New Connection"
3. Select "RavenDB" as the driver
4. Fill in the connection details:

#### Connection Method: Server and Port

- **Server URL**: Your RavenDB server URL (e.g., `http://localhost:8080`)
- **Database**: Database name (required)
- **Certificate Path** (optional): Path to .pfx certificate file for secure connections
- **Use Optimistic Concurrency** (optional): Enable optimistic concurrency control
- **Connection Timeout**: Timeout in milliseconds (default: 15000)

#### Connection Method: Server URLs Array

- **Server URLs**: Array of RavenDB cluster node URLs
- **Database**: Database name (required)
- **Certificate Path** (optional): Path to .pfx certificate file
- **Use Optimistic Concurrency** (optional): Enable optimistic concurrency control
- **Connection Timeout**: Timeout in milliseconds (default: 15000)

### Example Configuration

#### Basic HTTP Connection
```json
{
  "name": "RavenDB Local",
  "driver": "RavenDB",
  "server": "http://localhost:8080",
  "database": "Northwind"
}
```

#### Secure Connection with Certificate
```json
{
  "name": "RavenDB Production",
  "driver": "RavenDB",
  "server": "https://a.ravendb.mycompany.cloud",
  "database": "Production",
  "certificatePath": "C:/certs/client.pfx"
}
```

#### Cluster Connection
```json
{
  "name": "RavenDB Cluster",
  "driver": "RavenDB",
  "urls": [
    "http://node1.cluster.local:8080",
    "http://node2.cluster.local:8080",
    "http://node3.cluster.local:8080"
  ],
  "database": "MyDatabase"
}
```

## Usage

### Browsing the Database

Once connected, you can:

1. **Expand the connection** to see:
   - Collections folder (document collections)
   - Indexes folder (defined indexes)

2. **Expand Collections** to see all collections in your database

3. **Expand Indexes** to see all indexes

4. **Click on a collection or index** to see its schema/structure

### Executing RQL Queries

1. Create a new SQL file or open the SQLTools query editor
2. Write your RQL query:

```rql
// Get all products
from Products

// Filter products
from Products
where Price > 10

// Group by and aggregate
from Orders
group by Company
select Company, count() as Count

// Order results
from Employees
order by LastName
```

3. Execute the query:
   - Press `Ctrl+E Ctrl+E` (Windows/Linux) or `Cmd+E Cmd+E` (Mac)
   - Or right-click → "Run Query"
   - Or click the "Run" icon in the editor

### SQL-Style Queries

The driver also supports basic SQL-style queries (automatically converted to RQL):

```sql
SELECT * FROM Products
```

### Viewing Documents

- Click on any collection to run a sample query showing documents
- Documents are displayed in a table format with all fields

## RQL Query Language Support

The driver supports RavenDB Query Language (RQL) features:

- `FROM` - Specify collection
- `WHERE` - Filter conditions
- `ORDER BY` - Sort results
- `GROUP BY` - Aggregate data
- `SELECT` - Project fields
- `LOAD` - Load related documents
- `INCLUDE` - Include related documents
- `LIMIT` - Limit results
- Functions: `count()`, `sum()`, `max()`, `min()`, `avg()`, `distinct()`

## Auto-completion

The driver provides auto-completion for:

- Collection names
- Index names
- RQL keywords
- RQL functions

Start typing and press `Ctrl+Space` to trigger suggestions.

## Troubleshooting

### Cannot connect to RavenDB

- Verify your RavenDB server is running
- Check the server URL is correct
- If using HTTPS, ensure the certificate path is correct
- Check firewall settings

### Extension not appearing in SQLTools

- Ensure SQLTools extension is installed and activated
- Restart VS Code
- Check the extension is enabled in Extensions view

### Queries timing out

- Increase the connection timeout in settings
- Check your RavenDB server performance
- Optimize your queries

## Development

### Building from Source

```bash
# Install dependencies
npm install

# Compile TypeScript
npm run compile

# Watch mode for development
npm run watch

# Package extension
vsce package
```

### Project Structure

```
sqltools-ravendb-driver/
├── src/
│   ├── extension.ts          # Extension entry point
│   ├── constants.ts           # Driver constants
│   └── ls/
│       ├── driver.ts          # Main driver implementation
│       └── queries.ts         # Query templates
├── icons/                     # Driver icons
├── connection.schema.json     # Connection form schema
├── ui.schema.json            # Connection form UI schema
├── package.json              # Extension manifest
└── tsconfig.json             # TypeScript configuration
```

## Contributing

Contributions are welcome! Please feel free to submit issues or pull requests.

## License

MIT

## Disclaimer

This extension is provided "as is" without warranty of any kind. Use at your own risk. Swissteach AG and the contributors of this extension cannot be held responsible for any damages, data loss, or other issues that may arise from the use of this software. Always ensure you have proper backups and test in non-production environments first.

## Links

- [RavenDB Documentation](https://ravendb.net/docs)
- [SQLTools Documentation](https://vscode-sqltools.mteixeira.dev/)
- [RavenDB Node.js Client](https://github.com/ravendb/ravendb-nodejs-client)

## Support

For issues and questions:
- RavenDB: https://ravendb.net/support
- SQLTools: https://github.com/mtxr/vscode-sqltools/issues

---

Made with ❤️ for the RavenDB community by Swissteach AG
