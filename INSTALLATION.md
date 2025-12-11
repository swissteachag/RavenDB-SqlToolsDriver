# Installation and Setup Guide

## Prerequisites

1. **Visual Studio Code** - Version 1.75.0 or higher
2. **SQLTools Extension** - Must be installed from the VS Code marketplace
3. **RavenDB** - A running RavenDB instance (local or remote)

## Installation Steps

### Step 1: Install SQLTools

If you haven't already installed SQLTools:

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X / Cmd+Shift+X)
3. Search for "SQLTools"
4. Install "SQLTools" by Matheus Teixeira

### Step 2: Install the RavenDB Driver

#### Option A: From VSIX Package

1. Download the `.vsix` file
2. In VS Code, open Extensions view (Ctrl+Shift+X)
3. Click the "..." menu at the top of Extensions view
4. Select "Install from VSIX..."
5. Choose the downloaded `.vsix` file

#### Option B: From Source (Development)

1. Clone/download this repository
2. Open terminal in the extension directory:
   ```bash
   npm install
   npm run compile
   ```
3. Press F5 in VS Code to launch Extension Development Host

### Step 3: Build the Extension (if installing from source)

```bash
# Navigate to the extension directory
cd sqltools-ravendb-driver

# Install dependencies
npm install

# Compile TypeScript
npm run compile

# (Optional) Package as VSIX
npm install -g vsce
vsce package
```

This will create a `.vsix` file you can install.

## Configuration

### Setting up Your First Connection

1. **Open SQLTools Sidebar**
   - Click the Database icon in the Activity Bar (left side)
   - Or use Command Palette: `Ctrl+Shift+P` → "SQLTools: Focus"

2. **Add New Connection**
   - Click "Add New Connection" button
   - Select "RavenDB" from the driver list

3. **Configure Connection Details**

   **For a simple local connection:**
   ```
   Connection Name: Local RavenDB
   Server URL: http://localhost:8080
   Database: Northwind
   ```

   **For a secure cloud connection:**
   ```
   Connection Name: RavenDB Cloud
   Server URL: https://a.free.ravendb.cloud
   Database: MyDatabase
   Certificate Path: C:/path/to/cert.pfx
   ```

   **For a cluster:**
   ```
   Connection Method: Server URLs Array
   Server URLs: 
     - http://node1:8080
     - http://node2:8080
     - http://node3:8080
   Database: MyDatabase
   ```

4. **Test Connection**
   - Click "Test Connection" button
   - If successful, click "Save Connection"

5. **Connect**
   - Click the plug icon next to your connection
   - Your connection should now show as connected (green icon)

## Using the Driver

### Browsing Collections

1. Expand your connection in the SQLTools sidebar
2. Expand "Collections" to see all document collections
3. Click on any collection to see its schema
4. Right-click on a collection → "Show Table Records" to view documents

### Browsing Indexes

1. Expand "Indexes" folder
2. Click on any index to see its structure
3. Right-click on an index → "Show Table Records" to query it

### Running Queries

1. Create a new file with `.rql` or `.sql` extension
2. Write your query:
   ```rql
   from Products
   where Price > 10
   order by Name
   ```
3. Select your connection at the bottom of the editor
4. Run query:
   - Shortcut: Ctrl+E Ctrl+E (Windows/Linux) or Cmd+E Cmd+E (Mac)
   - Right-click → "Run Query"
   - Or click the Run icon

### Query Examples

**Get all documents from a collection:**
```rql
from Orders
```

**Filter with WHERE:**
```rql
from Products
where UnitsInStock > 0 and Discontinued = false
```

**Aggregate and Group:**
```rql
from Orders
group by Company
select Company, count() as OrderCount, sum(Total) as TotalAmount
```

**Sort results:**
```rql
from Employees
order by LastName, FirstName
```

**Limit results:**
```rql
from Products
limit 0, 10
```

## Troubleshooting

### Driver doesn't appear in connection list

**Solution:**
1. Make sure SQLTools is installed and active
2. Restart VS Code
3. Check if extension is enabled in Extensions view

### Cannot connect to RavenDB

**Check:**
- Is RavenDB server running?
- Is the URL correct? (include http:// or https://)
- Can you access the RavenDB Studio in your browser?
- For HTTPS: Is certificate path correct and file exists?
- Firewall: Is port accessible?

**Test manually:**
```bash
# Try accessing RavenDB URL in browser
http://localhost:8080/studio/index.html
```

### Connection times out

**Solutions:**
1. Increase timeout in connection settings (default: 15000ms)
2. Check network connectivity
3. Check RavenDB server logs
4. Try connecting to RavenDB Studio first

### Queries return errors

**Common issues:**
1. **Syntax errors**: Check RQL syntax in [RavenDB docs](https://ravendb.net/docs)
2. **Collection doesn't exist**: Check spelling, collections are case-sensitive
3. **Permission issues**: Ensure database user has proper permissions
4. **Index errors**: Ensure index exists and is not disabled

### Auto-completion not working

**Try:**
1. Make sure you're connected to the database
2. Trigger manually: Ctrl+Space
3. Wait a moment after typing (slight delay is normal)
4. Reconnect to database

## Advanced Configuration

### Using Client Certificates

For secure RavenDB connections:

1. Export certificate from RavenDB Studio (.pfx format)
2. Save it to a secure location on your computer
3. In connection settings, set Certificate Path:
   ```
   C:/Users/YourName/certs/ravendb-client.pfx
   ```

### Multiple Environments

Create separate connections for different environments:

```
- RavenDB Dev (http://localhost:8080)
- RavenDB Staging (https://staging.myapp.com)
- RavenDB Production (https://prod.myapp.com)
```

### Connection Settings

Available settings in SQLTools settings.json:

```json
{
  "sqltools.connections": [
    {
      "name": "RavenDB",
      "driver": "RavenDB",
      "server": "http://localhost:8080",
      "database": "MyDB",
      "connectionTimeout": 30000,
      "useOptimisticConcurrency": false
    }
  ]
}
```

## Next Steps

- Read the [README.md](README.md) for feature overview
- Check [RavenDB documentation](https://ravendb.net/docs) for RQL syntax
- Join the RavenDB community for support

## Getting Help

- **RavenDB Issues**: https://ravendb.net/support
- **SQLTools Issues**: https://github.com/mtxr/vscode-sqltools/issues
- **Driver Issues**: [Your repository issue tracker]

---

Happy querying! 🚀
