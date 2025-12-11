# Changelog

All notable changes to the SQLTools RavenDB Driver extension will be documented in this file.

## [0.1.0] - 2025-12-11

### Added
- Initial release of SQLTools RavenDB Driver
- Support for connecting to RavenDB instances
- Browse collections (view as tables)
- Browse indexes (view as views)
- View documents within collections
- Execute RQL (RavenDB Query Language) queries
- Auto-completion for collections, indexes, and RQL keywords
- Support for secure connections with client certificates
- Support for RavenDB clusters (multiple server URLs)
- Basic SQL to RQL query conversion
- Connection timeout configuration
- Optimistic concurrency control option

### Features
- Full RQL query support including:
  - FROM clauses
  - WHERE filtering
  - ORDER BY sorting
  - GROUP BY aggregation
  - SELECT projections
  - LOAD and INCLUDE operations
  - Functions: count(), sum(), max(), min(), avg(), distinct()
- Document schema inference from sample documents
- Search functionality for collections and columns

### Known Limitations
- Advanced RQL features may need manual query writing
- Limited projection support in query results

## [Unreleased]

### Planned
- Document editor integration
- Attachments viewing
- Counters and revisions support
