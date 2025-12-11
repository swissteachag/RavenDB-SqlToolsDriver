# Quick Start Guide - RavenDB SQLTools Driver

## 🚀 Quick Installation

1. **Install SQLTools** (if not already installed):
   - Open VS Code Extensions (Ctrl+Shift+X)
   - Search for "SQLTools"
   - Click Install

2. **Build and Install RavenDB Driver**:
   ```bash
   cd sqltools-ravendb-driver
   npm install
   npm run compile
   ```

3. **Load Extension in VS Code**:
   - Press F5 to open Extension Development Host
   - OR package as VSIX: `npx vsce package` then install the .vsix file

## ⚡ Quick Connection Setup

1. Click the Database icon in VS Code sidebar
2. Click "Add New Connection"
3. Select "RavenDB"
4. Fill in details:
   - **Name**: `My RavenDB`
   - **Server**: `http://localhost:8080`
   - **Database**: `Northwind`
5. Click "Test Connection" then "Save Connection"
6. Click the plug icon to connect

## 📝 Your First Query

1. Create a new file: `test.rql`
2. Write a query:
   ```rql
   from Orders
   where Total > 100
   limit 0, 10
   ```
3. Select your RavenDB connection at the bottom
4. Press `Ctrl+E Ctrl+E` to run

## 🔍 Browse Your Database

- **Expand your connection** → See Collections and Indexes folders
- **Expand Collections** → See all document collections
- **Click a collection** → View its structure
- **Right-click collection** → Show sample records

## 📚 RQL Query Examples

### Get all documents
```rql
from Products
```

### Filter documents
```rql
from Products
where UnitsInStock > 0 and Price < 50
```

### Sort results
```rql
from Employees
order by LastName, FirstName
```

### Aggregate data
```rql
from Orders
group by Company
select Company, count() as OrderCount, sum(Total) as TotalAmount
```

### Limit results
```rql
from Products limit 0, 20
```

## 🔐 Secure Connection (with Certificate)

For HTTPS connections:

```json
{
  "name": "RavenDB Secure",
  "driver": "RavenDB",
  "server": "https://a.myapp.ravendb.cloud",
  "database": "Production",
  "certificatePath": "C:/certs/client.pfx"
}
```

## 🎯 Tips

- **Auto-complete**: Press `Ctrl+Space` for suggestions
- **Quick run**: `Ctrl+E Ctrl+E` to execute query
- **View schema**: Click on any collection to see its structure
- **Search**: Use search in Collections/Indexes folders

## 🛠️ Development Mode

To work on the driver:

```bash
# Watch mode for automatic recompilation
npm run watch

# In VS Code, press F5 to test
# Make changes, save, reload window (Ctrl+R in Extension Development Host)
```

## ❓ Troubleshooting

**Extension doesn't show up?**
- Ensure SQLTools is installed
- Restart VS Code
- Check Extensions view for any errors

**Can't connect?**
- Verify RavenDB is running: `http://localhost:8080/studio`
- Check server URL (include http:// or https://)
- For HTTPS: verify certificate path

**Query errors?**
- Check RQL syntax
- Collections are case-sensitive
- Ensure you're connected (green plug icon)

## 📖 More Resources

- Full documentation: [README.md](README.md)
- Installation guide: [INSTALLATION.md](INSTALLATION.md)
- RavenDB docs: https://ravendb.net/docs
- SQLTools docs: https://vscode-sqltools.mteixeira.dev/

---

**Happy querying with RavenDB! 🚀**
